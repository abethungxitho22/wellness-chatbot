<template>
  <div :class="['message-row', message.role]">
    <!-- Avatar -->
    <div class="avatar" :class="message.role">
      <span v-if="message.role === 'bot'">
        <!-- Heart icon -->
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
          stroke-linecap="round" stroke-linejoin="round" width="14" height="14">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
        </svg>
      </span>
      <span v-else>You</span>
    </div>

    <!-- Bubble -->
    <div class="bubble" :class="message.role">
      <!-- Typing indicator -->
      <div v-if="message.typing" class="typing-dots">
        <span></span><span></span><span></span>
      </div>

      <!-- Actual message content -->
      <template v-else>
        <p class="bubble-text" v-html="formattedText"></p>

        <!-- Disclaimer -->
        <div v-if="disclaimer" class="disclaimer">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
            width="12" height="12" style="flex-shrink:0; margin-top:2px">
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/>
            <line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          {{ disclaimer }}
        </div>

        <!-- Escalate button -->
        <button v-if="showEscalate && !escalated" class="escalate-btn" @click="escalated = true">
          Connect me to a support agent →
        </button>
        <p v-if="escalated" class="escalated-confirm">
          ✓ Request sent — an agent will be with you shortly.
        </p>
      </template>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  message: {
    type: Object,
    required: true
  }
})

const escalated = ref(false)

// Parse special tags out of the message text
const parsedContent = computed(() => {
  if (!props.message.text) return { text: '', disclaimer: '', showEscalate: false }

  let text = props.message.text
  let disclaimer = ''
  let showEscalate = false

  if (text.includes('[DISCLAIMER]')) {
    const parts = text.split('[DISCLAIMER]')
    text = parts[0].trim()
    disclaimer = parts[1]
      ? parts[1].replace(/\[ESCALATE\]|\[CRISIS\]/g, '').trim()
      : 'I\'m a support assistant, not a licensed therapist or financial advisor. For serious concerns, please consult a qualified professional.'
  }

  if (text.includes('[ESCALATE]') || text.includes('[CRISIS]')) {
    text = text.replace(/\[ESCALATE\]|\[CRISIS\]/g, '').trim()
    showEscalate = true
  }

  return { text, disclaimer, showEscalate }
})

const formattedText = computed(() =>
  parsedContent.value.text.replace(/\n/g, '<br />')
)
const disclaimer = computed(() => parsedContent.value.disclaimer)
const showEscalate = computed(() => parsedContent.value.showEscalate)
</script>

<style scoped>
.message-row {
  display: flex;
  gap: 10px;
  max-width: 82%;
  animation: fadeUp 0.25s ease both;
}
.message-row.user {
  align-self: flex-end;
  flex-direction: row-reverse;
}
.message-row.bot {
  align-self: flex-start;
}

@keyframes fadeUp {
  from { opacity: 0; transform: translateY(8px); }
  to   { opacity: 1; transform: translateY(0); }
}

.avatar {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  font-size: 10px;
  font-weight: 500;
  margin-top: 2px;
}
.avatar.bot {
  background: var(--teal-50);
  color: var(--teal-600);
}
.avatar.user {
  background: var(--purple-50);
  color: var(--purple-600);
  font-size: 9px;
}

.bubble {
  padding: 11px 16px;
  border-radius: 18px;
  font-size: 14px;
  line-height: 1.6;
}
.bubble.bot {
  background: #fff;
  border: 1px solid var(--sand-200);
  border-bottom-left-radius: 4px;
  color: var(--text-primary);
}
.bubble.user {
  background: var(--teal-50);
  border: 1px solid var(--teal-100);
  border-bottom-right-radius: 4px;
  color: var(--teal-900);
}

.bubble-text { margin: 0; }

.disclaimer {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid var(--sand-200);
  font-size: 12px;
  color: var(--text-muted);
  font-style: italic;
  line-height: 1.5;
}

.escalate-btn {
  display: inline-block;
  margin-top: 12px;
  padding: 8px 16px;
  background: var(--teal-50);
  color: var(--teal-600);
  border: 1px solid var(--teal-100);
  border-radius: 20px;
  font-size: 13px;
  font-family: var(--font-body);
  cursor: pointer;
  transition: background 0.15s, border-color 0.15s;
}
.escalate-btn:hover {
  background: var(--teal-100);
  border-color: var(--teal-400);
}

.escalated-confirm {
  margin-top: 10px;
  font-size: 13px;
  color: var(--teal-600);
}

/* Typing dots */
.typing-dots {
  display: flex;
  gap: 5px;
  align-items: center;
  padding: 2px 0;
}
.typing-dots span {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--sand-400);
  animation: bounce 1.2s infinite ease-in-out;
}
.typing-dots span:nth-child(2) { animation-delay: 0.18s; }
.typing-dots span:nth-child(3) { animation-delay: 0.36s; }

@keyframes bounce {
  0%, 80%, 100% { transform: translateY(0); }
  40% { transform: translateY(-6px); }
}
</style>
