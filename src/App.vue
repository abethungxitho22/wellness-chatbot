<template>
  <div class="app-layout">

    <!-- Decorative background blobs -->
    <div class="bg-blob blob-1"></div>
    <div class="bg-blob blob-2"></div>

    <!-- Layout wrapper -->
    <div class="layout">

      <!-- SIDEBAR -->
      <aside class="side-panel">
        <div class="side-inner">
          <div class="orb orb1"></div>
          <div class="orb orb2"></div>
          <div class="orb orb3"></div>

          <div class="brand">
            <div class="brand-ico">
              <svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" width="20" height="20" stroke-linecap="round" stroke-linejoin="round">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" fill="rgba(255,255,255,0.25)"/>
              </svg>
            </div>
            <div>
              <h1 class="brand-name">Serene</h1>
              <p class="brand-sub">Your trusted support companion</p>
            </div>
          </div>

          <div class="pillars">
            <div class="pillar" v-for="p in pillars" :key="p.title">
              <div class="pillar-ico" :style="{ background: p.bg, boxShadow: `0 0 0 1px ${p.border}` }">
                <span v-html="p.icon"></span>
              </div>
              <div>
                <p class="pillar-title" :style="{ color: p.color }">{{ p.title }}</p>
                <p class="pillar-desc">{{ p.desc }}</p>
              </div>
            </div>
          </div>

          <div class="side-footer">
            Confidential &nbsp;·&nbsp; Compassionate &nbsp;·&nbsp; 24/7
          </div>
        </div>
      </aside>

      <!-- CHAT WINDOW (project 1 original) -->
      <div class="chat-window">

        <!-- Header -->
        <header class="chat-header">
          <div class="header-avatar">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
              stroke-linecap="round" stroke-linejoin="round" width="18" height="18">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
            </svg>
          </div>
          <div class="header-text">
            <h1>Wellness Support</h1>
            <p class="status">
              <span class="status-dot"></span>
              Here to listen &amp; help
            </p>
          </div>
          <button class="clear-btn" @click="clearChat" title="Clear conversation">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
              stroke-linecap="round" stroke-linejoin="round" width="15" height="15">
              <polyline points="1 4 1 10 7 10"/><polyline points="23 20 23 14 17 14"/>
              <path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4-4.64 4.36A9 9 0 0 1 3.51 15"/>
            </svg>
          </button>
        </header>

        <!-- Messages -->
        <main class="messages-area" ref="messagesEl">
          <ChatMessage
            v-for="(msg, i) in messages"
            :key="i"
            :message="msg"
          />
        </main>

        <!-- Quick chips -->
        <div v-if="showChips" class="chip-row">
          <button
            v-for="chip in chips"
            :key="chip"
            class="chip"
            @click="sendChip(chip)"
          >{{ chip }}</button>
        </div>

        <!-- Error banner -->
        <div v-if="errorMsg" class="error-banner">
          {{ errorMsg }}
        </div>

        <!-- Input row -->
        <footer class="input-row">
          <textarea
            ref="inputEl"
            v-model="inputText"
            :disabled="loading"
            class="text-input"
            placeholder="Share what's on your mind…"
            rows="1"
            @keydown.enter.exact.prevent="handleSend"
            @input="autoResize"
          ></textarea>
          <button
            class="send-btn"
            :disabled="loading || !inputText.trim()"
            @click="handleSend"
            aria-label="Send message"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"
              stroke-linecap="round" stroke-linejoin="round" width="16" height="16">
              <line x1="22" y1="2" x2="11" y2="13"/>
              <polygon points="22 2 15 22 11 13 2 9 22 2"/>
            </svg>
          </button>
        </footer>

      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, nextTick, onMounted } from 'vue'
import ChatMessage from './components/ChatMessage.vue'
import { sendMessage } from './services/claudeApi.js'

const messages = ref([])
const conversationHistory = ref([])
const inputText = ref('')
const loading = ref(false)
const errorMsg = ref('')
const showChips = ref(true)

const messagesEl = ref(null)
const inputEl = ref(null)

