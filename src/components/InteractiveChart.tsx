import React, { useState, useEffect, useRef } from "react";
import { Asset, DrawingLine } from "../types";
import { LucideIcon, Trash2, TrendingUp, Info, HelpCircle } from "lucide-react";

interface InteractiveChartProps {
  asset: Asset;
  activeTool: string;
  setActiveTool: (tool: string) => void;
  drawings: DrawingLine[];
  setDrawings: React.Dispatch<React.SetStateAction<DrawingLine[]>>;
  indicators: string[];
}

export default function InteractiveChart({
  asset,
  activeTool,
  setActiveTool,
  drawings,
  setDrawings,
  indicators,
}: InteractiveChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 400 });
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentLine, setCurrentLine] = useState<DrawingLine | null>(null);
  const [annotationText, setAnnotationText] = useState("");
  const [showAnnotationModal, setShowAnnotationModal] = useState(false);
  const [tempPoint, setTempPoint] = useState<{ x: number; y: number } | null>(null);

  // Indicators toggle calculation
  const showSMA = indicators.includes("SMA");
  const showEMA = indicators.includes("EMA");
  const showRSI = indicators.includes("RSI");

  // Track resizing of chart using ResizeObserver as instructed in guidelines
  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      if (!entries || entries.length === 0) return;
      const { width, height } = entries[0].contentRect;
      setDimensions({
        width: Math.max(width, 300),
        height: Math.max(height, 250),
      });
    });

    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  const priceHistory = asset.history;
  const maxPrice = Math.max(...priceHistory) * 1.02;
  const minPrice = Math.min(...priceHistory) * 0.98;
  const priceRange = maxPrice - minPrice;

  // Coordinate mapper from financial price space to pixel SVG coordinate space
  const getCoords = (index: number, price: number) => {
    const paddingX = 40;
    const paddingY = 30;
    
    // Main chart viewport height (reserve bottom height for RSI if active)
    const mainHeight = showRSI ? dimensions.height * 0.7 : dimensions.height - paddingY * 2;
    
    const x = paddingX + (index / (priceHistory.length - 1)) * (dimensions.width - paddingX * 2 - 60);
    const y = paddingY + (1 - (price - minPrice) / priceRange) * mainHeight;
    return { x, y };
  };

  // Convert SVG pixel coordinates back to asset price (for custom target predictions)
  const getPriceFromY = (y: number) => {
    const paddingY = 30;
    const mainHeight = showRSI ? dimensions.height * 0.7 : dimensions.height - paddingY * 2;
    const ratio = 1 - (y - paddingY) / mainHeight;
    return minPrice + ratio * priceRange;
  };

  // Click / Drag Drawing Handlers
  const handleMouseDown = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!activeTool || activeTool === "cursor") return;

    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (activeTool === "annotation") {
      setTempPoint({ x, y });
      setShowAnnotationModal(true);
      return;
    }

    setIsDrawing(true);
    const newLine: DrawingLine = {
      id: `drawing-${Date.now()}`,
      type: activeTool as any,
      points: [{ x, y }],
    };

    if (activeTool === "prediction") {
      const currentPriceVal = getPriceFromY(y);
      newLine.targetPrice = currentPriceVal * 1.05;
      newLine.riskReward = "2.5:1";
    }

    setCurrentLine(newLine);
  };

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!isDrawing || !currentLine) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Drawing updates based on drag
    if (currentLine.type === "trendline" || currentLine.type === "arrow" || currentLine.type === "prediction") {
      // 2-point objects (start, end)
      setCurrentLine({
        ...currentLine,
        points: [currentLine.points[0], { x, y }],
      });
    } else if (currentLine.type === "box") {
      // Create a box via two points (top-left, bottom-right)
      setCurrentLine({
        ...currentLine,
        points: [currentLine.points[0], { x, y }],
      });
    }
  };

  const handleMouseUp = () => {
    if (!isDrawing || !currentLine) return;
    setIsDrawing(false);
    setDrawings((prev) => [...prev, currentLine]);
    setCurrentLine(null);
    // Revert tool back to cursor or keep active for consecutive drawings
  };

  const handleSaveAnnotation = () => {
    if (tempPoint && annotationText.trim()) {
      const newLine: DrawingLine = {
        id: `drawing-${Date.now()}`,
        type: "annotation",
        points: [tempPoint],
        text: annotationText,
      };
      setDrawings((prev) => [...prev, newLine]);
    }
    setShowAnnotationModal(false);
    setAnnotationText("");
    setTempPoint(null);
  };

  const clearAllDrawings = () => {
    setDrawings([]);
    setActiveTool("cursor");
  };

  // Indicators Path generators
  const getSMAPath = () => {
    const period = 5;
    let path = "";
    for (let i = period - 1; i < priceHistory.length; i++) {
      const windowPoints = priceHistory.slice(i - period + 1, i + 1);
      const avg = windowPoints.reduce((a, b) => a + b, 0) / period;
      const { x, y } = getCoords(i, avg);
      if (i === period - 1) {
        path += `M ${x} ${y}`;
      } else {
        path += ` L ${x} ${y}`;
      }
    }
    return path;
  };

  const getEMAPath = () => {
    const period = 8;
    let path = "";
    let ema = priceHistory[0];
    const k = 2 / (period + 1);
    
    for (let i = 0; i < priceHistory.length; i++) {
      ema = priceHistory[i] * k + ema * (1 - k);
      if (i >= period - 1) {
        const { x, y } = getCoords(i, ema);
        if (i === period - 1) {
          path += `M ${x} ${y}`;
        } else {
          path += ` L ${x} ${y}`;
        }
      }
    }
    return path;
  };

  return (
    <div className="flex-1 flex flex-col min-h-[420px] bg-surface-deep border border-border-subtle rounded-lg overflow-hidden" id="chart-workstation">
      {/* Top utility sub-header within the workstation */}
      <div className="flex items-center justify-between border-b border-border-subtle px-4 py-2 bg-surface-medium">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="font-bold text-on-surface text-headline-md">{asset.symbol}</span>
            <span className="text-xs text-text-muted hidden sm:inline">{asset.name}</span>
          </div>
          <span
            className={`font-data-mono text-xs px-2 py-0.5 rounded ${
              asset.changePercent >= 0 ? "text-bullish-green bg-bullish-green/10" : "text-bearish-red bg-bearish-red/10"
            }`}
          >
            {asset.changePercent >= 0 ? "+" : ""}
            {asset.changePercent.toFixed(2)}%
          </span>
        </div>
        <div className="flex items-center gap-2">
          {drawings.length > 0 && (
            <button
              onClick={clearAllDrawings}
              className="flex items-center gap-1.5 px-2.5 py-1 text-xs text-bearish-red hover:bg-bearish-red/10 border border-bearish-red/20 rounded transition-colors"
              title="Clear all overlays"
            >
              <Trash2 size={13} />
              <span>Clear Drawings ({drawings.length})</span>
            </button>
          )}
          <div className="text-xs text-text-muted flex items-center gap-1">
            <Info size={12} />
            <span className="hidden md:inline">Select a side tool to start charting</span>
          </div>
        </div>
      </div>

      {/* Main Chart SVG workspace */}
      <div ref={containerRef} className="flex-1 relative bg-surface-deep cursor-crosshair">
        <svg
          width="100%"
          height={dimensions.height}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          className="select-none overflow-visible"
        >
          {/* Definitions for grids, gradients, markers */}
          <defs>
            <linearGradient id="chartGlow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2962ff" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#2962ff" stopOpacity="0.0" />
            </linearGradient>
            <marker
              id="arrow-head"
              viewBox="0 0 10 10"
              refX="5"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#b6c4ff" />
            </marker>
          </defs>

          {/* Grid lines and horizontal coordinates */}
          {Array.from({ length: 5 }).map((_, i) => {
            const price = maxPrice - (i / 4) * priceRange;
            const { y } = getCoords(0, price);
            return (
              <g key={`grid-y-${i}`}>
                <line
                  x1={40}
                  y1={y}
                  x2={dimensions.width - 60}
                  y2={y}
                  stroke="#2a2e39"
                  strokeDasharray="2,4"
                  strokeWidth={1}
                />
                <text
                  x={dimensions.width - 50}
                  y={y + 4}
                  fill="#787b86"
                  className="font-data-mono text-[10px]"
                >
                  {price.toFixed(asset.category === "FOREX" ? 4 : 2)}
                </text>
              </g>
            );
          })}

          {/* Vertical Grid dividers */}
          {Array.from({ length: 6 }).map((_, i) => {
            const index = Math.floor((i / 5) * (priceHistory.length - 1));
            const { x } = getCoords(index, priceHistory[index]);
            return (
              <g key={`grid-x-${i}`}>
                <line
                  x1={x}
                  y1={30}
                  x2={x}
                  y2={showRSI ? dimensions.height * 0.7 : dimensions.height - 30}
                  stroke="#2a2e39"
                  strokeDasharray="2,4"
                  strokeWidth={1}
                />
                <text
                  x={x}
                  y={showRSI ? dimensions.height * 0.7 + 15 : dimensions.height - 12}
                  textAnchor="middle"
                  fill="#787b86"
                  className="text-[10px]"
                >
                  {`Period ${index}`}
                </text>
              </g>
            );
          })}

          {/* S&P 500 Style Line / Candlestick Path */}
          {(() => {
            // Generate primary filled path
            let linePath = "";
            let areaPath = "";
            priceHistory.forEach((price, idx) => {
              const { x, y } = getCoords(idx, price);
              if (idx === 0) {
                linePath += `M ${x} ${y}`;
                areaPath += `M ${x} ${dimensions.height - 30} L ${x} ${y}`;
              } else {
                linePath += ` L ${x} ${y}`;
                areaPath += ` L ${x} ${y}`;
              }
              if (idx === priceHistory.length - 1) {
                areaPath += ` L ${x} ${dimensions.height - 30} Z`;
              }
            });

            return (
              <g>
                <path d={areaPath} fill="url(#chartGlow)" />
                <path
                  d={linePath}
                  fill="none"
                  stroke="#2962ff"
                  strokeWidth={2.5}
                  strokeLinecap="round"
                />
              </g>
            );
          })()}

          {/* Real-time fluctuating ticker dot */}
          {(() => {
            const lastIndex = priceHistory.length - 1;
            const lastPrice = priceHistory[lastIndex];
            const { x, y } = getCoords(lastIndex, lastPrice);
            return (
              <g className="animate-pulse">
                <circle cx={x} cy={y} r={7} fill="#2962ff" opacity={0.4} />
                <circle cx={x} cy={y} r={3.5} fill="#ffffff" />
                <line
                  x1={40}
                  y1={y}
                  x2={dimensions.width - 60}
                  y2={y}
                  stroke="#2962ff"
                  strokeWidth={1.2}
                  strokeDasharray="4,4"
                />
              </g>
            );
          })()}

          {/* SMA Technical indicator overlay */}
          {showSMA && (
            <path
              d={getSMAPath()}
              fill="none"
              stroke="#089981"
              strokeWidth={1.8}
              strokeDasharray="3,3"
              title="Simple Moving Average"
            />
          )}

          {/* EMA Technical indicator overlay */}
          {showEMA && (
            <path
              d={getEMAPath()}
              fill="none"
              stroke="#ffb59a"
              strokeWidth={1.8}
              title="Exponential Moving Average"
            />
          )}

          {/* Render Active/Persisted Drawings */}
          {drawings.map((drawing) => {
            if (drawing.points.length < 1) return null;
            const start = drawing.points[0];
            const end = drawing.points[1] || start;

            if (drawing.type === "trendline") {
              return (
                <line
                  key={drawing.id}
                  x1={start.x}
                  y1={start.y}
                  x2={end.x}
                  y2={end.y}
                  stroke="#b6c4ff"
                  strokeWidth={2}
                />
              );
            }

            if (drawing.type === "arrow") {
              return (
                <line
                  key={drawing.id}
                  x1={start.x}
                  y1={start.y}
                  x2={end.x}
                  y2={end.y}
                  stroke="#b6c4ff"
                  strokeWidth={2}
                  markerEnd="url(#arrow-head)"
                />
              );
            }

            if (drawing.type === "box") {
              const width = Math.abs(end.x - start.x);
              const height = Math.abs(end.y - start.y);
              const rx = Math.min(start.x, end.x);
              const ry = Math.min(start.y, end.y);
              return (
                <rect
                  key={drawing.id}
                  x={rx}
                  y={ry}
                  width={width}
                  height={height}
                  fill="rgba(182, 196, 255, 0.05)"
                  stroke="#b6c4ff"
                  strokeWidth={1.5}
                />
              );
            }

            if (drawing.type === "annotation") {
              return (
                <g key={drawing.id}>
                  <circle cx={start.x} cy={start.y} r={4} fill="#ffb59a" />
                  <text
                    x={start.x + 8}
                    y={start.y + 4}
                    fill="#dfe2f2"
                    className="text-xs bg-surface-deep font-semibold"
                  >
                    {drawing.text}
                  </text>
                </g>
              );
            }

            if (drawing.type === "prediction") {
              const width = Math.abs(end.x - start.x);
              const h = end.y - start.y;
              const isBull = h < 0; // dragging upward is Bull target
              return (
                <g key={drawing.id}>
                  {/* Target green box */}
                  <rect
                    x={Math.min(start.x, end.x)}
                    y={isBull ? end.y : start.y}
                    width={width || 60}
                    height={Math.abs(h) || 40}
                    fill={isBull ? "rgba(8, 153, 129, 0.15)" : "rgba(242, 54, 69, 0.15)"}
                    stroke={isBull ? "#089981" : "#f23645"}
                    strokeWidth={1}
                  />
                  {/* Details label */}
                  <text
                    x={Math.min(start.x, end.x) + 4}
                    y={(isBull ? end.y : start.y) + 14}
                    fill={isBull ? "#089981" : "#f23645"}
                    className="text-[10px] font-bold"
                  >
                    {isBull ? "BULL TARGET" : "BEAR TARGET"}
                  </text>
                </g>
              );
            }

            return null;
          })}

          {/* Render CURRENT ACTIVE (IN-PROGRESS) DRAWING */}
          {currentLine && (() => {
            const start = currentLine.points[0];
            const end = currentLine.points[1] || start;

            if (currentLine.type === "trendline") {
              return (
                <line
                  x1={start.x}
                  y1={start.y}
                  x2={end.x}
                  y2={end.y}
                  stroke="#2962ff"
                  strokeWidth={2}
                  strokeDasharray="4,4"
                />
              );
            }

            if (currentLine.type === "arrow") {
              return (
                <line
                  x1={start.x}
                  y1={start.y}
                  x2={end.x}
                  y2={end.y}
                  stroke="#2962ff"
                  strokeWidth={2}
                  markerEnd="url(#arrow-head)"
                />
              );
            }

            if (currentLine.type === "box") {
              const width = Math.abs(end.x - start.x);
              const height = Math.abs(end.y - start.y);
              const rx = Math.min(start.x, end.x);
              const ry = Math.min(start.y, end.y);
              return (
                <rect
                  x={rx}
                  y={ry}
                  width={width}
                  height={height}
                  fill="rgba(41, 98, 255, 0.05)"
                  stroke="#2962ff"
                  strokeWidth={1.5}
                  strokeDasharray="2,2"
                />
              );
            }

            if (currentLine.type === "prediction") {
              const width = Math.abs(end.x - start.x);
              const h = end.y - start.y;
              return (
                <rect
                  x={Math.min(start.x, end.x)}
                  y={h < 0 ? end.y : start.y}
                  width={width || 60}
                  height={Math.abs(h) || 40}
                  fill="rgba(41, 98, 255, 0.15)"
                  stroke="#2962ff"
                  strokeWidth={1.5}
                />
              );
            }

            return null;
          })()}

          {/* RSI Panel (rendered inside main container if active) */}
          {showRSI && (
            <g transform={`translate(0, ${dimensions.height * 0.75})`}>
              {/* RSI Boundaries */}
              <rect
                x={40}
                y={0}
                width={dimensions.width - 100}
                height={dimensions.height * 0.18}
                fill="rgba(255,255,255,0.01)"
                stroke="#2a2e39"
              />
              <line
                x1={40}
                y1={dimensions.height * 0.054}
                x2={dimensions.width - 60}
                y2={dimensions.height * 0.054}
                stroke="#93000a"
                strokeWidth={1}
                strokeOpacity={0.5}
              />
              <line
                x1={40}
                y1={dimensions.height * 0.126}
                x2={dimensions.width - 60}
                y2={dimensions.height * 0.126}
                stroke="#089981"
                strokeWidth={1}
                strokeOpacity={0.5}
              />
              {/* RSI label text */}
              <text x={45} y={15} fill="#ffb59a" className="text-[10px] font-bold">
                RSI (14)
              </text>
              {/* Simulated RSI Oscillator Wave */}
              {(() => {
                let rsiPath = "";
                const rsiPoints = priceHistory.map((val, idx) => {
                  const mod = Math.sin(idx * 0.5) * 20 + 50; // simple oscillator wave
                  return mod;
                });

                rsiPoints.forEach((val, idx) => {
                  const x = 40 + (idx / (priceHistory.length - 1)) * (dimensions.width - 100);
                  const y = dimensions.height * 0.18 - (val / 100) * (dimensions.height * 0.18);
                  if (idx === 0) {
                    rsiPath += `M ${x} ${y}`;
                  } else {
                    rsiPath += ` L ${x} ${y}`;
                  }
                });

                return (
                  <path
                    d={rsiPath}
                    fill="none"
                    stroke="#ffb59a"
                    strokeWidth={1.5}
                  />
                );
              })()}
            </g>
          )}
        </svg>

        {/* Floating Indicator legend boxes */}
        <div className="absolute top-4 left-4 bg-surface-container/90 backdrop-blur border border-border-subtle p-2.5 rounded shadow-lg space-y-1 select-none pointer-events-none">
          <div className="flex items-center gap-2 text-xs font-bold text-on-surface">
            <span className="w-2.5 h-2.5 bg-blue-500 rounded-full"></span>
            <span>Price (Last: {asset.price.toFixed(asset.category === "FOREX" ? 4 : 2)})</span>
          </div>
          {showSMA && (
            <div className="flex items-center gap-2 text-[11px] text-bullish-green font-semibold">
              <span className="w-2.5 h-1 border-t-2 border-dashed border-bullish-green"></span>
              <span>SMA (5)</span>
            </div>
          )}
          {showEMA && (
            <div className="flex items-center gap-2 text-[11px] text-tertiary font-semibold">
              <span className="w-2.5 h-1 border-t-2 border-tertiary"></span>
              <span>EMA (8)</span>
            </div>
          )}
        </div>
      </div>

      {/* Floating Annotation Prompt Modal */}
      {showAnnotationModal && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-surface-container border border-border-subtle rounded-lg p-5 max-w-sm w-full shadow-2xl">
            <h4 className="text-sm font-bold mb-2 flex items-center gap-2 text-on-surface">
              <Info className="text-primary" size={16} /> Add Annotation Label
            </h4>
            <p className="text-xs text-text-muted mb-4">
              Write text labels to overlay onto your custom chart drawings.
            </p>
            <input
              type="text"
              value={annotationText}
              onChange={(e) => setAnnotationText(e.target.value)}
              placeholder="e.g. Double Bottom, Breakout Zone"
              className="w-full bg-surface-container-high border border-border-subtle rounded px-3 py-2 text-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary mb-4"
              autoFocus
              onKeyDown={(e) => e.key === "Enter" && handleSaveAnnotation()}
            />
            <div className="flex justify-end gap-2 text-xs">
              <button
                onClick={() => {
                  setShowAnnotationModal(false);
                  setTempPoint(null);
                  setActiveTool("cursor");
                }}
                className="px-3.5 py-1.5 text-text-muted hover:bg-surface-container-highest rounded transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveAnnotation}
                disabled={!annotationText.trim()}
                className="px-4 py-1.5 bg-primary-container text-white rounded font-bold hover:opacity-90 disabled:opacity-45 transition-all"
              >
                Place Label
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
