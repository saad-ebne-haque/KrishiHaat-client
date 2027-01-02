
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Bot,
  Leaf,
  MessageCircle,
  Send,
  Sparkles,
  User,
} from "lucide-react";
import axiosInstance from "@/lib/axios";
import { useToastError } from "@/lib/use-toast-error";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const suggestions = [
  "When is the best season to grow tomatoes?",
  "How can I keep vegetables fresh?",
  "How does KrishiHaat ordering work?",
  "What should I know before buying a harvest?",
];

export default function AIAssistantPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  useToastError(error);

  const askQuestion = async (value?: string) => {
    const text = (value ?? question).trim();

    if (!text || loading) return;

    setMessages((previous) => [
      ...previous,
      { role: "user", content: text },
    ]);
    setQuestion("");
    setError("");
    setLoading(true);

    try {
      const response = await axiosInstance.post("/ai/chat", {
        question: text,
      });

      const answer = response.data?.data?.answer;

      if (!answer) {
        throw new Error("The assistant could not generate an answer.");
      }

      setMessages((previous) => [
        ...previous,
        { role: "assistant", content: answer },
      ]);
    } catch (err: unknown) {
      const message =
        typeof err === "object" &&
        err !== null &&
        "response" in err &&
        typeof err.response === "object" &&
        err.response !== null &&
        "data" in err.response &&
        typeof err.response.data === "object" &&
        err.response.data !== null &&
        "message" in err.response.data &&
        typeof err.response.data.message === "string"
          ? err.response.data.message
          : err instanceof Error
            ? err.message
            : "Something went wrong. Please try again.";

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f8faf7]">
      <section className="border-b border-[#e5ebe2] bg-[#f0f5ed]">
        <div className="container-custom py-10 sm:py-14">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#68766a] hover:text-[#287a3d]"
          >
            <ArrowLeft size={16} />
            Back to home
          </Link>

          <div className="mt-8 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center bg-[#287a3d] text-white">
              <Bot size={25} />
            </div>
            <div>
              <p className="text-xs font-bold tracking-[2px] text-[#287a3d]">
                KRISHIHAAT INTELLIGENCE
              </p>
              <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#1d3523] sm:text-4xl">
                AI Assistant
              </h1>
            </div>
          </div>

          <p className="mt-4 max-w-xl text-sm leading-7 text-[#68766a] sm:text-base">
            Get helpful answers about farming, crops, harvest planning and
            using the KrishiHaat marketplace.
          </p>
        </div>
      </section>

      <section className="container-custom py-8 sm:py-12">
        <div className="mx-auto max-w-3xl overflow-hidden border border-[#e5ebe2] bg-white">
          <div className="flex items-center justify-between border-b border-[#edf1eb] px-4 py-4 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center bg-[#edf5e9] text-[#287a3d]">
                <Leaf size={20} />
              </div>
              <div>
                <p className="text-sm font-bold text-[#263b2a]">
                  KrishiHaat Assistant
                </p>
                <p className="mt-0.5 text-xs text-[#89968b]">
                  Powered by Gemini AI
                </p>
              </div>
            </div>
            <span className="flex items-center gap-1.5 text-xs font-medium text-[#287a3d]">
              <span className="h-2 w-2 rounded-full bg-[#287a3d]" />
              Ready to help
            </span>
          </div>

          <div className="min-h-[380px] space-y-5 bg-[#fbfcfa] p-4 sm:min-h-[440px] sm:p-6">
            {messages.length === 0 ? (
              <div className="flex min-h-[330px] flex-col items-center justify-center text-center">
                <div className="flex h-14 w-14 items-center justify-center bg-[#edf5e9] text-[#287a3d]">
                  <Sparkles size={27} />
                </div>

                <h2 className="mt-5 text-lg font-bold text-[#263b2a]">
                  How can I help you today?
                </h2>
                <p className="mt-2 max-w-sm text-sm leading-6 text-[#788779]">
                  Ask a question about farming, crops or buying fresh harvests.
                </p>

                <div className="mt-7 grid w-full gap-2 sm:grid-cols-2">
                  {suggestions.map((item) => (
                    <button
                      key={item}
                      onClick={() => askQuestion(item)}
                      disabled={loading}
                      className="border border-[#e5ebe2] bg-white p-3 text-left text-xs leading-5 text-[#526253] transition hover:border-[#b9d1b4] hover:text-[#287a3d] disabled:opacity-50"
                    >
                      <MessageCircle
                        size={14}
                        className="mb-2 text-[#287a3d]"
                      />
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {messages.map((message, index) => (
                  <div
                    key={`${index}-${message.role}`}
                    className={`flex gap-3 ${
                      message.role === "user"
                        ? "flex-row-reverse"
                        : "flex-row"
                    }`}
                  >
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center ${
                        message.role === "user"
                          ? "bg-[#e8eee5] text-[#354638]"
                          : "bg-[#287a3d] text-white"
                      }`}
                    >
                      {message.role === "user" ? (
                        <User size={16} />
                      ) : (
                        <Bot size={17} />
                      )}
                    </div>

                    <div
                      className={`max-w-[85%] whitespace-pre-wrap px-4 py-3 text-sm leading-7 ${
                        message.role === "user"
                          ? "bg-[#edf5e9] text-[#263b2a]"
                          : "border border-[#e5ebe2] bg-white text-[#526253]"
                      }`}
                    >
                      {message.content}
                    </div>
                  </div>
                ))}

                {loading && (
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center bg-[#287a3d] text-white">
                      <Bot size={17} />
                    </div>
                    <div
                      className="bg-white px-4 py-3 text-sm text-[#788779]"
                      role="status"
                    >
                      Thinking...
                    </div>
                  </div>
                )}
              </>
            )}

            {error && (
              <p
                role="alert"
                className="border border-red-100 bg-red-50 p-3 text-xs leading-5 text-red-700"
              >
                {error}
              </p>
            )}
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              askQuestion();
            }}
            className="flex items-center gap-2 border-t border-[#edf1eb] bg-white p-3 sm:p-4"
          >
            <input
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              placeholder="Ask something about farming..."
              maxLength={1000}
              disabled={loading}
              className="h-12 min-w-0 flex-1 border border-[#e5ebe2] bg-[#fbfcfa] px-4 text-sm text-[#263b2a] outline-none focus:border-[#287a3d] disabled:opacity-60"
            />

            <button
              type="submit"
              disabled={!question.trim() || loading}
              aria-label="Send message"
              className="flex h-12 w-12 shrink-0 items-center justify-center bg-[#287a3d] text-white transition hover:bg-[#1d5e2e] disabled:cursor-not-allowed disabled:bg-[#a9b8a8]"
            >
              <Send size={18} />
            </button>
          </form>
        </div>

        <p className="mx-auto mt-4 max-w-3xl text-center text-xs leading-5 text-[#89968b]">
          AI responses may not always be accurate. Verify important
          agricultural decisions with a qualified expert.
        </p>
      </section>
    </main>
  );
}
