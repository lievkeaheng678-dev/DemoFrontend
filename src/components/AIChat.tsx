
import { useState } from "react";
import { sendMessage } from "../services/ai.service";

export default function AIChat() {
  const [message, setMessage] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (!message.trim()) return;

    try {
      setLoading(true);

      const result = await sendMessage(message);

      setAnswer(result.answer);
      setMessage("");
    } catch (error) {
      console.error("AI request failed:", error);
      setAnswer("Failed to get AI response.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold">
        AI Assistant
      </h2>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Ask AI something..."
          className="border rounded p-2"
        />

        <button
          type="submit"
          disabled={loading}
          className="bg-black text-white p-2 rounded"
        >
          {loading ? "Thinking..." : "Send"}
        </button>
      </form>

      <div className="mt-4">
        <h3 className="font-semibold">AI Response</h3>
        <p>{answer}</p>
      </div>
    </div>
  );
}
