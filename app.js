// ============================================================
//  VoiceOracle — Main Application Logic
//  Flow: 🎙️ Web Speech API → 🤖 Gemini API → 🔊 Murf TTS
// ============================================================

(function () {
  "use strict";

  // ── DOM refs ───────────────────────────────────────────────
  const orb          = document.getElementById("orb");
  const orbStatus    = document.getElementById("orbStatus");
  const micBtn       = document.getElementById("micBtn");
  const micLabel     = document.getElementById("micLabel");
  const replayBtn    = document.getElementById("replayBtn");
  const transcriptBox = document.getElementById("transcriptBox");
  const answerHeader = document.getElementById("answerHeader");
  const answerQ      = document.getElementById("answerQ");
  const answerMeta   = document.getElementById("answerMeta");
  const answerBody   = document.getElementById("answerBody");
  const loader       = document.getElementById("loader");
  const loaderText   = document.getElementById("loaderText");
  const audioEl      = document.getElementById("audioEl");
  const audioPlayer  = document.getElementById("audioPlayer");
  const voiceSelect  = document.getElementById("voiceSelect");

  // ── State ──────────────────────────────────────────────────
  let recognition    = null;
  let isListening    = false;
  let lastAudioUrl   = null;
  let currentQuery   = "";

  // ── Speech Recognition Setup ───────────────────────────────
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    showToast("⚠️ Speech recognition not supported. Use Chrome.", true);
    micBtn.disabled = true;
  } else {
    recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    recognition.continuous = false;

    recognition.onstart = () => {
      isListening = true;
      setOrbState("listening");
      orbStatus.textContent = "Listening...";
      micBtn.classList.add("active");
      micLabel.textContent = "Stop Listening";
      transcriptBox.innerHTML = '<span class="transcript-placeholder">Speak now...</span>';
    };

    recognition.onresult = (event) => {
      let interim = "";
      let final = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const t = event.results[i][0].transcript;
        if (event.results[i].isFinal) final += t;
        else interim += t;
      }
      transcriptBox.textContent = final || interim;
    };

    recognition.onend = () => {
      isListening = false;
      micBtn.classList.remove("active");
      micLabel.textContent = "Start Listening";
      const text = transcriptBox.textContent.trim();
      if (text && text !== "Speak now...") {
        currentQuery = text;
        processQuery(text);
      } else {
        setOrbState("idle");
        orbStatus.textContent = "Tap to speak";
      }
    };

    recognition.onerror = (event) => {
      isListening = false;
      micBtn.classList.remove("active");
      micLabel.textContent = "Start Listening";
      setOrbState("idle");
      orbStatus.textContent = "Tap to speak";
      if (event.error !== "no-speech") {
        showToast(`Mic error: ${event.error}`, true);
      }
    };
  }

  // ── Mic button toggle ──────────────────────────────────────
  micBtn.addEventListener("click", () => {
    if (!recognition) return;
    if (isListening) {
      recognition.stop();
    } else {
      recognition.start();
    }
  });

  // ── Orb click = same as mic button ────────────────────────
  orb.addEventListener("click", () => micBtn.click());

  // ── Replay button ──────────────────────────────────────────
  replayBtn.addEventListener("click", () => {
    if (lastAudioUrl) {
      audioEl.src = lastAudioUrl;
      audioEl.play();
      setOrbState("speaking");
    }
  });

  audioEl.addEventListener("ended", () => setOrbState("idle"));
  audioEl.addEventListener("pause", () => setOrbState("idle"));

  // ── Main pipeline ──────────────────────────────────────────
  async function processQuery(query) {
    try {
      // Step 1: Think
      setOrbState("thinking");
      orbStatus.textContent = "Thinking...";
      showLoader("Asking Gemini...");

      const answer = await askGemini(query);

      // Step 2: Display text
      displayAnswer(query, answer);

      // Step 3: Convert to speech
      updateLoader("Generating voice...");
      const audioUrl = await murfTTS(answer, voiceSelect.value);

      hideLoader();

      // Step 4: Play
      lastAudioUrl = audioUrl;
      replayBtn.disabled = false;
      audioEl.src = audioUrl;
      audioPlayer.style.display = "block";
      setOrbState("speaking");
      orbStatus.textContent = "Speaking...";
      audioEl.play();

    } catch (err) {
      hideLoader();
      setOrbState("idle");
      orbStatus.textContent = "Tap to speak";
      showToast(`Error: ${err.message}`, true);
      console.error("VoiceOracle error:", err);
    }
  }

  // ── Gemini API ─────────────────────────────────────────────
  async function askGemini(query) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${CONFIG.GEMINI_MODEL}:generateContent?key=${CONFIG.GEMINI_API_KEY}`;

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: {
          parts: [{ text: CONFIG.GEMINI_SYSTEM_PROMPT }],
        },
        contents: [
          { role: "user", parts: [{ text: query }] },
        ],
        generationConfig: {
          maxOutputTokens: 1024,
          temperature: 0.7,
        },
      }),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(
        err.error?.message || `Gemini API error ${response.status}`
      );
    }

    const data = await response.json();
    return data.candidates[0].content.parts[0].text;
  }

  // ── Murf AI TTS ────────────────────────────────────────────
  async function murfTTS(text, voiceKey) {
    const voiceConfig = CONFIG.MURF_VOICES[voiceKey] || CONFIG.MURF_VOICES["en-US-marcus"];

    // Strip markdown formatting for cleaner speech
    const cleanText = stripMarkdown(text);

    const response = await fetch(CONFIG.MURF_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-key": CONFIG.MURF_API_KEY,
      },
      body: JSON.stringify({
        voiceId:   voiceConfig.voiceId,
        style:     voiceConfig.style,
        text:      cleanText,
        rate:      0,      // Speed: -50 to 50 (0 = normal)
        pitch:     0,      // Pitch: -50 to 50
        sampleRate: 24000,
        format:    "MP3",
        encodeAsBase64: false,
        channelType: "MONO",
      }),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.message || `Murf API error ${response.status}`);
    }

    const data = await response.json();

    // Murf returns audioFile URL or base64
    if (data.audioFile) return data.audioFile;
    if (data.encodedAudio) {
      const blob = base64ToBlob(data.encodedAudio, "audio/mp3");
      return URL.createObjectURL(blob);
    }

    throw new Error("Murf returned no audio data");
  }

  // ── Display answer in right panel ─────────────────────────
  function displayAnswer(query, markdown) {
    answerQ.textContent = `"${query}"`;
    answerMeta.textContent = `${new Date().toLocaleTimeString()} · Gemini ${CONFIG.GEMINI_MODEL}`;
    answerHeader.style.display = "block";

    const html = markdownToHtml(markdown);
    answerBody.innerHTML = html;
    answerBody.classList.add("populated");
  }

  // ── Helpers ────────────────────────────────────────────────
  function setOrbState(state) {
    orb.className = `orb ${state !== "idle" ? state : ""}`;
  }

  function showLoader(text) {
    loaderText.textContent = text;
    loader.style.display = "flex";
  }

  function updateLoader(text) {
    loaderText.textContent = text;
  }

  function hideLoader() {
    loader.style.display = "none";
  }

  function showToast(message, isError = false) {
    let toast = document.querySelector(".toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.className = "toast";
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.toggle("error", isError);
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 3500);
  }

  function stripMarkdown(text) {
    return text
      .replace(/##\s+/g, "")
      .replace(/\*\*(.*?)\*\*/g, "$1")
      .replace(/\*(.*?)\*/g, "$1")
      .replace(/`(.*?)`/g, "$1")
      .replace(/\n{3,}/g, "\n\n");
  }

  // Minimal markdown → HTML (for display panel)
  function markdownToHtml(text) {
    let html = text
      // Escape HTML
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      // Headers
      .replace(/^## (.+)$/gm, "<h2>$1</h2>")
      // Bold
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      // Italic
      .replace(/\*(.+?)\*/g, "<em>$1</em>")
      // Inline code
      .replace(/`(.+?)`/g, "<code>$1</code>")
      // Unordered lists
      .replace(/^\- (.+)$/gm, "<li>$1</li>")
      // Ordered lists
      .replace(/^\d+\. (.+)$/gm, "<li>$1</li>")
      // Wrap consecutive <li> in <ul>
      .replace(/(<li>.*<\/li>\n?)+/g, (m) => `<ul>${m}</ul>`)
      // Paragraphs (double newlines)
      .replace(/\n\n+/g, "</p><p>")
      .replace(/\n/g, "<br/>");

    return `<p>${html}</p>`;
  }

  function base64ToBlob(base64, mimeType) {
    const bytes = atob(base64);
    const arr = new Uint8Array(bytes.length);
    for (let i = 0; i < bytes.length; i++) arr[i] = bytes.charCodeAt(i);
    return new Blob([arr], { type: mimeType });
  }

  // ── Init ───────────────────────────────────────────────────
  (function init() {
    // Warn if keys are not set
    if (
      CONFIG.GEMINI_API_KEY === "YOUR_GEMINI_API_KEY_HERE" ||
      CONFIG.MURF_API_KEY === "YOUR_MURF_API_KEY_HERE"
    ) {
      showToast("⚠️ Add your API keys to config.js", true);
    }
    console.log("🔮 VoiceOracle initialized — Gemini + Murf");
  })();
})();
