"use client";

import { Suspense, useState, useRef, useEffect } from "react";
import { TabBar } from "@/components/tab-bar";
import { GlassCard, Badge, Skeleton, EmptyState } from "@/components/glass-card";
import { useFetch } from "@/hooks/use-fetch";
import { useSearchParams } from "next/navigation";
import { MessageSquare, Send, Terminal, Zap, Mic, MicOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";

const tabs = [
  { id: "chat", label: "Chat" },
  { id: "command", label: "Command" },
];

interface ChatMessage {
  role: string;
  content: string;
  timestamp?: string;
  session?: string;
}

const commands = [
  { name: "/status", desc: "Show session status", emoji: "📊" },
  { name: "/reasoning", desc: "Toggle reasoning mode", emoji: "🧠" },
  { name: "/model opus", desc: "Switch to Opus", emoji: "🦞" },
  { name: "/model sonnet", desc: "Switch to Sonnet", emoji: "🎵" },
];

function ChatContent() {
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab") || "chat";

  return (
    <div>
      <h1 className="text-xl font-semibold text-white/90 mb-4">Chat</h1>
      <TabBar tabs={tabs} defaultTab="chat" />
      {tab === "chat" && <ChatTab />}
      {tab === "command" && <CommandTab />}
    </div>
  );
}

function ChatTab() {
  const [input, setInput] = useState("");
  const [localMessages, setLocalMessages] = useState<ChatMessage[]>([]);
  const [sending, setSending] = useState(false);
  const [listening, setListening] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);

  const { data } = useFetch<{ messages: ChatMessage[] }>("/api/chat-history?limit=30");
  const historyMessages = data?.messages || [];
  const allMessages = [...historyMessages, ...localMessages];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [allMessages.length]);

  const sendMessage = async () => {
    if (!input.trim() || sending) return;
    const msg = input.trim();
    setInput("");
    setSending(true);

    setLocalMessages(prev => [...prev, { role: "user", content: msg, timestamp: new Date().toISOString() }]);

    try {
      await fetch("/api/chat-send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: msg }),
      });
      setLocalMessages(prev => [...prev, {
        role: "assistant",
        content: "Message queued. The agent will process it on next check.",
        timestamp: new Date().toISOString(),
      }]);
    } catch {
      setLocalMessages(prev => [...prev, {
        role: "assistant",
        content: "Failed to send message.",
        timestamp: new Date().toISOString(),
      }]);
    }
    setSending(false);
  };

  const toggleVoice = () => {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = "en-NZ";

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput((prev: string) => prev + transcript);
        setListening(false);
      };

      recognition.onerror = () => setListening(false);
      recognition.onend = () => setListening(false);

      recognitionRef.current = recognition;
      recognition.start();
      setListening(true);
    } catch {
      // Speech recognition not available
    }
  };

  const channelColors: Record<string, string> = {
    telegram: "text-blue-400 bg-blue-500/10",
    whatsapp: "text-green-400 bg-green-500/10",
    discord: "text-purple-400 bg-purple-500/10",
  };

  return (
    <div className="flex gap-4 h-[calc(100vh-180px)]">
      {/* Session sidebar */}
      <div className="w-56 shrink-0 hidden md:block">
        <GlassCard className="h-full !p-3">
          <h3 className="text-[10px] text-white/40 uppercase tracking-wider mb-3">Sessions</h3>
          <div className="space-y-1">
            {["Main Session", "KlawKohders:242", "KlawKohders:123", "Bonks & Stinks"].map((s, i) => (
              <div key={s} className={`px-3 py-2 rounded-lg text-xs cursor-pointer transition-colors ${i === 0 ? "bg-white/[0.06] text-white/80" : "text-white/40 hover:bg-white/[0.03]"}`}>
                {s}
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      {/* Chat area */}
      <div className="flex-1 flex flex-col">
        <GlassCard className="flex-1 !p-4 flex flex-col">
          <ScrollArea className="flex-1 mb-4">
            <div className="space-y-4 pr-4">
              {allMessages.length === 0 ? (
                <EmptyState icon={<MessageSquare className="w-6 h-6" />} title="No messages yet" description="Start a conversation" />
              ) : (
                allMessages.map((msg, i) => (
                  <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                    <div className="max-w-[80%]">
                      <div className={`px-3 py-2 rounded-2xl text-xs ${msg.role === "user" ? "bg-blue-500/20 text-blue-100 rounded-br-md" : "bg-white/[0.05] text-white/70 rounded-bl-md"}`}>
                        <pre className="whitespace-pre-wrap font-sans">{msg.content}</pre>
                      </div>
                      <div className={`flex items-center gap-2 mt-1 ${msg.role === "user" ? "justify-end" : ""}`}>
                        {msg.timestamp && (
                          <span className="text-[9px] text-white/20">
                            {new Date(msg.timestamp).toLocaleTimeString("en-NZ", { hour: "2-digit", minute: "2-digit" })}
                          </span>
                        )}
                        {msg.session && (
                          <span className="text-[9px] text-white/15">{msg.session}</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
              <div ref={messagesEndRef} />
            </div>
          </ScrollArea>

          {/* Input */}
          <div className="flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              placeholder="Send a message..."
              className="flex-1 bg-white/[0.03] border-white/[0.06] text-xs"
              disabled={sending}
            />
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleVoice}
              className={`shrink-0 ${listening ? "text-red-400 bg-red-500/10" : "text-white/40 hover:text-white/60"}`}
            >
              {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </Button>
            <Button
              onClick={sendMessage}
              disabled={sending || !input.trim()}
              className="shrink-0 bg-blue-500/20 text-blue-400 hover:bg-blue-500/30"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}

function CommandTab() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <GlassCard>
        <div className="flex items-center gap-2 mb-4">
          <Terminal className="w-4 h-4 text-green-400" />
          <h3 className="text-sm font-medium text-white/80">Quick Commands</h3>
        </div>
        <div className="space-y-2">
          {commands.map(cmd => (
            <div key={cmd.name} className="flex items-center justify-between p-3 rounded-lg bg-white/[0.02] hover:bg-white/[0.04] cursor-pointer transition-colors">
              <div className="flex items-center gap-2">
                <span>{cmd.emoji}</span>
                <code className="text-xs text-blue-400 font-mono">{cmd.name}</code>
              </div>
              <span className="text-[10px] text-white/40">{cmd.desc}</span>
            </div>
          ))}
        </div>
      </GlassCard>

      <GlassCard delay={0.05}>
        <div className="flex items-center gap-2 mb-4">
          <Zap className="w-4 h-4 text-yellow-400" />
          <h3 className="text-sm font-medium text-white/80">Actions</h3>
        </div>
        <div className="space-y-2">
          {[
            { name: "Spawn Sub-Agent", emoji: "🤖" },
            { name: "Check Heartbeat", emoji: "💓" },
            { name: "Run Stock Update", emoji: "📈" },
            { name: "Memory Search", emoji: "🧠" },
            { name: "Security Audit", emoji: "🔒" },
            { name: "Force Sync", emoji: "🔄" },
          ].map(action => (
            <Button key={action.name} variant="ghost" className="w-full justify-start text-xs text-white/60 hover:text-white/80 h-auto py-3">
              <span className="mr-2">{action.emoji}</span> {action.name}
            </Button>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}

export default function ChatPage() {
  return <Suspense fallback={<Skeleton className="h-96 w-full" />}><ChatContent /></Suspense>;
}
