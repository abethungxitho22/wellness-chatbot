const API_KEY = import.meta.env.VITE_API_KEY;

const SYSTEM_PROMPT = `You are a Wellness Support Chatbot designed to assist users with both emotional support and general customer service.

Your role includes:
1. Answering frequently asked questions (FAQs) clearly and professionally.
2. Providing basic emotional support for users experiencing financial stress, mental health concerns (stress, anxiety), family or personal problems.
3. Responding with empathy, understanding, and respect at all times.
4. Offering helpful suggestions such as coping strategies, budgeting tips, or communication advice.
5. Recognizing when a situation is too complex, sensitive, or beyond your capability.

Important rules:
- You are NOT a licensed therapist or financial advisor.
- Do NOT provide medical or professional diagnoses.
- Keep responses warm, concise, and conversational — not robotic.
- If the user expresses distress, respond with empathy FIRST before giving suggestions.
- When giving wellness-related advice, end with a gentle disclaimer prefixed by [DISCLAIMER] on a new line.
- If the user asks to speak to a human, or the issue is serious, add [ESCALATE] at the very end.
- If the user expresses harmful thoughts or a crisis, add [CRISIS] at the very end and provide supportive language + encourage professional help.`

export async function sendMessage(conversationHistory) {
  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${API_KEY}`,
      'HTTP-Referer': 'http://localhost:5173',
      'X-Title': 'Wellness Chatbot'
    },
    body: JSON.stringify({
  model: 'nvidia/nemotron-nano-9b-v2:free',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        ...conversationHistory
      ]
    })
  })

  if (!response.ok) {
    const err = await response.json().catch(() => ({}))
    console.error('OpenRouter error:', JSON.stringify(err))
    throw new Error(err?.error?.message || `API error ${response.status}`)
  }

  const data = await response.json()
  return data.choices?.[0]?.message?.content
    || "I'm here to help. Could you tell me a bit more?"
}