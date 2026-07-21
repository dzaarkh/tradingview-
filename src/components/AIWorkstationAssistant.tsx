import React, { useState, useRef, useEffect } from "react";
import { Asset, DrawingLine, ChatMessage } from "../types";
import { Sparkles, Send, RefreshCw, AlertTriangle, ChevronRight, BookOpen, MessageSquare, ShieldAlert } from "lucide-react";

interface AIWorkstationAssistantProps {
  asset: Asset;
  drawings: DrawingLine[];
  indicators: string[];
}

export default function AIWorkstationAssistant({
  asset,
  drawings,
  indicators,
}: AIWorkstationAssistantProps) {
  const [activeTab, setActiveTab] = useState<"chat" | "report">("chat");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "model",
      text: `Greetings. I am the TradingPro Technical AI assistant. Ask me questions about macro levels, indicator signals, or request an automated risk evaluation of the ${asset.symbol} chart.`,
      timestamp: new Date(),
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [userNotes, setUserNotes] = useState("");
  const [generatedReport, setGeneratedReport] = useState<string | null>(null);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);

  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Auto scroll chat to bottom when message is added
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, isLoading]);

  // Handle Chat messaging to backend API
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: "user",
      text: inputText,
      timestamp: new Date(),
    };

    setChatMessages((prev) => [...prev, userMsg]);
    setInputText("");
    setIsLoading(true);

    try {
      const history = chatMessages.map((m) => ({
        role: m.role,
        text: m.text,
      }));

      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMsg.text,
          history,
          ticker: asset.symbol,
          currentPrice: asset.price,
        }),
      });

      if (!res.ok) throw new Error("Server communication failure.");
      const data = await res.json();

      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: "model",
        text: data.text,
        timestamp: new Date(),
      };

      setChatMessages((prev) => [...prev, aiMsg]);
    } catch (err: any) {
      console.error(err);
      setChatMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "model",
          text: `[SYSTEM ERROR] Failed to connect with backend technical analyst. Please ensure Express server is healthy and try again.`,
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  // Generate Technical Analyst Report based on current indicators, drawings & notes
  const handleGenerateReport = async () => {
    setIsGeneratingReport(true);
    setGeneratedReport(null);

    try {
      const res = await fetch("/api/ai/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ticker: asset.symbol,
          price: asset.price,
          indicators,
          drawings: drawings.length,
          notes: userNotes,
        }),
      });

      if (!res.ok) throw new Error("Could not synthesize document.");
      const data = await res.json();
      setGeneratedReport(data.report);
    } catch (err: any) {
      console.error(err);
      setGeneratedReport(
        `### ERROR GENERATING TECHNICAL MEMORANDUM\n\nThe server-side GenAI routine could not process this chart's drawings. Ensure process.env.GEMINI_API_KEY is configured correctly in Settings > Secrets to enable complete multi-variable intelligence reports.`
      );
    } finally {
      setIsGeneratingReport(false);
    }
  };

  return (
    <div className="w-full lg:w-[320px] bg-surface-container border-l lg:border-l border-t lg:border-t-0 border-border-subtle flex flex-col h-full shrink-0" id="ai-assistant-side-panel">
      {/* Tab Selectors */}
      <div className="flex border-b border-border-subtle bg-surface-medium">
        <button
          onClick={() => setActiveTab("chat")}
          className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 border-b-2 transition-all ${
            activeTab === "chat"
              ? "border-primary text-primary bg-surface-deep/50"
              : "border-transparent text-text-muted hover:text-on-surface hover:bg-surface-deep/20"
          }`}
        >
          <MessageSquare size={13} />
          <span>Analyst Chat</span>
        </button>
        <button
          onClick={() => setActiveTab("report")}
          className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 border-b-2 transition-all ${
            activeTab === "report"
              ? "border-primary text-primary bg-surface-deep/50"
              : "border-transparent text-text-muted hover:text-on-surface hover:bg-surface-deep/20"
          }`}
        >
          <Sparkles size={13} />
          <span>Synthesis Report</span>
        </button>
      </div>

      {/* Tab Area: Live Technical Analyst Chat */}
      {activeTab === "chat" && (
        <div className="flex-1 flex flex-col h-[400px] lg:h-[450px]">
          {/* Messages window */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin scrollbar-thumb-surface-container-highest">
            {chatMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col max-w-[85%] ${
                  msg.role === "user" ? "ml-auto items-end" : "mr-auto items-start"
                }`}
              >
                <span className="text-[9px] text-text-muted font-bold mb-0.5 uppercase tracking-wide">
                  {msg.role === "user" ? "You" : "Technical Lead AI"}
                </span>
                <div
                  className={`rounded p-2.5 text-xs leading-relaxed ${
                    msg.role === "user"
                      ? "bg-primary-container text-white rounded-tr-none"
                      : "bg-surface-container-high border border-border-subtle text-on-surface-variant rounded-tl-none"
                  }`}
                  style={{ whiteSpace: "pre-wrap" }}
                >
                  {msg.text}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex flex-col items-start max-w-[85%] animate-pulse">
                <span className="text-[9px] text-text-muted font-bold mb-0.5 uppercase">Technical Lead AI</span>
                <div className="bg-surface-container-high border border-border-subtle rounded p-2 text-xs text-text-muted">
                  Analyzing orderbook and overlays...
                </div>
              </div>
            )}
            <div ref={chatBottomRef} />
          </div>

          {/* Message Prompt input */}
          <form onSubmit={handleSendMessage} className="p-3 border-t border-border-subtle bg-surface-medium flex gap-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={`Ask about ${asset.symbol} signals...`}
              className="flex-1 bg-surface-deep border border-border-subtle rounded px-3 py-1.5 text-xs text-on-surface placeholder:text-text-muted focus:outline-none focus:ring-1 focus:ring-primary"
            />
            <button
              type="submit"
              disabled={isLoading || !inputText.trim()}
              className="bg-primary-container hover:opacity-90 disabled:opacity-40 text-white p-2 rounded transition-opacity"
            >
              <Send size={14} />
            </button>
          </form>
        </div>
      )}

      {/* Tab Area: Automated Financial Memo / Report Generator */}
      {activeTab === "report" && (
        <div className="flex-1 p-4 flex flex-col h-[400px] lg:h-[450px] overflow-y-auto space-y-4">
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-on-surface uppercase tracking-wider flex items-center gap-1.5">
              <BookOpen size={13} className="text-primary" /> Technical Memo Generator
            </h4>
            <p className="text-[11px] text-text-muted leading-relaxed">
              Synthesize an institutional technical research report based on your loaded indicators and drawn overlays.
            </p>
          </div>

          {/* Context Card */}
          <div className="bg-surface-deep border border-border-subtle rounded p-3 text-xs space-y-2">
            <div className="flex justify-between border-b border-border-subtle/40 pb-1.5">
              <span className="text-text-muted">Target Asset:</span>
              <span className="font-bold text-on-surface">{asset.symbol}</span>
            </div>
            <div className="flex justify-between border-b border-border-subtle/40 pb-1.5">
              <span className="text-text-muted">Active Overlays:</span>
              <span className="font-data-mono text-[11px] text-primary">{indicators.length > 0 ? indicators.join(", ") : "None"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-muted">Custom Drawings:</span>
              <span className="font-data-mono text-[11px] text-primary">{drawings.length} overlays plotted</span>
            </div>
          </div>

          {/* User Scribble Notes field */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase text-text-muted tracking-wider block">Add Analyst Notes (Optional)</label>
            <textarea
              value={userNotes}
              onChange={(e) => setUserNotes(e.target.value)}
              placeholder="e.g. Volume seems falling on breakouts. RSI near 60. Is it a fake-out?"
              rows={2}
              className="w-full bg-surface-deep border border-border-subtle rounded p-2 text-xs text-on-surface placeholder:text-text-muted focus:outline-none focus:ring-1 focus:ring-primary resize-none"
            />
          </div>

          {/* CTA Trigger */}
          <button
            onClick={handleGenerateReport}
            disabled={isGeneratingReport}
            className="w-full py-2.5 bg-primary-container text-white rounded font-bold text-xs flex items-center justify-center gap-1.5 hover:opacity-90 disabled:opacity-50 transition-all shadow-md shadow-primary-container/10"
          >
            {isGeneratingReport ? (
              <>
                <RefreshCw size={13} className="animate-spin" />
                <span>Synthesizing Memo...</span>
              </>
            ) : (
              <>
                <Sparkles size={13} />
                <span>Compile Institutional Report</span>
              </>
            )}
          </button>

          {/* Generated Report output */}
          {generatedReport && (
            <div className="border border-border-subtle rounded bg-surface-container-high p-3 mt-4 space-y-3 prose prose-invert text-xs max-w-none">
              <div className="flex items-center justify-between border-b border-border-subtle/60 pb-1.5">
                <span className="text-[9px] font-bold text-primary uppercase tracking-wider">TradingPro Research Memo</span>
                <span className="text-[9px] text-text-muted font-data-mono">{new Date().toLocaleDateString()}</span>
              </div>
              <div className="text-on-surface-variant leading-relaxed text-xs overflow-wrap break-word space-y-2 whitespace-pre-line">
                {generatedReport}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
