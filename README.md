# 🔮 Akashvani — Murf AI Voice Hackathon 2026

> **A voice-first AI assistant that listens to your questions, thinks intelligently, and speaks back detailed answers — all in real time.**

Built for the **Murf AI Voice Hackathon 2026** by **RJGreyrat**

---

## 🎯 Problem Statement

Most AI assistants today are text-in, text-out. They require you to type, read, and scroll — which breaks the natural flow of learning and discovery. Akashvani flips this completely:

- You **speak** your question naturally
- The AI **thinks** and generates a detailed answer
- **Murf Falcon TTS** speaks it back in a realistic human voice
- A **formatted text explanation** appears side-by-side for deeper reading

This makes knowledge feel conversational, accessible, and human — removing the barrier between curiosity and understanding.

---

## 🚀 Use Case

Akashvani is a **voice-first knowledge assistant** targeting:

- 🎓 **Students** — ask questions while studying, get spoken explanations
- ♿ **Accessibility** — users who struggle with reading or typing can interact fully via voice
- 🌍 **Language learners** — hear correct pronunciation and explanations spoken naturally
- 💡 **Curious minds** — explore any topic hands-free, eyes-free

---

## ✨ Features

| Feature | Description |
|---|---|
| 🎙️ Voice Input | Browser-native Web Speech API — no extra libraries |
| 🤖 AI Answers | Google Gemini 2.5 Flash generates detailed, structured responses |
| 🔊 Murf Falcon TTS | Realistic voice output via Murf AI's text-to-speech API |
| 📄 Side-by-side Text | Formatted explanation appears in real time alongside the audio |
| 💬 Multi-session Chats | Create multiple named conversations, switch between them freely |
| 🧠 Conversation Memory | Follow-up questions work — Gemini remembers full chat context |
| 🎛️ Custom Waveform Player | Animated bar visualizer synced to Murf audio playback |
| 🎭 6 Voice Options | US, UK, and Indian English voices (male & female) |
| 🗑️ Session Management | Delete individual sessions from the sidebar |

---

## 🏗️ Architecture

```
🎙️ Web Speech API (voice input)
         ↓
   Transcript text
         ↓
🤖 Google Gemini 2.5 Flash API
   (full conversation history sent for context)
         ↓
   Structured markdown answer
         ↓
    ┌────────────────────────────────────┐
    │  📄 Text panel renders instantly   │
    │  🔊 Murf Falcon TTS converts text  │
    │     → MP3 audio streamed back      │
    │  🎛️ Custom waveform player plays   │
    └────────────────────────────────────┘
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Vanilla HTML, CSS, JavaScript (no framework) |
| Voice Input | Web Speech API (built into Chrome/Edge) |
| AI Backend | Google Gemini 2.5 Flash (`gemini-2.5-flash-preview-04-17`) |
| Text-to-Speech | **Murf Falcon TTS API** |
| Hosting | Runs locally via Live Server / Python HTTP server |

---

## 🗂️ Project Structure

```
voice-oracle/
├── index.html          ← App shell, layout, sessions sidebar
├── style.css           ← Full styling — dark industrial aesthetic
├── app.js              ← All logic: speech → Gemini → Murf → waveform
├── config.js           ← 🔑 API keys (gitignored — not in repo)
├── config.example.js   ← Safe template for config.js
└── README.md           ← This file
```

---

## ⚡ Setup & Run

### 1. Clone the repository
```bash
git clone https://github.com/RJGreyrat/Akashbani-.git
cd Akashbani-
```

### 2. Create your config file
```bash
cp config.example.js config.js
```

### 3. Add your API keys to `config.js`
```js
GEMINI_API_KEY: "your-gemini-key-here",   // aistudio.google.com/app/apikey (free)
MURF_API_KEY:   "your-murf-key-here",     // murf.ai/api
```

### 4. Serve locally
> ⚠️ Must be served over HTTP — microphone does not work on file://

**Option A — VS Code Live Server (recommended)**
1. Install Live Server extension in VS Code
2. Right-click index.html → Open with Live Server
3. Opens at http://127.0.0.1:5500

**Option B — Python**
```bash
python -m http.server 8080
# Visit: http://localhost:8080
```

### 5. Allow microphone access
Chrome will prompt — click Allow.

---

## 🎮 How to Use

1. Pick a Murf voice from the dropdown (bottom of the left panel)
2. Click the glowing orb or "Start Listening"
3. Speak your question — e.g. "Explain how black holes are formed"
4. Orb turns teal → Gemini is thinking
5. Text answer appears in the right panel with formatted sections
6. Orb turns red → Murf speaks the answer
7. Waveform player animates and shows playback progress
8. Ask a follow-up — Gemini remembers the full conversation!
9. Click "+ New Chat" in the sidebar to start a fresh session
10. Switch between past sessions any time — all history is preserved

---

## 🔧 Customization

### Change AI answer style
Edit GEMINI_SYSTEM_PROMPT in config.js to change how Gemini responds.

### Adjust voice speed / pitch
In app.js inside murfTTS():
```js
rate:  10,   // -50 (slower) to 50 (faster)
pitch: -5,   // -50 (lower) to 50 (higher)
```

### Add more Murf voices
1. Find voice IDs at murf.ai/voice-over-studio
2. Add to MURF_VOICES in config.js
3. Add a matching option tag in index.html

---

## 🌐 Browser Compatibility

| Feature | Chrome | Edge | Firefox | Safari |
|---|---|---|---|---|
| Web Speech API (mic input) | ✅ | ✅ | ❌ | ✅ limited |
| Murf Audio Playback | ✅ | ✅ | ✅ | ✅ |

> Use Google Chrome for the best experience.

---

## ⚠️ Notes

- config.js is in .gitignore — your API keys are never pushed to GitHub
- Gemini API has a free tier (1500 requests/day) — no credit card needed
- Murf API free tier is sufficient for hackathon demos
- For production use, API calls should be proxied through a backend server

---

## 📹 Demo

> 🎬 [Add your demo video link here — YouTube / Google Drive]

---

## 👤 Built By

**RJGreyrat**
Murf AI Voice Hackathon 2026
📅 18 March 2026

---

Built with voice, curiosity, and a lot of late-night debugging. 🔮
