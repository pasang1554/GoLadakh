import Groq from "groq-sdk";
import dotenv from "dotenv";

dotenv.config();

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });


export const chatWithAI = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ success: false, message: "Message is required" });
    }

    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: "You are a helpful travel assistant for Ladakh. Provide tips on itinerary, safety, weather, and places to visit. Keep answers concise and helpful."
        },
        {
          role: "user",
          content: message
        }
      ],
      model: "llama3-8b-8192",
      temperature: 0.7,
    });

    res.status(200).json({
      success: true,
      data: completion.choices[0]?.message?.content || "Sorry, I couldn't generate a response."
    });

  } catch (error) {
    console.error("Error in AI Chat:", error);
    res.status(500).json({ success: false, message: "AI Chat failed", error: error.message });
  }
};
