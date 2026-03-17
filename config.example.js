// ============================================================
//  VoiceOracle — Config EXAMPLE
//  Copy this file to config.js and fill in your real keys.
//  config.js is in .gitignore — NEVER commit real keys!
// ============================================================

const CONFIG = {
  CLAUDE_API_KEY: "YOUR_CLAUDE_API_KEY_HERE",
  MURF_API_KEY:   "YOUR_MURF_API_KEY_HERE",

  CLAUDE_MODEL:      "claude-sonnet-4-20250514",
  CLAUDE_MAX_TOKENS: 1024,

  CLAUDE_SYSTEM_PROMPT: `You are VoiceOracle, a highly knowledgeable assistant that gives 
clear, well-structured, and detailed answers. 

IMPORTANT FORMATTING RULES:
- Start with a 1-2 sentence direct answer.
- Then give a detailed explanation broken into clear sections.
- Use "## Section Title" for section headers.
- Use **bold** to highlight key terms.
- Keep answers comprehensive but not overly long (aim for 200-350 words).
- Write in a clear, engaging tone suitable for being read aloud.`,

  MURF_VOICES: {
    "en-US-marcus": { voiceId: "en-US-marcus", style: "Conversational" },
    "en-US-julia":  { voiceId: "en-US-julia",  style: "Conversational" },
    "en-UK-hazel":  { voiceId: "en-UK-hazel",  style: "Conversational" },
    "en-UK-ryan":   { voiceId: "en-UK-ryan",   style: "Conversational" },
    "en-IN-aarav":  { voiceId: "en-IN-aarav",  style: "Conversational" },
    "en-IN-priya":  { voiceId: "en-IN-priya",  style: "Conversational" },
  },

  MURF_API_URL: "https://api.murf.ai/v1/speech/generate",
};
