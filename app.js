// ============================================================
//  VoiceOracle — Main Application Logic
//  Flow: 🎙️ Web Speech API → 🤖 Gemini API → 🔊 Murf TTS
//  Sessions: multiple named chats, all kept in memory
// ============================================================

(function () {
  "use strict";

  // ── DOM refs ───────────────────────────────────────────────
  const orb              = document.getElementById("orb");
  const orbStatus        = document.getElementById("orbStatus");
  const micBtn           = document.getElementById("micBtn");
  const micLabel         = document.getElementById("micLabel");
  const replayBtn        = document.getElementById("replayBtn");
  const transcriptBox    = document.getElementById("transcriptBox");
  const answerHeader     = document.getElementById("answerHeader");
  const answerQ          = document.getElementById("answerQ");
  const answerMeta       = document.getElementById("answerMeta");
  const answerBody       = document.getElementById("answerBody");
  const loader           = document.getElementById("loader");
  const loaderText       = document.getElementById("loaderText");
  const audioEl          = document.getElementById("audioEl");
  const audioPlayer      = document.getElementById("audioPlayer");
  const voiceSelect      = document.getElementById("voiceSelect");
  const newChatBtn       = document.getElementById("newChatBtn");
  const sessionList      = document.getElementById("sessionList");
  const sessionTitle     = document.getElementById("sessionTitle");
  const deleteSessionBtn = document.getElementById("deleteSessionBtn");

  // ── Session state ──────────────────────────────────────────
  let sessions    = [];
  let activeId    = null;
  let recognition = null;
  let isListening = false;
  let lastAudioUrl = null;

  // ── Session helpers ────────────────────────────────────────
  function createSession() {
    const id = Date.now().toString();
    const num = sessions.length + 1;
    const session = { id, name: "Chat " + num, history: [], cards: [] };
    sessions.push(session);
    return session;
  }

  function getActiveSession() {
    return sessions.find(function(s) { return s.id === activeId; }) || null;
  }

  function switchToSession(id) {
    activeId = id;
    renderSidebarList();
    renderMainPanel();
  }

  function deleteSession(id) {
    sessions = sessions.filter(function(s) { return s.id !== id; });
    if (sessions.length === 0) {
      var fresh = createSession();
      switchToSession(fresh.id);
    } else if (activeId === id) {
      switchToSession(sessions[sessions.length - 1].id);
    } else {
      renderSidebarList();
    }
  }

  // ── Render sidebar ─────────────────────────────────────────
  function renderSidebarList() {
    sessionList.innerHTML = "";
    var reversed = sessions.slice().reverse();
    reversed.forEach(function(session) {
      var item = document.createElement("div");
      item.className = "session-item" + (session.id === activeId ? " active" : "");
      var exchanges = Math.floor(session.history.length / 2);
      item.innerHTML =
        '<div class="session-item-inner" data-id="' + session.id + '">' +
          '<span class="session-icon">◈</span>' +
          '<span class="session-name">' + escapeHtml(session.name) + '</span>' +
          '<span class="session-count">' + exchanges + '</span>' +
          '<button class="session-delete-btn" data-id="' + session.id + '" title="Delete session">✕</button>' +
        '</div>';
      item.querySelector(".session-item-inner").addEventListener("click", function(e) {
        if (e.target.classList.contains("session-delete-btn")) return;
        switchToSession(session.id);
      });
      item.querySelector(".session-delete-btn").addEventListener("click", function(e) {
        e.stopPropagation();
        if (confirm('Delete "' + session.name + '"?')) {
          deleteSession(session.id);
          showToast("Session deleted");
        }
      });
      sessionList.appendChild(item);
    });
  }

  // ── Render main panel ──────────────────────────────────────
  function renderMainPanel() {
    var session = getActiveSession();
    if (!session) return;

    sessionTitle.textContent = session.name.toUpperCase();
    deleteSessionBtn.style.display = sessions.length > 1 ? "inline-flex" : "none";

    if (session.cards.length === 0) {
      answerHeader.style.display = "none";
      answerBody.innerHTML =
        '<div class="empty-state">' +
          '<div class="empty-icon">⬡</div>' +
          '<p>Ask a question using your voice.<br/>The detailed explanation will appear here.</p>' +
        '</div>';
    } else {
      var exchanges = Math.floor(session.history.length / 2);
      answerHeader.style.display = "block";
      answerQ.textContent = session.name + " — " + exchanges + (exchanges > 1 ? " exchanges" : " exchange");
      answerMeta.textContent = "Gemini " + CONFIG.GEMINI_MODEL;
      answerBody.innerHTML = session.cards.join("");
    }

    replayBtn.disabled = true;
    audioPlayer.style.display = "none";
    lastAudioUrl = null;
  }

  // ── Speech Recognition ─────────────────────────────────────
  var SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    showToast("⚠️ Speech recognition not supported. Use Chrome.", true);
    micBtn.disabled = true;
  } else {
    recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    recognition.continuous = false;

    recognition.onstart = function() {
      isListening = true;
      setOrbState("listening");
      orbStatus.textContent = "Listening...";
      micBtn.classList.add("active");
      micLabel.textContent = "Stop Listening";
      transcriptBox.innerHTML = '<span class="transcript-placeholder">Speak now...</span>';
    };

    recognition.onresult = function(event) {
      var interim = "", final = "";
      for (var i = event.resultIndex; i < event.results.length; i++) {
        var t = event.results[i][0].transcript;
        if (event.results[i].isFinal) final += t;
        else interim += t;
      }
      transcriptBox.textContent = final || interim;
    };

    recognition.onend = function() {
      isListening = false;
      micBtn.classList.remove("active");
      micLabel.textContent = "Start Listening";
      var text = transcriptBox.textContent.trim();
      if (text && text !== "Speak now...") {
        processQuery(text);
      } else {
        setOrbState("idle");
        orbStatus.textContent = "Tap to speak";
      }
    };

    recognition.onerror = function(event) {
      isListening = false;
      micBtn.classList.remove("active");
      micLabel.textContent = "Start Listening";
      setOrbState("idle");
      orbStatus.textContent = "Tap to speak";
      if (event.error !== "no-speech") showToast("Mic error: " + event.error, true);
    };
  }

  // ── Mic + Orb ──────────────────────────────────────────────
  micBtn.addEventListener("click", function() {
    if (!recognition) return;
    if (isListening) recognition.stop(); else recognition.start();
  });
  orb.addEventListener("click", function() { micBtn.click(); });

  // ── Replay ─────────────────────────────────────────────────
  replayBtn.addEventListener("click", function() {
    if (lastAudioUrl) {
      audioEl.src = lastAudioUrl;
      audioEl.play();
      setOrbState("speaking");
    }
  });
  // ── Custom Waveform Player ─────────────────────────────────
  var waveBars     = document.getElementById("waveBars");
  var wavePlayBtn  = document.getElementById("wavePlayBtn");
  var wavePlayIcon = document.getElementById("wavePlayIcon");
  var wavePauseIcon= document.getElementById("wavePauseIcon");
  var waveTime     = document.getElementById("waveTime");
  var wavePlayer   = document.querySelector(".waveform-player");
  var BAR_COUNT    = 28;

  // Generate bars with randomised heights to mimic a real waveform
  (function buildBars() {
    waveBars.innerHTML = "";
    var pattern = [];
    // Create a natural-looking waveform shape
    for (var i = 0; i < BAR_COUNT; i++) {
      var center = BAR_COUNT / 2;
      var dist = Math.abs(i - center) / center;
      var height = (0.25 + Math.random() * 0.75) * (1 - dist * 0.4);
      pattern.push(height);
      var bar = document.createElement("div");
      bar.className = "wave-bar";
      bar.style.height = Math.round(height * 28) + "px";
      bar.dataset.index = i;
      waveBars.appendChild(bar);
    }
  })();

  function updateWaveBars() {
    if (!audioEl.duration) return;
    var progress = audioEl.currentTime / audioEl.duration;
    var playedCount = Math.floor(progress * BAR_COUNT);
    var bars = waveBars.querySelectorAll(".wave-bar");
    bars.forEach(function(bar, i) {
      bar.classList.remove("played", "current");
      if (i < playedCount) bar.classList.add("played");
      else if (i === playedCount) bar.classList.add("current");
    });
    // Update time display
    var remaining = audioEl.duration - audioEl.currentTime;
    var mins = Math.floor(remaining / 60);
    var secs = Math.floor(remaining % 60);
    waveTime.textContent = mins + ":" + (secs < 10 ? "0" : "") + secs;
  }

  // Seek on bar click
  waveBars.addEventListener("click", function(e) {
    if (!audioEl.duration) return;
    var rect = waveBars.getBoundingClientRect();
    var pct = (e.clientX - rect.left) / rect.width;
    audioEl.currentTime = pct * audioEl.duration;
    updateWaveBars();
  });

  // Play/pause toggle
  wavePlayBtn.addEventListener("click", function() {
    if (audioEl.paused) {
      audioEl.play();
    } else {
      audioEl.pause();
    }
  });

  audioEl.addEventListener("timeupdate", updateWaveBars);

  audioEl.addEventListener("play", function() {
    wavePlayIcon.style.display = "none";
    wavePauseIcon.style.display = "block";
    wavePlayer.classList.add("speaking");
  });

  audioEl.addEventListener("pause", function() {
    wavePlayIcon.style.display = "block";
    wavePauseIcon.style.display = "none";
    wavePlayer.classList.remove("speaking");
    setOrbState("idle");
  });

  audioEl.addEventListener("ended", function() {
    wavePlayIcon.style.display = "block";
    wavePauseIcon.style.display = "none";
    wavePlayer.classList.remove("speaking");
    // Reset bars
    waveBars.querySelectorAll(".wave-bar").forEach(function(b) {
      b.classList.remove("played", "current");
    });
    waveTime.textContent = "0:00";
    setOrbState("idle");
  });

  // ── New Chat ───────────────────────────────────────────────
  newChatBtn.addEventListener("click", function() {
    var session = createSession();
    switchToSession(session.id);
    showToast("Started \"" + session.name + "\"");
  });

  // ── Delete session ─────────────────────────────────────────
  deleteSessionBtn.addEventListener("click", function() {
    var session = getActiveSession();
    if (!session) return;
    if (confirm("Delete \"" + session.name + "\"? This cannot be undone.")) {
      deleteSession(session.id);
      showToast("Session deleted");
    }
  });

  // ── Main pipeline ──────────────────────────────────────────
  async function processQuery(query) {
    var session = getActiveSession();
    if (!session) return;

    // Auto-name from first question
    if (session.history.length === 0) {
      session.name = query.length > 28 ? query.slice(0, 28) + "…" : query;
      renderSidebarList();
      sessionTitle.textContent = session.name.toUpperCase();
    }

    try {
      setOrbState("thinking");
      orbStatus.textContent = "Thinking...";
      showLoader("Asking Gemini...");

      var answer = await askGemini(query, session);
      displayAnswer(query, answer, session);

      updateLoader("Generating voice...");
      var audioUrl = await murfTTS(answer, voiceSelect.value);

      hideLoader();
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
      showToast("Error: " + err.message, true);
      console.error("VoiceOracle error:", err);
    }
  }

  // ── Gemini API ─────────────────────────────────────────────
  async function askGemini(query, session) {
    var url = "https://generativelanguage.googleapis.com/v1beta/models/" +
              CONFIG.GEMINI_MODEL + ":generateContent?key=" + CONFIG.GEMINI_API_KEY;

    session.history.push({ role: "user", parts: [{ text: query }] });

    var response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: CONFIG.GEMINI_SYSTEM_PROMPT }] },
        contents: session.history,
        generationConfig: { maxOutputTokens: 1024, temperature: 0.7 },
      }),
    });

    if (!response.ok) {
      session.history.pop();
      var err = await response.json().catch(function() { return {}; });
      throw new Error((err.error && err.error.message) || ("Gemini API error " + response.status));
    }

    var data = await response.json();
    var answer = data.candidates[0].content.parts[0].text;
    session.history.push({ role: "model", parts: [{ text: answer }] });
    return answer;
  }

  // ── Murf TTS ───────────────────────────────────────────────
  async function murfTTS(text, voiceKey) {
    var voiceConfig = CONFIG.MURF_VOICES[voiceKey] || CONFIG.MURF_VOICES["en-US-marcus"];
    var cleanText = stripMarkdown(text);

    var response = await fetch(CONFIG.MURF_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "api-key": CONFIG.MURF_API_KEY },
      body: JSON.stringify({
        voiceId: voiceConfig.voiceId, style: voiceConfig.style,
        text: cleanText, rate: 0, pitch: 0,
        sampleRate: 24000, format: "MP3",
        encodeAsBase64: false, channelType: "MONO",
      }),
    });

    if (!response.ok) {
      var err = await response.json().catch(function() { return {}; });
      throw new Error(err.message || ("Murf API error " + response.status));
    }

    var data = await response.json();
    if (data.audioFile) return data.audioFile;
    if (data.encodedAudio) return URL.createObjectURL(base64ToBlob(data.encodedAudio, "audio/mp3"));
    throw new Error("Murf returned no audio data");
  }

  // ── Display answer ─────────────────────────────────────────
  function displayAnswer(query, markdown, session) {
    var cardHtml =
      '<div class="chat-card">' +
        '<div class="chat-q">' +
          '<span class="chat-label">YOU</span>' +
          '<p>' + escapeHtml(query) + '</p>' +
        '</div>' +
        '<div class="chat-a">' +
          '<span class="chat-label">ORACLE</span>' +
          '<div class="chat-answer-body">' + markdownToHtml(markdown) + '</div>' +
        '</div>' +
      '</div>';

    session.cards.push(cardHtml);

    var exchanges = Math.floor(session.history.length / 2);
    answerHeader.style.display = "block";
    answerQ.textContent = session.name + " — " + exchanges + (exchanges > 1 ? " exchanges" : " exchange");
    answerMeta.textContent = new Date().toLocaleTimeString() + " · Gemini " + CONFIG.GEMINI_MODEL;

    var empty = answerBody.querySelector(".empty-state");
    if (empty) answerBody.innerHTML = "";

    var div = document.createElement("div");
    div.innerHTML = cardHtml;
    var card = div.firstElementChild;
    answerBody.appendChild(card);
    card.scrollIntoView({ behavior: "smooth", block: "start" });

    renderSidebarList();
  }

  // ── Helpers ────────────────────────────────────────────────
  function setOrbState(state) {
    orb.className = "orb" + (state !== "idle" ? " " + state : "");
  }
  function showLoader(text) { loaderText.textContent = text; loader.style.display = "flex"; }
  function updateLoader(text) { loaderText.textContent = text; }
  function hideLoader() { loader.style.display = "none"; }

  function showToast(message, isError) {
    var toast = document.querySelector(".toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.className = "toast";
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.toggle("error", !!isError);
    toast.classList.add("show");
    setTimeout(function() { toast.classList.remove("show"); }, 3000);
  }

  function escapeHtml(text) {
    return text.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
  }

  function stripMarkdown(text) {
    return text
      .replace(/##\s+/g, "").replace(/\*\*(.*?)\*\*/g, "$1")
      .replace(/\*(.*?)\*/g, "$1").replace(/`(.*?)`/g, "$1")
      .replace(/\n{3,}/g, "\n\n");
  }

  function markdownToHtml(text) {
    var html = text
      .replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")
      .replace(/^## (.+)$/gm, "<h2>$1</h2>")
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.+?)\*/g, "<em>$1</em>")
      .replace(/`(.+?)`/g, "<code>$1</code>")
      .replace(/^\- (.+)$/gm, "<li>$1</li>")
      .replace(/^\d+\. (.+)$/gm, "<li>$1</li>")
      .replace(/(<li>.*<\/li>\n?)+/g, function(m) { return "<ul>" + m + "</ul>"; })
      .replace(/\n\n+/g, "</p><p>").replace(/\n/g, "<br/>");
    return "<p>" + html + "</p>";
  }

  function base64ToBlob(base64, mimeType) {
    var bytes = atob(base64);
    var arr = new Uint8Array(bytes.length);
    for (var i = 0; i < bytes.length; i++) arr[i] = bytes.charCodeAt(i);
    return new Blob([arr], { type: mimeType });
  }

  // ── Init ───────────────────────────────────────────────────
  (function init() {
    if (CONFIG.GEMINI_API_KEY === "YOUR_GEMINI_API_KEY_HERE" ||
        CONFIG.MURF_API_KEY   === "YOUR_MURF_API_KEY_HERE") {
      showToast("⚠️ Add your API keys to config.js", true);
    }
    var first = createSession();
    switchToSession(first.id);
    console.log("🔮 VoiceOracle — Sessions + Gemini + Murf ready");
  })();

})();
