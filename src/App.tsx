import React, { useState, useEffect } from "react";
import { Asset, DrawingLine, NewsItem } from "./types";
import { initialAssets, initialNews } from "./data";
import InteractiveChart from "./components/InteractiveChart";
import AIWorkstationAssistant from "./components/AIWorkstationAssistant";
import CommunityIdeasList from "./components/CommunityIdeasList";
import {
  TrendingUp,
  Search,
  Settings,
  Bell,
  User,
  Plus,
  MoreHorizontal,
  ChevronLeft,
  ChevronRight,
  TrendingDown,
  Activity,
  Award,
  Globe,
  Share2,
  Mail,
  Zap,
  Filter,
  Users,
  Eye,
  MessageSquare,
  HelpCircle,
  X,
} from "lucide-react";

export default function App() {
  const [assets, setAssets] = useState<Asset[]>(initialAssets);
  const [selectedAsset, setSelectedAsset] = useState<Asset>(initialAssets[0]);
  const [activeTool, setActiveTool] = useState<string>("cursor");
  const [drawings, setDrawings] = useState<DrawingLine[]>([]);
  const [indicators, setIndicators] = useState<string[]>(["SMA"]);
  const [searchQuery, setSearchQuery] = useState("");
  const [showNewsModal, setShowNewsModal] = useState<NewsItem | null>(null);

  // Simulated live-pricing ticks engine for high performance immersion
  useEffect(() => {
    const timer = setInterval(() => {
      setAssets((prevAssets) =>
        prevAssets.map((asset) => {
          // slight volatility modifier
          const volatility = asset.category === "CRYPTO" ? 0.002 : 0.0004;
          const deltaPercent = (Math.random() - 0.495) * volatility;
          const newPrice = asset.price * (1 + deltaPercent);
          const change = asset.change + (newPrice - asset.price);
          const changePercent = asset.changePercent + deltaPercent * 100;

          // Push the new price point into history array and trim old points
          const newHistory = [...asset.history.slice(1), Number(newPrice.toFixed(asset.category === "FOREX" ? 4 : 2))];

          const updated = {
            ...asset,
            price: Number(newPrice.toFixed(asset.category === "FOREX" ? 4 : 2)),
            change: Number(change.toFixed(asset.category === "FOREX" ? 4 : 2)),
            changePercent: Number(changePercent.toFixed(2)),
            history: newHistory,
          };

          // If the currently selected asset is updating, update it as well
          if (asset.symbol === selectedAsset.symbol) {
            setSelectedAsset(updated);
          }

          return updated;
        })
      );
    }, 4000);

    return () => clearInterval(timer);
  }, [selectedAsset]);

  // Scroll to workspace action
  const scrollToWorkspace = () => {
    const el = document.getElementById("workstation-title");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  // Switch overlay indicators helper
  const toggleIndicator = (ind: string) => {
    setIndicators((prev) =>
      prev.includes(ind) ? prev.filter((i) => i !== ind) : [...prev, ind]
    );
  };

  // Quick search and select asset from database
  const handleSearchSelect = (asset: Asset) => {
    setSelectedAsset(asset);
    setSearchQuery("");
  };

  const filteredSearch = searchQuery
    ? assets.filter(
        (a) =>
          a.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
          a.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  return (
    <div className="bg-surface-deep text-on-surface min-h-screen flex flex-col font-sans selection:bg-primary-container selection:text-white" id="main-applet-container">
      {/* Top Navigation bar */}
      <header className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between w-full px-4 h-12 bg-surface-container border-b border-border-subtle">
        <div className="flex items-center gap-6">
          <a onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="text-lg font-black tracking-tight text-on-surface hover:opacity-85 cursor-pointer select-none">
            TradingPro
          </a>
          <nav className="hidden md:flex items-center gap-1 h-full">
            <button className="px-3 py-1 text-xs font-bold text-primary border-b-2 border-primary bg-primary/5">1D</button>
            <button onClick={() => toggleIndicator("SMA")} className={`px-3 py-1 text-xs font-medium rounded transition-all ${indicators.includes("SMA") ? "text-primary font-bold bg-primary/10" : "text-text-muted hover:text-on-surface"}`}>Indicators</button>
            <button onClick={scrollToWorkspace} className="px-3 py-1 text-xs font-medium text-text-muted hover:text-on-surface transition-colors">Workspace</button>
            <button onClick={() => alert("Alert configuration toggled onto Workspace.")} className="px-3 py-1 text-xs font-medium text-text-muted hover:text-on-surface transition-colors flex items-center gap-1">
              <Bell size={12} />
              <span>Alerts</span>
            </button>
          </nav>
        </div>

        {/* Global Search and Secondary buttons */}
        <div className="flex items-center gap-3">
          <div className="relative hidden lg:flex items-center bg-surface-container-high rounded px-2.5 py-1 gap-2 border border-border-subtle w-48 focus-within:w-64 transition-all">
            <Search size={14} className="text-text-muted" />
            <input
              type="text"
              placeholder="Search markets (BTC, AAPL)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent border-none outline-none text-xs text-on-surface w-full placeholder:text-text-muted focus:ring-0"
            />
            {searchQuery && (
              <div className="absolute top-10 left-0 right-0 bg-surface-container border border-border-subtle rounded-lg shadow-2xl p-1.5 space-y-1 z-50 max-h-60 overflow-y-auto">
                {filteredSearch.length > 0 ? (
                  filteredSearch.map((asset) => (
                    <button
                      key={asset.symbol}
                      onClick={() => handleSearchSelect(asset)}
                      className="w-full text-left px-2.5 py-2 hover:bg-surface-container-high rounded text-xs flex justify-between items-center"
                    >
                      <div>
                        <span className="font-bold text-on-surface">{asset.symbol}</span>
                        <span className="text-[10px] text-text-muted ml-2">{asset.name}</span>
                      </div>
                      <span className="font-data-mono text-text-muted">${asset.price.toFixed(asset.category === "FOREX" ? 4 : 2)}</span>
                    </button>
                  ))
                ) : (
                  <div className="text-xs text-text-muted p-2 text-center">No assets found for query.</div>
                )}
              </div>
            )}
          </div>

          <button onClick={() => alert("Premium tier upgrade dialog initiated.")} className="hidden sm:block text-xs font-bold text-on-surface px-3 py-1.5 hover:bg-surface-container-highest transition-colors rounded">
            Upgrade
          </button>
          <button onClick={() => {
            const el = document.getElementById("community-ideas");
            if (el) el.scrollIntoView({ behavior: "smooth" });
          }} className="bg-primary-container text-on-primary-container text-xs font-bold px-4 py-1.5 rounded hover:opacity-90 transition-opacity">
            Publish
          </button>

          {/* User Status indicators */}
          <div className="flex items-center ml-2 border-l border-border-subtle pl-3 gap-1">
            <button className="p-1.5 text-text-muted hover:text-on-surface rounded hover:bg-surface-container-highest transition-colors" title="Settings">
              <Settings size={15} />
            </button>
            <button className="p-1.5 text-text-muted hover:text-on-surface rounded hover:bg-surface-container-highest transition-colors relative" title="Notifications">
              <Bell size={15} />
              <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-bearish-red rounded-full"></span>
            </button>
            <div className="w-6.5 h-6.5 rounded-full bg-surface-container-highest border border-border-subtle flex items-center justify-center text-primary font-bold text-[10px]" title="Profile handle">
              DT
            </div>
          </div>
        </div>
      </header>

      {/* Primary Workspace split */}
      <div className="flex flex-1 pt-12">
        {/* Drawing Sidebar Tools (SideNavBar) on Left */}
        <aside className="fixed left-0 top-12 h-[calc(100vh-48px)] w-12 flex flex-col items-center py-3 bg-surface-container-low border-r border-border-subtle z-40 select-none">
          <div className="flex flex-col gap-1.5 w-full items-center">
            <button
              onClick={() => setActiveTool("cursor")}
              className={`p-2.5 w-9.5 h-9.5 flex items-center justify-center rounded transition-all ${
                activeTool === "cursor" ? "bg-primary-container text-white" : "text-text-muted hover:text-on-surface hover:bg-surface-container-highest"
              }`}
              title="Cursor / Select"
            >
              <Activity size={16} />
            </button>
            <button
              onClick={() => setActiveTool("trendline")}
              className={`p-2.5 w-9.5 h-9.5 flex items-center justify-center rounded transition-all ${
                activeTool === "trendline" ? "bg-primary-container text-white" : "text-text-muted hover:text-on-surface hover:bg-surface-container-highest"
              }`}
              title="Trendline overlay (Click-drag)"
            >
              <TrendingUp size={16} />
            </button>
            <button
              onClick={() => setActiveTool("arrow")}
              className={`p-2.5 w-9.5 h-9.5 flex items-center justify-center rounded transition-all ${
                activeTool === "arrow" ? "bg-primary-container text-white" : "text-text-muted hover:text-on-surface hover:bg-surface-container-highest"
              }`}
              title="Arrow pointer overlay (Click-drag)"
            >
              <ChevronRight size={16} className="rotate-45" />
            </button>
            <button
              onClick={() => setActiveTool("box")}
              className={`p-2.5 w-9.5 h-9.5 flex items-center justify-center rounded transition-all ${
                activeTool === "box" ? "bg-primary-container text-white" : "text-text-muted hover:text-on-surface hover:bg-surface-container-highest"
              }`}
              title="Geometric consolidation rectangle (Click-drag)"
            >
              <Plus size={16} />
            </button>
            <button
              onClick={() => setActiveTool("annotation")}
              className={`p-2.5 w-9.5 h-9.5 flex items-center justify-center rounded transition-all ${
                activeTool === "annotation" ? "bg-primary-container text-white" : "text-text-muted hover:text-on-surface hover:bg-surface-container-highest"
              }`}
              title="Add text annotation (Click chart)"
            >
              <span className="font-bold text-sm">T</span>
            </button>
            <button
              onClick={() => setActiveTool("prediction")}
              className={`p-2.5 w-9.5 h-9.5 flex items-center justify-center rounded transition-all ${
                activeTool === "prediction" ? "bg-primary-container text-white" : "text-text-muted hover:text-on-surface hover:bg-surface-container-highest"
              }`}
              title="Target prediction target overlay (Click-drag)"
            >
              <Award size={16} />
            </button>
          </div>

          <div className="mt-auto flex flex-col gap-1.5 w-full items-center mb-3">
            <button
              onClick={() => {
                setDrawings([]);
                setActiveTool("cursor");
              }}
              disabled={drawings.length === 0}
              className="p-2 w-9 h-9 flex items-center justify-center rounded text-text-muted hover:text-bearish-red hover:bg-surface-container-highest disabled:opacity-30 disabled:pointer-events-none transition-colors"
              title="Clear overlays (Trash)"
            >
              <TrendingDown size={15} />
            </button>
            <button className="p-2 w-9 h-9 flex items-center justify-center rounded text-text-muted hover:text-on-surface hover:bg-surface-container-highest transition-colors" title="Settings">
              <Settings size={15} />
            </button>
          </div>
        </aside>

        {/* Central main dashboard layout */}
        <main className="flex-1 ml-12 mr-0 lg:mr-[280px] min-h-screen flex flex-col">
          {/* Hero space Earth banner */}
          <section className="relative w-full h-[460px] md:h-[500px] flex items-center overflow-hidden border-b border-border-subtle" id="hero-banner">
            <div className="absolute inset-0 z-0">
              <img
                className="w-full h-full object-cover opacity-55"
                src="https://lh3.googleusercontent.com/aida/AP1WRLvX19sLq4NYcJD2L720OhI8jtap50BWWGkKZnCk15lvO_vvpraWQV6n1Mke34tEGZ6tOIhOCKOjBWGnjjZVmJqrL36Ass_FDs4zMA9kPluPiZaZ6F9a8wSaBEKTjZI6ohFo2ckcYeSKQ2xv8-VBx8gZ5AO2NcKDdspwpff69kY7gOqJCi_FNJwIulxJlED0gXe6pUZ7c6Ed7DvxG_qKS-uB6aB3rFZoZwmG01YugRr27IzgGUTfvN9fzBw"
                alt="Earth in cosmic space with digital neon aurora grids"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-surface-deep via-transparent to-transparent"></div>
            </div>
            <div className="relative z-10 px-6 md:px-10 max-w-4xl space-y-6">
              <h1 className="text-3xl md:text-5xl font-black text-on-surface leading-tight tracking-tight">
                The best trades require research, <br />
                <span className="text-primary bg-primary/10 px-2 rounded">then commitment.</span>
              </h1>
              <p className="text-on-surface-variant text-sm md:text-base max-w-xl leading-relaxed">
                Join 50 million traders and investors who use the world’s best charts and analysis tools to stay ahead of the markets.
              </p>
              <div className="flex flex-wrap gap-4 pt-2">
                <button onClick={scrollToWorkspace} className="bg-primary-container text-white px-6 py-3 rounded font-bold text-xs md:text-sm hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-primary-container/20">
                  Get started for free
                </button>
                <button onClick={scrollToWorkspace} className="bg-surface-container-highest border border-border-subtle text-on-surface px-6 py-3 rounded font-bold text-xs md:text-sm hover:bg-surface-bright transition-all">
                  View live charts
                </button>
              </div>
            </div>
          </section>

          {/* Market Summary Sector */}
          <section className="py-10 px-6 bg-surface-deep border-b border-border-subtle" id="market-summary">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-base font-bold uppercase tracking-wider text-on-surface">Market Summary</h2>
              <div className="flex gap-2">
                <button className="p-1.5 border border-border-subtle rounded hover:bg-surface-container text-text-muted hover:text-on-surface transition-colors">
                  <ChevronLeft size={16} />
                </button>
                <button className="p-1.5 border border-border-subtle rounded hover:bg-surface-container text-text-muted hover:text-on-surface transition-colors">
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {assets.slice(0, 4).map((asset) => (
                <div
                  key={asset.symbol}
                  onClick={() => setSelectedAsset(asset)}
                  className={`border rounded-lg p-4 cursor-pointer transition-all flex flex-col justify-between h-32 select-none ${
                    selectedAsset.symbol === asset.symbol
                      ? "bg-surface-container-high border-primary/50 shadow-lg shadow-primary/5"
                      : "bg-surface-medium border-border-subtle hover:border-outline-variant"
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] text-text-muted font-bold block tracking-wider uppercase">{asset.category}</span>
                      <h3 className="font-bold text-sm text-on-surface mt-0.5">{asset.symbol}</h3>
                    </div>
                    <span
                      className={`font-data-mono text-xs px-1.5 py-0.5 rounded font-bold ${
                        asset.changePercent >= 0 ? "text-bullish-green bg-bullish-green/10" : "text-bearish-red bg-bearish-red/10"
                      }`}
                    >
                      {asset.changePercent >= 0 ? "+" : ""}
                      {asset.changePercent.toFixed(2)}%
                    </span>
                  </div>
                  <div className="flex items-end justify-between pt-2">
                    <span className="text-xl font-black font-data-mono tracking-tight">{asset.price}</span>
                    <div className="h-8 w-20">
                      <svg className="w-full h-full stroke-current fill-none" viewBox="0 0 100 40">
                        <path
                          d={asset.history
                            .map((p, i) => {
                              const min = Math.min(...asset.history);
                              const range = Math.max(...asset.history) - min || 1;
                              const x = (i / (asset.history.length - 1)) * 100;
                              const y = 35 - ((p - min) / range) * 30;
                              return `${i === 0 ? "M" : "L"} ${x} ${y}`;
                            })
                            .join(" ")}
                          stroke={asset.changePercent >= 0 ? "#089981" : "#f23645"}
                          strokeWidth={2}
                        />
                      </svg>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Core Interactive Workspace with Charts & AI side-panel */}
          <section className="py-10 px-6 space-y-6">
            <div className="space-y-1">
              <h2 className="text-base font-bold uppercase tracking-wider text-on-surface" id="workstation-title">Technical Workstation</h2>
              <p className="text-xs text-text-muted">Plot trendlines, apply dynamic overlays, and request AI analytical reports instantly.</p>
            </div>

            {/* Workstation Controls subheader bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-surface-container border border-border-subtle rounded-lg px-4 py-3">
              {/* Overlays / Indicator triggers */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-text-muted uppercase tracking-wider mr-2">Indicators:</span>
                <button
                  onClick={() => toggleIndicator("SMA")}
                  className={`px-3 py-1.5 rounded text-xs font-semibold border transition-all ${
                    indicators.includes("SMA")
                      ? "bg-bullish-green/10 border-bullish-green/30 text-bullish-green"
                      : "bg-surface-container border-border-subtle text-text-muted hover:text-on-surface"
                  }`}
                >
                  SMA (5)
                </button>
                <button
                  onClick={() => toggleIndicator("EMA")}
                  className={`px-3 py-1.5 rounded text-xs font-semibold border transition-all ${
                    indicators.includes("EMA")
                      ? "bg-primary/10 border-primary/30 text-primary"
                      : "bg-surface-container border-border-subtle text-text-muted hover:text-on-surface"
                  }`}
                >
                  EMA (8)
                </button>
                <button
                  onClick={() => toggleIndicator("RSI")}
                  className={`px-3 py-1.5 rounded text-xs font-semibold border transition-all ${
                    indicators.includes("RSI")
                      ? "bg-tertiary-container/25 border-tertiary/30 text-tertiary"
                      : "bg-surface-container border-border-subtle text-text-muted hover:text-on-surface"
                  }`}
                >
                  RSI Osc.
                </button>
              </div>

              {/* Asset Select Trigger */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-text-muted uppercase tracking-wider mr-2">Asset:</span>
                <select
                  value={selectedAsset.symbol}
                  onChange={(e) => {
                    const match = assets.find((a) => a.symbol === e.target.value);
                    if (match) setSelectedAsset(match);
                  }}
                  className="bg-surface-medium border border-border-subtle rounded text-xs px-3 py-1.5 text-on-surface focus:outline-none focus:ring-1 focus:ring-primary font-bold"
                >
                  {assets.map((asset) => (
                    <option key={asset.symbol} value={asset.symbol}>
                      {asset.symbol} ({asset.name})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Layout grid for Chart + AI column panel */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
              <div className="lg:col-span-3 flex flex-col h-full">
                <InteractiveChart
                  asset={selectedAsset}
                  activeTool={activeTool}
                  setActiveTool={setActiveTool}
                  drawings={drawings}
                  setDrawings={setDrawings}
                  indicators={indicators}
                />
              </div>
              <div className="lg:col-span-1 h-full">
                <AIWorkstationAssistant
                  asset={selectedAsset}
                  drawings={drawings}
                  indicators={indicators}
                />
              </div>
            </div>
          </section>

          {/* Social Trading Community Ideas */}
          <CommunityIdeasList onSelectTicker={(symbol) => {
            const match = assets.find((a) => a.symbol === symbol);
            if (match) setSelectedAsset(match);
            scrollToWorkspace();
          }} />

          {/* Features Bento overview sector */}
          <section className="py-16 px-6 bg-surface-container border-y border-border-subtle">
            <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-10">
              <div className="text-center space-y-4">
                <div className="w-14 h-14 bg-primary-container/15 text-primary rounded-2xl flex items-center justify-center mx-auto border border-primary/25">
                  <TrendingUp size={24} />
                </div>
                <h3 className="text-sm font-bold uppercase tracking-wider">Supercharts</h3>
                <p className="text-text-muted text-xs leading-relaxed max-w-sm mx-auto">
                  Industry-leading HTML5 charts with 100+ technical indicators, 50+ drawing tools, and advanced charting features for every strategy.
                </p>
              </div>
              <div className="text-center space-y-4">
                <div className="w-14 h-14 bg-tertiary-container/15 text-tertiary rounded-2xl flex items-center justify-center mx-auto border border-tertiary/25">
                  <Filter size={24} />
                </div>
                <h3 className="text-sm font-bold uppercase tracking-wider">Screeners</h3>
                <p className="text-text-muted text-xs leading-relaxed max-w-sm mx-auto">
                  Filter and sort through thousands of stocks, currencies, and crypto assets based on your specific fundamental or technical criteria.
                </p>
              </div>
              <div className="text-center space-y-4">
                <div className="w-14 h-14 bg-bullish-green/15 text-bullish-green rounded-2xl flex items-center justify-center mx-auto border border-bullish-green/25">
                  <Users size={24} />
                </div>
                <h3 className="text-sm font-bold uppercase tracking-wider">Community</h3>
                <p className="text-text-muted text-xs leading-relaxed max-w-sm mx-auto">
                  Follow thousands of professional traders, copy their strategies, and share your own ideas with the world's most active social network for finance.
                </p>
              </div>
            </div>
          </section>
        </main>

        {/* Watchlist & News SideBar Panel (Fixed on Right for desktops) */}
        <aside className="fixed right-0 top-12 h-[calc(100vh-48px)] w-[280px] hidden lg:flex flex-col bg-surface-container border-l border-border-subtle z-40 select-none">
          <div className="p-3 border-b border-border-subtle flex items-center justify-between bg-surface-medium">
            <h5 className="text-[11px] font-bold uppercase tracking-wider text-text-muted">Watchlist</h5>
            <div className="flex gap-1.5 text-text-muted">
              <button onClick={() => alert("Add custom ticker dialog opened.")} className="p-1 hover:bg-surface-container-high rounded transition-colors">
                <Plus size={14} />
              </button>
              <button className="p-1 hover:bg-surface-container-high rounded transition-colors">
                <MoreHorizontal size={14} />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-border-subtle/30 scrollbar-thin scrollbar-thumb-surface-container-highest">
            {assets.slice(4).map((asset) => (
              <div
                key={asset.symbol}
                onClick={() => setSelectedAsset(asset)}
                className={`flex items-center justify-between p-3.5 transition-all cursor-pointer select-none border-l-3 ${
                  selectedAsset.symbol === asset.symbol
                    ? "bg-surface-container-high border-primary font-bold"
                    : "border-transparent hover:bg-surface-container-high"
                }`}
              >
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-xs text-on-surface">{asset.symbol}</span>
                    <span className="text-[9px] text-text-muted uppercase tracking-wider hidden xl:inline">{asset.name.split(" ")[0]}</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-data-mono text-xs text-on-surface font-semibold">{asset.price}</div>
                  <div
                    className={`text-[10px] font-data-mono font-medium ${
                      asset.changePercent >= 0 ? "text-bullish-green" : "text-bearish-red"
                    }`}
                  >
                    {asset.changePercent >= 0 ? "+" : ""}
                    {asset.change.toFixed(2)} ({asset.changePercent >= 0 ? "+" : ""}
                    {asset.changePercent.toFixed(2)}%)
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Lower News Feed container */}
          <div className="p-3 border-t border-border-subtle bg-surface-medium">
            <div className="flex items-center justify-between mb-3.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-text-muted">Market News</span>
              <button onClick={() => alert("Full institutional news feed view.")} className="text-[10px] text-primary font-bold hover:underline">See all</button>
            </div>
            <div className="space-y-3.5">
              {initialNews.slice(0, 2).map((news) => (
                <div
                  key={news.id}
                  onClick={() => setShowNewsModal(news)}
                  className="cursor-pointer group space-y-1"
                >
                  <p className="text-[9px] text-text-muted font-semibold uppercase tracking-wider">
                    {news.source} &bull; {news.time}
                  </p>
                  <h6 className="text-[11px] font-bold line-clamp-2 leading-snug text-on-surface-variant group-hover:text-primary transition-colors">
                    {news.title}
                  </h6>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {/* Primary footer */}
      <footer className="w-full py-16 px-6 bg-surface-deep border-t border-border-subtle relative z-50">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-10 mb-12 max-w-7xl mx-auto">
          <div className="col-span-2 space-y-4">
            <h2 className="text-lg font-black tracking-tight text-on-surface">TradingPro</h2>
            <p className="text-text-muted text-xs leading-relaxed max-w-xs">
              The world’s most powerful charting and social trading platform for enthusiasts and professional traders alike.
            </p>
            <div className="flex gap-4">
              <a className="text-text-muted hover:text-primary transition-colors" href="#">
                <Share2 size={16} />
              </a>
              <a className="text-text-muted hover:text-primary transition-colors" href="#">
                <Globe size={16} />
              </a>
              <a className="text-text-muted hover:text-primary transition-colors" href="#">
                <Mail size={16} />
              </a>
            </div>
          </div>

          <div className="space-y-3.5">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-on-surface">Products</h4>
            <ul className="space-y-2 text-xs text-text-muted">
              <li><a className="hover:text-on-surface transition-colors" href="#">Supercharts</a></li>
              <li><a className="hover:text-on-surface transition-colors" href="#">Pine Script™</a></li>
              <li><a className="hover:text-on-surface transition-colors" href="#">Stock Screener</a></li>
              <li><a className="hover:text-on-surface transition-colors" href="#">Economic Calendar</a></li>
            </ul>
          </div>
          <div className="space-y-3.5">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-on-surface">Community</h4>
            <ul className="space-y-2 text-xs text-text-muted">
              <li><a className="hover:text-on-surface transition-colors" href="#">Ideas</a></li>
              <li><a className="hover:text-on-surface transition-colors" href="#">Scripts</a></li>
              <li><a className="hover:text-on-surface transition-colors" href="#">Streams</a></li>
              <li><a className="hover:text-on-surface transition-colors" href="#">House Rules</a></li>
            </ul>
          </div>
          <div className="space-y-3.5">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-on-surface">Markets</h4>
            <ul className="space-y-2 text-xs text-text-muted">
              <li><a className="hover:text-on-surface transition-colors" href="#">Stocks</a></li>
              <li><a className="hover:text-on-surface transition-colors" href="#">Crypto</a></li>
              <li><a className="hover:text-on-surface transition-colors" href="#">Forex</a></li>
              <li><a className="hover:text-on-surface transition-colors" href="#">Indices</a></li>
            </ul>
          </div>
          <div className="space-y-3.5">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-on-surface">About</h4>
            <ul className="space-y-2 text-xs text-text-muted">
              <li><a className="hover:text-on-surface transition-colors" href="#">About Us</a></li>
              <li><a className="hover:text-on-surface transition-colors" href="#">Features</a></li>
              <li><a className="hover:text-on-surface transition-colors" href="#">Privacy Policy</a></li>
              <li><a className="hover:text-on-surface transition-colors" href="#">Cookies Policy</a></li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-border-subtle flex flex-col md:flex-row justify-between items-center gap-4 max-w-7xl mx-auto text-xs text-text-muted">
          <p>© {new Date().getFullYear()} TradingPro, Inc. All rights reserved. Market data provided by ICE.</p>
          <div className="flex items-center gap-6">
            <a className="hover:text-on-surface transition-colors" href="#">Terms of Service</a>
            <a className="hover:text-on-surface transition-colors" href="#">Privacy Policy</a>
            <a className="hover:text-on-surface transition-colors underline" href="#">Desktop App</a>
          </div>
        </div>
      </footer>

      {/* News Detail Modal */}
      {showNewsModal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-surface-container border border-border-subtle rounded-lg max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-start border-b border-border-subtle pb-3">
              <div>
                <span className="text-[10px] font-bold text-primary uppercase tracking-wider">{showNewsModal.source}</span>
                <span className="text-[10px] text-text-muted font-bold ml-2">{showNewsModal.time}</span>
              </div>
              <button onClick={() => setShowNewsModal(null)} className="p-1 hover:bg-surface-container-high rounded text-text-muted hover:text-on-surface">
                <X size={15} />
              </button>
            </div>
            <h3 className="text-sm font-bold text-on-surface leading-snug">{showNewsModal.title}</h3>
            <p className="text-xs text-on-surface-variant leading-relaxed font-sans">{showNewsModal.summary}</p>
            <div className="flex justify-end pt-2 text-xs">
              <button onClick={() => setShowNewsModal(null)} className="px-4 py-2 bg-surface-container-high hover:bg-surface-container-highest border border-border-subtle rounded text-on-surface font-semibold">
                Close Report
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
