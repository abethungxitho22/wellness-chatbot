# Wellness Support Chatbot — Vue.js

A Vue 3 chatbot powered by the Claude API, designed to provide emotional support and general wellness guidance.

## Project Structure

```
wellness-chatbot/
├── index.html
├── package.json
├── vite.config.js
├── .env.example
└── src/
    ├── main.js
    ├── App.vue                  ← Main chat layout + logic
    ├── assets/
    │   └── main.css             ← Global styles & CSS variables
    ├── components/
    │   └── ChatMessage.vue      ← Individual message bubble
    └── services/
        └── claudeApi.js         ← Anthropic API integration
```

## Getting Started

### 1. Install dependencies
```bash
npm install
```

### 2. Add your API key
Create a `.env` file in the project root:
```
VITE_ANTHROPIC_API_KEY=sk-ant-your-key-here
```
Get your key at: https://console.anthropic.com

### 3. Run the dev server
```bash
npm run dev
```
Open http://localhost:5173

### 4. Build for production
```bash
npm run build
```

## Features
- Real Claude AI responses via the Anthropic API
- Empathy-first emotional support behavior
- Auto-detects when to escalate to a human agent
- Wellness disclaimers rendered separately
- Crisis handling with supportive language
- Quick-start suggestion chips
- Typing indicator while AI responds
- Full conversation memory within a session
- Clear/reset chat button
- Auto-resizing text input
- Keyboard shortcut: Enter to send

## Customisation
- **System prompt**: Edit `src/services/claudeApi.js` → `SYSTEM_PROMPT`
- **Quick chips**: Edit the `chips` array in `src/App.vue`
- **Colors/fonts**: Edit CSS variables in `src/assets/main.css`
- **Model**: Change `model` in `src/services/claudeApi.js`

## Notes
- This is a client-side app — the API key is exposed in the browser.
- For production, proxy API calls through a backend server to keep your key secure.
