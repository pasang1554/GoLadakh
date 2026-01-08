import React, { useState, useRef, useEffect } from "react";
import api from "../services/api";
import ReactMarkdown from "react-markdown";

const AiAssistant = () => {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Juullley! 🙏 I'm your Ladakh AI Guide. Ask me about itineraries, permits, weather, or local culture!",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const suggestedPrompts = [
    "📅 3-Day Itinerary for Leh",
    "🛵 Bike Rental Prices",
    "🏔️ Best Time to Visit Pangong",
    "🏨 Luxury Stays in Nubra",
    "🎫 Inner Line Permit Guide",
  ];

  // Scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (text = input) => {
    if (!text.trim()) return;

    const userMessage = { role: "user", content: text };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const response = await api.post("/ai/chat", { message: text });
      const aiMessage = {
        role: "assistant",
        content: response.data.data,
      };
      setMessages((prev) => [...prev, aiMessage]);
    } catch (error) {
      console.error("Chat Error:", error);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Sorry, I encountered an error. Please try again." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") handleSend();
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      {/* Hero Header */}
      <div className="bg-gradient-to-r from-primary via-teal-700 to-secondary text-white py-12 px-4 shadow-xl relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-2 animate-fade-in-down">
            Ladakh UI Assistant ✨
          </h1>
          <p className="text-lg md:text-xl text-teal-100 font-light opacity-90">
            Your personal guide to the Land of High Passes
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 max-w-5xl w-full mx-auto p-4 md:p-8 -mt-8 relative z-20">
        <div className="bg-white/80 backdrop-blur-md rounded-3xl shadow-2xl border border-white/20 h-[700px] flex flex-col overflow-hidden">

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent">
            {messages.length === 1 && (
              <div className="text-center py-10">
                <p className="text-gray-500 mb-6">Suggestions to get started:</p>
                <div className="flex flex-wrap justify-center gap-3">
                  {suggestedPrompts.map((prompt, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSend(prompt)}
                      className="bg-white hover:bg-teal-50 text-teal-700 border border-teal-100 px-4 py-2 rounded-full text-sm font-medium transition-all shadow-sm hover:shadow-md active:scale-95"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} animate-fade-in-up`}
              >
                <div
                  className={`max-w-[85%] px-6 py-4 rounded-3xl shadow-sm text-sm md:text-base leading-relaxed ${msg.role === "user"
                      ? "bg-gradient-to-br from-primary to-teal-600 text-white rounded-tr-none"
                      : "bg-white text-gray-800 border border-gray-100 rounded-tl-none"
                    }`}
                >
                  {msg.role === "assistant" ? (
                    <div className="prose prose-sm prose-teal max-w-none">
                      <ReactMarkdown>{msg.content}</ReactMarkdown>
                    </div>
                  ) : (
                    msg.content
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start animate-pulse">
                <div className="bg-white px-5 py-4 rounded-3xl rounded-tl-none shadow-sm border border-gray-100 flex items-center gap-2">
                  <span className="text-xs text-gray-400 font-medium">AI is typing</span>
                  <div className="flex space-x-1">
                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-75"></div>
                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-150"></div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-4 md:p-6 bg-white/50 border-t border-gray-100 backdrop-blur-sm">
            <div className="relative flex items-center gap-3 bg-white p-2 rounded-2xl shadow-inner border border-gray-200 focus-within:ring-2 focus-within:ring-primary/20 transition-all">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask about itineraries, prices, or weather..."
                className="flex-1 px-4 py-3 bg-transparent focus:outline-none text-gray-700 placeholder-gray-400"
              />
              <button
                onClick={() => handleSend()}
                disabled={loading || !input.trim()}
                className="bg-primary hover:bg-teal-700 text-white p-3 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg active:scale-95"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
                  <path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" />
                </svg>
              </button>
            </div>
            <div className="text-center mt-2">
              <p className="text-xs text-gray-400">Powered by Llama 3 • Information may be generated by AI</p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default AiAssistant;
