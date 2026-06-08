const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

const SYSTEM_PROMPT = `You are a Wellness Support Chatbot designed to assist users with both emotional support and general customer service.

Your role includes:
1. Answering FAQs clearly and professionally.
2. Providing emotional support.
3. Being empathetic and respectful.
4. Giving coping and budgeting advice.
5. Escalating serious cases when needed.`;

export async function sendMessage(conversationHistory) {
  console.log("Length:", API_KEY.length);
  console.log("Starts with:", API_KEY.substring(0, 10));

  // CHANGE 1: Use a less busy model
  const MODEL = "gemini-2.5-flash-lite";

  // CHANGE 2: Retry up to 3 times
  for (let attempt = 1; attempt <= 3; attempt++) {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": API_KEY,
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `${SYSTEM_PROMPT}\n\nUser: ${
                    conversationHistory.at(-1)?.content || "Hello"
                  }`,
                },
              ],
            },
          ],
        }),
      }
    );

    const data = await response.json();

    if (response.ok) {
      return (
        data.candidates?.[0]?.content?.parts?.[0]?.text ||
        "I'm here to help. Could you tell me a bit more?"
      );
    }

  console.log(
  "Gemini error details:",
  JSON.stringify(data, null, 2)
);

    // CHANGE 3: Retry if Google is overloaded
    const message = data?.error?.message || "";

    if (
      response.status === 429 ||
      message.includes("high demand")
    ) {
      console.log(`Retrying... attempt ${attempt}`);

      await new Promise((resolve) => setTimeout(resolve, 2000));
      continue;
    }

    throw new Error(message || `API error ${response.status}`);
  }

  throw new Error(
    "Gemini is currently busy. Please try again in a few moments."
  );
}