# 🔮 VoiceOracle

> **Ask anything with your voice. Get detailed answers spoken back to you — powered by Claude AI + Murf AI.**

A hackathon project that combines:
- 🎙️ **Web Speech API** — browser-native voice input (no extra lib needed)
- 🤖 **Claude API (Anthropic)** — intelligent, detailed answers
- 🔊 **Murf AI** — ultra-realistic AI voice output
- 📄 **Side-by-side text panel** — full formatted explanation displayed while audio plays

---

## 🗂️ Project Structure

```
voice-oracle/
├── index.html      ← App shell & UI layout
├── style.css       ← All styling (dark industrial aesthetic)
├── config.js       ← 🔑 YOUR API KEYS GO HERE
├── app.js          ← All logic: speech → Claude → Murf → playback
└── README.md       ← This file
```

---

## ⚡ Quick Setup (VS Code + Git Bash)

### 1. Clone / open the project
```bash
# In Git Bash:
cd ~/Desktop
git clone <your-repo-url> voice-oracle
# OR just open the folder directly in VS Code
code voice-oracle
```

### 2. Add your API keys
Open `config.js` and replace the placeholders:
```js
CLAUDE_API_KEY: "sk-ant-api03-...",   // from console.anthropic.com
MURF_API_KEY:   "your-murf-key...",   // from murf.ai/api
```

### 3. Serve locally (required — mic doesn't work on file://)

**Option A — VS Code Live Server (recommended)**
1. Install the [Live Server extension](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer)
2. Right-click `index.html` → **"Open with Live Server"**
3. Opens at `http://127.0.0.1:5500`

**Option B — Python (Git Bash)**
```bash
# Python 3
python -m http.server 8080

# Then visit: http://localhost:8080
```

**Option C — Node.js (Git Bash)**
```bash
npx serve .
# Then visit the URL shown
```

### 4. Allow microphone access
When the browser prompts — click **Allow**.

---

## 🎮 How to Use

1. **Select a voice** from the dropdown (bottom-left)
2. **Click the glowing orb** or **"Start Listening"**
3. **Ask your question** — e.g. *"Explain how neural networks work"*
4. The orb turns **teal** while Claude thinks
5. The **text answer** appears on the right panel
6. The orb turns **red** as Murf speaks the answer
7. Hit **Replay** to hear it again

---

## 🔧 Customization

### Change Claude's answer style
Edit `CLAUDE_SYSTEM_PROMPT` in `config.js`.

### Change voice speed / pitch
In `app.js`, inside `murfTTS()`:
```js
rate:  10,   // -50 (slow) to 50 (fast)
pitch: -5,   // -50 (low) to 50 (high)
```

### Add more Murf voices
1. Find voice IDs in the [Murf Voice Library](https://murf.ai/voice-over-studio)
2. Add to `MURF_VOICES` in `config.js`
3. Add a matching `<option>` in `index.html`

---

## 🌐 Browser Compatibility

| Feature | Chrome | Edge | Firefox | Safari |
|---|---|---|---|---|
| Web Speech API | ✅ | ✅ | ❌ | ✅ (limited) |
| Audio Playback | ✅ | ✅ | ✅ | ✅ |

> **Use Google Chrome for best results.**

---

## ⚠️ Important Notes

- **CORS**: Claude API requires the `anthropic-dangerous-direct-browser-access: true` header for browser-direct calls. This is fine for hackathon demos. For production, proxy through a backend.
- **API Keys**: Never push `config.js` with real keys to a public repo. Add it to `.gitignore`.
- **Murf Free Tier**: Has limited characters/month — enough for a demo.

---

## 🛡️ .gitignore Suggestion

```
config.js
```
Commit a `config.example.js` instead with placeholder values.

---

## 🏆 Hackathon Tips

- Demo in Chrome, full screen
- Pre-prepare 3-4 great demo questions
- Point out the real-time text + voice sync as the "wow moment"
- Mention the pipeline: *Web Speech → Claude → Murf → Audio*

---

Built with ❤️ at a hackathon. Claude × Murf AI × Web Speech API.
