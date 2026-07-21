export interface Asset {
  symbol: string;
  name: string;
  category: "INDEX" | "CRYPTO" | "FOREX" | "STOCK";
  price: number;
  change: number;
  changePercent: number;
  history: number[]; // Sparkline or candlestick data
}

export interface DrawingLine {
  id: string;
  type: "trendline" | "fibonacci" | "box" | "annotation" | "arrow" | "prediction";
  points: { x: number; y: number }[];
  text?: string;
  targetPrice?: number;
  riskReward?: string;
}

export interface NewsItem {
  id: string;
  source: string;
  time: string;
  title: string;
  summary: string;
  url?: string;
}

export interface CommunityIdea {
  id: string;
  title: string;
  author: string;
  authorInitials: string;
  authorColor: string; // Tailwind bg class
  ticker: string;
  views: string;
  comments: number;
  imageUrl: string;
  analysisText?: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
  timestamp: Date;
}
