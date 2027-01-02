"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Bot,
  Clock3,
  Leaf,
  MessageCircle,
  MessageSquare,
  Plus,
  Send,
  Sparkles,
  User,
} from "lucide-react";
import { toast } from "sonner";
import axiosInstance from "@/lib/axios";
import { useToastError } from "@/lib/use-toast-error";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface ConversationSummary {
  _id: string;
  title: string;
  updatedAt: string;
  messages?: Message[];
}

const suggestions = [
  "When is the best season to grow tomatoes?",
  "How can I keep vegetables fresh?",
  "How does KrishiHaat ordering work?",
  "What should I know before buying a harvest?",
];

const AI_CHAT_COMPLETED_EVENT = "krishihaat:ai-chat-completed";

export default function AIAssistantPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [conversationLoading, setConversationLoading] = useState(false);
  const [error, setError] = useState("");
  const [historyError, setHistoryError] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const pageActiveRef = useRef(false);
  useToastError(error);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, conversationLoading]);

  useEffect(() => {
    let active = true;
    pageActiveRef.current = true;

    axiosInstance
      .get("/ai/history")
      .then(async (response) => {
        if (!active) return;

        const history = Array.isArray(response.data?.data)
          ? response.data.data
          : [];
        setConversations(history);

        if (history.length > 0) {
          setConversationLoading(true);
          const latestResponse = await axiosInstance.get(
            `/ai/history/${history[0]._id}`
          );

          if (!active) return;

          const latestConversation = latestResponse.data?.data;
          setConversationId(latestConversation?._id || null);
          setMessages(latestConversation?.messages || []);
        }
      })
      .catch(() => {
        if (active) setHistoryError("Could not load your chat history.");
      })
      .finally(() => {
        if (active) {
          setHistoryLoading(false);
          setConversationLoading(false);
        }
      });

    return () => {
      active = false;
      pageActiveRef.current = false;
    };
  }, []);

  const refreshHistory = useCallback(async () => {
    try {
      const response = await axiosInstance.get("/ai/history");
      setConversations(
        Array.isArray(response.data?.data) ? response.data.data : []
      );
      setHistoryError("");
    } catch {
      setHistoryError("Could not refresh your chat history.");
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    const handleChatCompleted = () => {
      void refreshHistory();
    };

    window.addEventListener(AI_CHAT_COMPLETED_EVENT, handleChatCompleted);
    return () =>
      window.removeEventListener(AI_CHAT_COMPLETED_EVENT, handleChatCompleted);
  }, [refreshHistory]);

  const startNewChat = () => {
    if (loading || historyLoading || conversationLoading) return;

    setConversationId(null);
    setMessages([]);
    setQuestion("");
    setError("");
  };

  const openConversation = async (id: string) => {
    if (id === conversationId || loading || conversationLoading) return;

    try {
      setConversationLoading(true);
      setError("");
      const response = await axiosInstance.get(`/ai/history/${id}`);
      const conversation = response.data?.data;
      setConversationId(conversation?._id || null);
      setMessages(conversation?.messages || []);
      setQuestion("");
    } catch {
      setError("Could not open this conversation. Please try again.");
    } finally {
      setConversationLoading(false);
    }
  };

  const askQuestion = async (value?: string) => {
    const text = (value ?? question).trim();

    if (!text || loading || conversationLoading) return;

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
        conversationId: conversationId || undefined,
      });

      const result = response.data?.data;
      const answer = result?.answer;

      if (!answer || typeof result?.conversationId !== "string") {
        throw new Error("The assistant could not save its response.");
      }

      if (pageActiveRef.current) {
        setConversationId(result.conversationId);
        setMessages((previous) => [
          ...previous,
          { role: "assistant", content: answer },
        ]);
      }

      toast.success("AI response is ready", {
        description: "Your conversation has been saved to chat history.",
        duration: 8000,
      });
      window.dispatchEvent(new Event(AI_CHAT_COMPLETED_EVENT));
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

      if (pageActiveRef.current) {
        setMessages((previous) => {
          const lastMessage = previous[previous.length - 1];
          return lastMessage?.role === "user" && lastMessage.content === text
            ? previous.slice(0, -1)
            : previous;
        });
        setError(message);
      } else {
        toast.error("AI response could not be completed", {
          description: message,
          duration: 8000,
        });
      }
    } finally {
      if (pageActiveRef.current) {
        setLoading(false);
      }
    }
  };

  const activeTitle = conversations.find(
    (conversation) => conversation._id === conversationId
  )?.title;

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
        <div className="mx-auto grid max-w-5xl gap-4 lg:grid-cols-[250px_minmax(0,1fr)]">
          <aside className="flex max-h-[230px] flex-col border border-[#e5ebe2] bg-white p-3 lg:max-h-[680px]">
            <div className="flex items-center justify-between gap-2 px-1 pb-3">
              <div>
                <h2 className="text-sm font-bold text-[#263b2a]">Your chats</h2>
                <p className="mt-0.5 text-[11px] text-[#89968b]">
                  Saved to your account
                </p>
              </div>
              <button
                type="button"
                onClick={startNewChat}
                disabled={loading || historyLoading || conversationLoading}
                aria-label="Start a new chat"
                title="New chat"
                className="flex h-9 w-9 shrink-0 items-center justify-center bg-[#287a3d] text-white transition hover:bg-[#1d5e2e] disabled:opacity-50"
              >
                <Plus size={18} />
              </button>
            </div>

            {historyError && (
              <p role="alert" className="mb-2 px-1 text-xs text-red-700">
                {historyError}
              </p>
            )}

            <div className="min-h-0 flex-1 space-y-1 overflow-y-auto border-t border-[#edf1eb] pt-2">
              {historyLoading ? (
                <p className="px-2 py-4 text-xs text-[#89968b]">
                  Loading history...
                </p>
              ) : conversations.length === 0 ? (
                <p className="px-2 py-4 text-xs leading-5 text-[#89968b]">
                  Your saved conversations will appear here.
                </p>
              ) : (
                conversations.map((conversation) => (
                  <button
                    key={conversation._id}
                    type="button"
                    onClick={() => void openConversation(conversation._id)}
                    disabled={loading || conversationLoading}
                    aria-current={
                      conversation._id === conversationId ? "true" : undefined
                    }
                    className={`flex w-full items-start gap-2.5 px-2.5 py-2.5 text-left transition disabled:opacity-60 ${
                      conversation._id === conversationId
                        ? "bg-[#edf5e9] text-[#287a3d]"
                        : "text-[#526253] hover:bg-[#f6f8f4]"
                    }`}
                  >
                    <MessageSquare
                      size={15}
                      className="mt-0.5 shrink-0"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-semibold">
                        {conversation.title}
                      </span>
                      <span className="mt-1 flex items-center gap-1 text-[10px] text-[#89968b]">
                        <Clock3 size={11} />
                        {new Date(conversation.updatedAt).toLocaleDateString()}
                      </span>
                    </span>
                  </button>
                ))
              )}
            </div>
          </aside>

          <div className="overflow-hidden border border-[#e5ebe2] bg-white">
            <div className="flex min-h-[72px] items-center justify-between gap-3 border-b border-[#edf1eb] px-4 py-4 sm:px-6">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-[#edf5e9] text-[#287a3d]">
                  <Leaf size={20} />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#263b2a]">
                    KrishiHaat Assistant
                  </p>
                  <p className="mt-0.5 truncate text-xs text-[#89968b]">
                    {activeTitle || "Gemini-powered farming and marketplace help"}
                  </p>
                </div>
              </div>
              <span className="hidden shrink-0 items-center gap-1.5 text-xs font-medium text-[#287a3d] sm:flex">
                <span className="h-2 w-2 rounded-full bg-[#287a3d]" />
                Private chat history
              </span>
            </div>

            <div className="max-h-[70vh] min-h-[380px] space-y-5 overflow-y-auto bg-[#fbfcfa] p-4 sm:min-h-[500px] sm:p-6">
              {conversationLoading ? (
                <div className="flex min-h-[330px] items-center justify-center text-sm text-[#788779]">
                  Loading conversation...
                </div>
              ) : messages.length === 0 ? (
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
                        type="button"
                        onClick={() => void askQuestion(item)}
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
                        message.role === "user" ? "flex-row-reverse" : "flex-row"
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
              <div ref={messagesEndRef} />
            </div>

            <form
              onSubmit={(event) => {
                event.preventDefault();
                void askQuestion();
              }}
              className="flex items-center gap-2 border-t border-[#edf1eb] bg-white p-3 sm:p-4"
            >
              <input
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                placeholder="Ask something about farming..."
                maxLength={1000}
                disabled={loading || conversationLoading}
                className="h-12 min-w-0 flex-1 border border-[#e5ebe2] bg-[#fbfcfa] px-4 text-sm text-[#263b2a] outline-none focus:border-[#287a3d] disabled:opacity-60"
              />

              <button
                type="submit"
                disabled={!question.trim() || loading || conversationLoading}
                aria-label="Send message"
                className="flex h-12 w-12 shrink-0 items-center justify-center bg-[#287a3d] text-white transition hover:bg-[#1d5e2e] disabled:cursor-not-allowed disabled:bg-[#a9b8a8]"
              >
                <Send size={18} />
              </button>
            </form>
          </div>
        </div>

        <p className="mx-auto mt-4 max-w-5xl text-center text-xs leading-5 text-[#89968b]">
          AI responses may not always be accurate. Verify important
          agricultural decisions with a qualified expert.
        </p>
      </section>
    </main>
  );
}