const pillars = [
  {
    title: 'Wellness & Mental Health', desc: 'Stress, anxiety & emotional balance',
    color: '#4ade80', bg: 'linear-gradient(135deg,rgba(34,197,94,0.2),rgba(16,185,129,0.2))', border: 'rgba(34,197,94,0.25)',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="#22c55e" stroke-width="2" width="16" height="16" stroke-linecap="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`
  },
  {
    title: 'Financial Stress', desc: 'Budgeting, debt & money worries',
    color: '#fcd34d', bg: 'linear-gradient(135deg,rgba(251,191,36,0.2),rgba(245,158,11,0.2))', border: 'rgba(251,191,36,0.25)',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="#fbbf24" stroke-width="2" width="16" height="16" stroke-linecap="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 1 0 0 7h5a3.5 3.5 0 1 1 0 7H6"/></svg>`
  },
  {
    title: 'Family & Relationships', desc: 'Communication & connection',
    color: '#f9a8d4', bg: 'linear-gradient(135deg,rgba(244,114,182,0.2),rgba(236,72,153,0.2))', border: 'rgba(244,114,182,0.25)',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="#f472b6" stroke-width="2" width="16" height="16" stroke-linecap="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`
  },
  {
    title: 'General Support & FAQs', desc: 'Questions, guidance & resources',
    color: '#a5b4fc', bg: 'linear-gradient(135deg,rgba(99,102,241,0.2),rgba(139,92,246,0.2))', border: 'rgba(99,102,241,0.25)',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="#818cf8" stroke-width="2" width="16" height="16" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`
  }
]

const chips = [
  'I\'m feeling stressed lately',
  'I have financial worries',
  'I need help with anxiety',
  'I\'m having family problems'
]

const WELCOME_MSG = `Hello! I'm your Wellness Support Assistant. I'm here to help — whether you have a question, need guidance, or just want someone to listen.\n\nHow are you feeling today? What's on your mind?`

onMounted(() => {
  messages.value.push({ role: 'bot', text: WELCOME_MSG })
})

function clearChat() {
  messages.value = [{ role: 'bot', text: WELCOME_MSG }]
  conversationHistory.value = []
  showChips.value = true
  errorMsg.value = ''
}

function scrollToBottom() {
  nextTick(() => {
    if (messagesEl.value) messagesEl.value.scrollTop = messagesEl.value.scrollHeight
  })
}

function autoResize() {
  const el = inputEl.value
  if (!el) return
  el.style.height = 'auto'
  el.style.height = Math.min(el.scrollHeight, 120) + 'px'
}

async function handleSend() {
  const text = inputText.value.trim()
  if (!text || loading.value) return

  errorMsg.value = ''
  showChips.value = false
  inputText.value = ''
  nextTick(() => autoResize())

  messages.value.push({ role: 'user', text })
  conversationHistory.value.push({ role: 'user', content: text })
  scrollToBottom()

  messages.value.push({ role: 'bot', typing: true })
  loading.value = true
  scrollToBottom()

  try {
    const reply = await sendMessage(conversationHistory.value)
    messages.value = messages.value.filter(m => !m.typing)
    messages.value.push({ role: 'bot', text: reply })
    conversationHistory.value.push({ role: 'assistant', content: reply })
  } catch (err) {
    messages.value = messages.value.filter(m => !m.typing)
    errorMsg.value = 'Connection error — please check your API key and try again.'
    console.error('Claude API error:', err)
  } finally {
    loading.value = false
    scrollToBottom()
  }
}

function sendChip(text) {
  inputText.value = text
  handleSend()
}
</script>

<style scoped>
.app-layout {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px 16px;
  position: relative;
  overflow: hidden;
}

.bg-blob {
  position: fixed;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.35;
  pointer-events: none;
  z-index: 0;
}
.blob-1 {
  width: 500px; height: 500px;
  background: radial-gradient(circle, #c3eddf 0%, transparent 70%);
  top: -100px; right: -100px;
}
.blob-2 {
  width: 400px; height: 400px;
  background: radial-gradient(circle, #EEEDFE 0%, transparent 70%);
  bottom: -80px; left: -80px;
}

/* Sidebar + chat grid */
.layout {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: 260px 1fr;
  width: 100%;
  max-width: 860px;
  height: 680px;
  border-radius: 24px;
  overflow: hidden;
  box-shadow: 0 20px 80px rgba(0,0,0,0.15), 0 4px 16px rgba(0,0,0,0.06);
}

/* ── SIDEBAR ── */
.side-panel { position: relative; overflow: hidden; }
.side-inner {
  height: 100%;
  position: relative;
  z-index: 1;
  background: linear-gradient(160deg, #48627c 0%, #0d1f2d 55%, #131020 100%);
  padding: 28px 22px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.orb { position: absolute; border-radius: 50%; filter: blur(60px); pointer-events: none; }
.orb1 { width: 200px; height: 200px; background: rgba(255,107,53,0.13); top: -70px; right: -60px; }
.orb2 { width: 170px; height: 170px; background: rgba(99,102,241,0.16); bottom: -50px; left: -50px; }
.orb3 { width: 110px; height: 110px; background: rgba(244,114,182,0.1); top: 48%; left: 28%; }

.brand { display: flex; align-items: center; gap: 12px; position: relative; z-index: 2; }
.brand-ico {
  width: 46px; height: 46px; border-radius: 14px; flex-shrink: 0;
  background: linear-gradient(135deg, #ff6b35, #f7c59f);
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 4px 20px rgba(255,107,53,0.45);
}
.brand-name { font-size: 21px; color: #fff; font-weight: 600; font-family: 'Plus Jakarta Sans', sans-serif; }
.brand-sub { font-size: 10.5px; color: rgba(255,255,255,0.38); margin-top: 2px; font-weight: 300; }

.pillars { display: flex; flex-direction: column; gap: 7px; flex: 1; position: relative; z-index: 2; }
.pillar {
  display: flex; align-items: flex-start; gap: 11px;
  padding: 13px 14px; border-radius: 14px;
  background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.07);
  transition: background 0.2s;
}
.pillar:hover { background: rgba(255,255,255,0.08); cursor: default; }
.pillar-ico { width: 34px; height: 34px; border-radius: 10px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.pillar-title { font-size: 12.5px; font-weight: 600; margin-bottom: 3px; font-family: 'Plus Jakarta Sans', sans-serif; }
.pillar-desc { font-size: 10.5px; color: rgba(255,255,255,0.35); line-height: 1.45; font-weight: 300; }

.side-footer {
  font-size: 10px; color: rgba(255,255,255,0.2); text-align: center;
  padding-top: 14px; border-top: 1px solid rgba(255,255,255,0.07);
  position: relative; z-index: 2;
}

/* ── CHAT WINDOW ── */
.chat-window {
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(16px);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.chat-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 20px;
  border-bottom: 1px solid var(--sand-100);
  background: rgba(255,255,255,0.7);
  flex-shrink: 0;
}
.header-avatar {
  width: 40px; height: 40px;
  border-radius: 50%;
  background: var(--teal-50);
  color: var(--teal-600);
  display: flex; align-items: center; justify-content: center;
  border: 1px solid var(--teal-100);
}
.header-text h1 {
  font-size: 15px;
  font-weight: 500;
  color: var(--text-primary);
  font-family: var(--font-body);
}
.header-text .status {
  font-size: 12px;
  color: var(--text-muted);
  display: flex; align-items: center; gap: 5px;
  margin-top: 2px;
}
.status-dot {
  width: 7px; height: 7px;
  border-radius: 50%;
  background: var(--teal-400);
}
.clear-btn {
  margin-left: auto;
  background: none;
  border: 1px solid var(--sand-200);
  border-radius: 8px;
  width: 32px; height: 32px;
  display: flex; align-items: center; justify-content: center;
  cursor: pointer;
  color: var(--text-muted);
  transition: background 0.15s;
}
.clear-btn:hover { background: var(--sand-100); }

.messages-area {
  flex: 1;
  overflow-y: auto;
  padding: 20px 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.chip-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 0 16px 12px;
}
.chip {
  padding: 7px 14px;
  background: var(--sand-50);
  border: 1px solid var(--sand-200);
  border-radius: 20px;
  font-size: 13px;
  font-family: var(--font-body);
  color: var(--text-secondary);
  cursor: pointer;
  transition: background 0.15s, border-color 0.15s;
}
.chip:hover {
  background: var(--teal-50);
  border-color: var(--teal-100);
  color: var(--teal-600);
}

.error-banner {
  margin: 0 16px 8px;
  padding: 10px 14px;
  background: #fff3f3;
  border: 1px solid #fcc;
  border-radius: 10px;
  font-size: 13px;
  color: #c0392b;
}

.input-row {
  display: flex;
  gap: 10px;
  align-items: flex-end;
  padding: 12px 16px 14px;
  border-top: 1px solid var(--sand-100);
  background: rgba(255,255,255,0.7);
}
.text-input {
  flex: 1;
  padding: 10px 14px;
  border-radius: 18px;
  border: 1px solid var(--sand-200);
  font-size: 14px;
  font-family: var(--font-body);
  background: var(--sand-50);
  color: var(--text-primary);
  resize: none;
  outline: none;
  line-height: 1.5;
  min-height: 40px;
  transition: border-color 0.2s;
}
.text-input:focus {
  border-color: var(--teal-400);
  background: #fff;
}
.text-input:disabled { opacity: 0.6; }

.send-btn {
  width: 40px; height: 40px;
  border-radius: 50%;
  background: var(--teal-400);
  border: none;
  color: white;
  cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
  transition: background 0.15s, transform 0.1s;
}
.send-btn:hover:not(:disabled) { background: var(--teal-600); }
.send-btn:active:not(:disabled) { transform: scale(0.95); }
.send-btn:disabled { background: var(--sand-200); cursor: not-allowed; }

@media (max-width: 700px) {
  .layout {
    grid-template-columns: 1fr;
    height: auto;
    min-height: 100vh;
    border-radius: 0;
  }
  .side-panel { display: none; }
  .chat-window { min-height: 100vh; }
}
</style>
