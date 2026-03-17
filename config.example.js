// ============================================================
//  VoiceOracle — Configuration
//  ⚠️  Replace with your actual API keys before running!
//  ⚠️  Never commit this file to GitHub with real keys.
// ============================================================

const CONFIG = {
  // 🔑 Google Gemini API Key (FREE tier available!)
  // Get one at: https://aistudio.google.com/app/apikey
  // Free tier: 15 requests/min, 1500 requests/day — plenty for a hackathon!
  GEMINI_API_KEY: "ENTER_YOUR_GEMINI_API_KEY",

  // 🔑 Murf AI API Key
  // Get one at: https://murf.ai/api
  MURF_API_KEY: "ENTER_YOUR_MURF_API_KEY",

  // ── Gemini settings ──────────────────────────────────────
  // gemini-2.0-flash = fast, free, great quality
  GEMINI_MODEL: "gemini-2.5-flash",

  // System prompt — controls Gemini's answer style
  GEMINI_SYSTEM_PROMPT: `You are VoiceOracle, a highly knowledgeable assistant that gives 
clear, well-structured, and detailed answers. 

IMPORTANT FORMATTING RULES:
- Start with a 1-2 sentence direct answer.
- Then give a detailed explanation broken into clear sections.
- Use "## Section Title" for section headers.
- Use **bold** to highlight key terms.
- Keep answers comprehensive but not overly long (aim for 200-350 words).
- Write in a clear, engaging tone suitable for being read aloud.`,

  // ── Murf AI settings ─────────────────────────────────────
  // Voice IDs available — must match the select options in index.html
  MURF_VOICES: {
    "en-US-marcus": { voiceId: "en-US-marcus", style: "Conversational" },
    "en-US-julia":  { voiceId: "en-US-julia",  style: "Conversational" },
    "en-UK-hazel":  { voiceId: "en-UK-hazel",  style: "Conversational" },
    "en-UK-ryan":   { voiceId: "en-UK-ryan",   style: "Conversational" },
    "en-IN-aarav":  { voiceId: "en-IN-aarav",  style: "Conversational" },
    "en-IN-priya":  { voiceId: "en-IN-priya",  style: "Conversational" },
  },

  // Murf API endpoint
  MURF_API_URL: "https://api.murf.ai/v1/speech/generate",
};
