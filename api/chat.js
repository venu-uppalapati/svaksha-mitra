export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: "AI service is not configured yet. Add GEMINI_API_KEY in your hosting environment." });
  }

  const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
  const language = req.body?.language === "te" ? "Telugu" : "English";
  if (!message) return res.status(400).json({ error: "Please enter a message." });
  if (message.length > 4000) return res.status(413).json({ error: "Message is too long." });

  try {
    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" + encodeURIComponent(apiKey), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: {
          parts: [{ text: "You are Svaksha Mitra, a kind, age-appropriate, helpful assistant for children. Be warm, clear, and concise. Reply in " + language + " unless the user asks otherwise. Do not ask for private information. If a question is unsafe, encourage the child to ask a trusted adult." }]
        },
        contents: [{ role: "user", parts: [{ text: message }] }],
        generationConfig: { maxOutputTokens: 600, temperature: 0.7 }
      })
    });
    const data = await response.json();
    if (!response.ok) {
      console.error("Gemini API error", response.status);
      return res.status(502).json({ error: "The AI service could not answer right now. Please try again later." });
    }
    const answer = data.candidates?.[0]?.content?.parts?.map(part => part.text || "").join("").trim();
    if (!answer) return res.status(502).json({ error: "The AI returned an empty response. Please try again." });
    return res.status(200).json({ reply: answer });
  } catch (error) {
    console.error("Chat request failed", error);
    return res.status(500).json({ error: "Something went wrong. Please try again." });
  }
}
