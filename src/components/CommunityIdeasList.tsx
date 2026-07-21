import React, { useState } from "react";
import { CommunityIdea } from "../types";
import { Eye, MessageSquare, Send, Sparkles, X, PlusCircle, PenTool } from "lucide-react";
import { initialIdeas } from "../data";

interface CommunityIdeasListProps {
  onSelectTicker: (symbol: string) => void;
}

export default function CommunityIdeasList({ onSelectTicker }: CommunityIdeasListProps) {
  const [ideas, setIdeas] = useState<CommunityIdea[]>(initialIdeas);
  const [selectedIdea, setSelectedIdea] = useState<CommunityIdea | null>(null);
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newTicker, setNewTicker] = useState("BTCUSD");
  const [newNotes, setNewNotes] = useState("");
  const [newAnalysis, setNewAnalysis] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  // Auto generate professional analysis via Gemini for user's published idea
  const handleAIGenerateAnalysis = async () => {
    if (!newTitle.trim()) return;
    setIsGenerating(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: `Write a 2-paragraph professional, institutional-grade technical analysis for a trade idea titled: "${newTitle}" on the ticker: "${newTicker}". Mention key indicators, moving averages, and a precise resistance/support target. Highlight stop loss management. Tone: Mathematical, objective, expert chartist.`,
          ticker: newTicker,
        }),
      });

      if (!res.ok) throw new Error("Could not reach generation servers.");
      const data = await res.json();
      setNewAnalysis(data.text);
    } catch (err) {
      console.error(err);
      setNewAnalysis(
        `**TECHNICAL PERSPECTIVE**\n\nThe ${newTicker} is forming a classical consolidative flag on the 4-hour interval. Dynamic volume profiles support continuation. (Activate live AI generation by configuring your Gemini API key in Settings > Secrets).`
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePublishIdea = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    // Hotlink stock images based on selection
    let mockImg = "https://lh3.googleusercontent.com/aida-public/AB6AXuAbYPEzZgqxTIJg0jsVKhv4qXS-E86AcDeu1pD-9Nhxbo3v2bI1D6rw1lfWHlH4GkncebFT8p4kaVV5kzN6Inlng_v9jNGisWRwHyoj7FJCi4k03Qfp-6-EIOkal6iBJC-t250i_gPMkSlqjr8luSbzCujw4vqS8zLd5UY2pmW6QaxxfJcX8eEwx8dO7LldiK1uavm95LERWYGR73al1IptVGk4o8T_oramOoTjPodTiwDReWL_thSf";
    if (newTicker === "S&P 500") {
      mockImg = "https://lh3.googleusercontent.com/aida-public/AB6AXuCl4b6flIVJjOMfHKKicsl5gMgE2uca6JWj4RR3iS2G8RFKKHBHoRdUUJdV2tbXS91D9n-FEulKOOOCY6r8vLFX1dfVAhzB9wfjmi91trexTFSQp2PKp6osJ4hcELWAbujfjDBy2jAysTcxqpNm7P2aHF9D0M7XnDCZgNLBzmkCJ1So5uZT7Oj6YIjJNHuXUh48oUqylMTdXMENWJkSND1ZHGzllnr4u4v2t8ONY7ZDZPaFbeIbTIUW";
    } else if (newTicker === "XAUUSD") {
      mockImg = "https://lh3.googleusercontent.com/aida-public/AB6AXuDN24Mm3p95UWyD5pWILfz6qTJPbYtG7uayuYTWgT3Lh4AjauFJ_KE5OpMF_hrKbTkNyY2LdUJsHZpkRRMb68LWSarRyyZwAxfn0YrCOsts4eScHQd6QtemY6Yid_cvohuvs15O5mGT64H5uowMTtLkFY4ESVPMzivSloE_SyPqEyKtUPpFF8ZyX5nvzGrAVu7A8wccFIvIUpu4KruvX89CkTad_y6a0amwg62r4f3uEWI3Ttiu-LAJ";
    }

    const newIdea: CommunityIdea = {
      id: `idea-${Date.now()}`,
      title: newTitle,
      author: "Alpha_Trader_Pro",
      authorInitials: "AT",
      authorColor: "bg-indigo-600",
      ticker: newTicker,
      views: "1.2k",
      comments: 0,
      imageUrl: mockImg,
      analysisText: newAnalysis || newNotes || "No detailed technical parameters specified.",
    };

    setIdeas((prev) => [newIdea, ...prev]);

    // Reset fields
    setNewTitle("");
    setNewNotes("");
    setNewAnalysis("");
    setShowPublishModal(false);
  };

  return (
    <section className="py-12 px-margin-page border-t border-border-subtle" id="community-ideas">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-headline-lg font-headline-lg font-bold text-on-surface">Community Ideas</h2>
          <p className="text-text-muted text-xs mt-1">Top technical analysis and market calls from our global community</p>
        </div>
        <button
          onClick={() => setShowPublishModal(true)}
          className="text-primary text-xs font-bold border border-primary/20 hover:bg-primary/10 px-3.5 py-1.5 rounded transition-all flex items-center gap-1.5"
        >
          <PlusCircle size={14} />
          <span>Publish Trade Idea</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
        {ideas.map((idea) => (
          <div
            key={idea.id}
            onClick={() => setSelectedIdea(idea)}
            className="group bg-surface-medium border border-border-subtle rounded overflow-hidden hover:border-primary/50 transition-all duration-300 cursor-pointer"
          >
            <div className="aspect-video w-full relative bg-surface-container-highest overflow-hidden">
              <img
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                src={idea.imageUrl}
                alt={idea.title}
                referrerPolicy="no-referrer"
              />
              <div className="absolute top-2.5 right-2.5 bg-black/75 backdrop-blur px-2.5 py-1 rounded text-[10px] font-bold text-white tracking-wide border border-white/10">
                {idea.ticker}
              </div>
            </div>
            <div className="p-4 space-y-4">
              <h4 className="text-sm font-bold text-on-surface leading-snug line-clamp-2 group-hover:text-primary transition-colors">
                {idea.title}
              </h4>
              <div className="flex items-center justify-between border-t border-border-subtle/40 pt-3">
                <div className="flex items-center gap-2">
                  <div className={`w-6.5 h-6.5 rounded-full ${idea.authorColor} text-[10px] text-white flex items-center justify-center font-black shadow-inner`}>
                    {idea.authorInitials}
                  </div>
                  <span className="text-xs font-semibold text-text-muted">{idea.author}</span>
                </div>
                <div className="flex items-center gap-3 text-text-muted">
                  <span className="flex items-center gap-1 text-[10px] font-medium">
                    <Eye size={12} /> {idea.views}
                  </span>
                  <span className="flex items-center gap-1 text-[10px] font-medium">
                    <MessageSquare size={12} /> {idea.comments}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Detail Analysis Overlay Modal */}
      {selectedIdea && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-surface-container border border-border-subtle rounded-lg max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-border-subtle bg-surface-medium">
              <div className="flex items-center gap-2">
                <span className="bg-primary/20 text-primary border border-primary/20 text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                  {selectedIdea.ticker}
                </span>
                <span className="text-xs text-text-muted">Idea Chartist: {selectedIdea.author}</span>
              </div>
              <button
                onClick={() => setSelectedIdea(null)}
                className="p-1.5 hover:bg-surface-container-highest rounded text-text-muted hover:text-on-surface transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto">
              <div className="aspect-video w-full bg-surface-deep relative">
                <img
                  className="w-full h-full object-cover"
                  src={selectedIdea.imageUrl}
                  alt={selectedIdea.title}
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="p-6 space-y-4">
                <h3 className="text-lg font-bold text-on-surface leading-tight">{selectedIdea.title}</h3>
                <div className="prose prose-invert text-sm text-on-surface-variant leading-relaxed whitespace-pre-wrap font-sans">
                  {selectedIdea.analysisText || "Detailed analysis commentary has not been processed for this node."}
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-border-subtle bg-surface-medium flex justify-between gap-3 text-xs">
              <button
                onClick={() => {
                  onSelectTicker(selectedIdea.ticker);
                  setSelectedIdea(null);
                }}
                className="px-4 py-2 bg-primary-container text-white font-bold rounded hover:opacity-95 transition-opacity"
              >
                Load Ticker to Workspace
              </button>
              <button
                onClick={() => setSelectedIdea(null)}
                className="px-4 py-2 border border-border-subtle text-text-muted hover:text-on-surface hover:bg-surface-container-highest rounded transition-all"
              >
                Close Analysis
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Publish Idea Overlay Modal */}
      {showPublishModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-surface-container border border-border-subtle rounded-lg max-w-lg w-full shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-border-subtle bg-surface-medium">
              <h3 className="text-sm font-bold uppercase tracking-wider text-on-surface flex items-center gap-1.5">
                <PenTool size={15} className="text-primary" /> Publish Technical Analysis
              </h3>
              <button
                onClick={() => setShowPublishModal(false)}
                className="p-1 text-text-muted hover:text-on-surface hover:bg-surface-container-highest rounded transition-all"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handlePublishIdea} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-text-muted uppercase block">Select Target Asset</label>
                  <select
                    value={newTicker}
                    onChange={(e) => setNewTicker(e.target.value)}
                    className="w-full bg-surface-deep border border-border-subtle rounded px-3 py-2 text-on-surface focus:ring-1 focus:ring-primary"
                  >
                    <option value="BTCUSD">BTCUSD (Bitcoin)</option>
                    <option value="S&P 500">S&P 500 Index</option>
                    <option value="XAUUSD">XAUUSD (Gold)</option>
                    <option value="AAPL">AAPL (Apple)</option>
                    <option value="TSLA">TSLA (Tesla)</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-text-muted uppercase block">Trading Chartist handle</label>
                  <input
                    type="text"
                    disabled
                    value="@Alpha_Trader_Pro"
                    className="w-full bg-surface-medium border border-border-subtle rounded px-3 py-2 text-text-muted cursor-not-allowed font-medium"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-text-muted uppercase block">Analysis Headline Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Symmetrical Wedge Breakout Potential"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-surface-deep border border-border-subtle rounded px-3 py-2 text-on-surface focus:ring-1 focus:ring-primary placeholder:text-text-muted"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-bold text-text-muted uppercase block">Detailed commentary</label>
                  <button
                    type="button"
                    onClick={handleAIGenerateAnalysis}
                    disabled={isGenerating || !newTitle.trim()}
                    className="text-[10px] text-primary font-bold flex items-center gap-1 hover:underline disabled:opacity-40"
                  >
                    <Sparkles size={11} />
                    <span>{isGenerating ? "Synthesizing AI text..." : "Auto-Generate via AI Chartist"}</span>
                  </button>
                </div>
                <textarea
                  placeholder="Describe indicator signals, targets, and volume constraints or let AI generate it above..."
                  rows={4}
                  value={newAnalysis}
                  onChange={(e) => setNewAnalysis(e.target.value)}
                  className="w-full bg-surface-deep border border-border-subtle rounded p-3 text-on-surface focus:ring-1 focus:ring-primary placeholder:text-text-muted resize-none font-sans"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-border-subtle/50">
                <button
                  type="button"
                  onClick={() => setShowPublishModal(false)}
                  className="px-4 py-2 border border-border-subtle text-text-muted hover:text-on-surface rounded transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!newTitle.trim()}
                  className="px-5 py-2 bg-primary-container text-white font-bold rounded hover:opacity-95 transition-opacity flex items-center gap-1.5"
                >
                  <Send size={13} />
                  <span>Publish to Community</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
