import { Asset, CommunityIdea, NewsItem } from "./types";

// Generates simulated historical candles/points for charts
function generateHistoricalData(startPrice: number, points: number, volatility: number = 0.015): number[] {
  const data: number[] = [startPrice];
  for (let i = 1; i < points; i++) {
    const prev = data[i - 1];
    const change = prev * volatility * (Math.random() - 0.49); // slight upward bias
    data.push(Number((prev + change).toFixed(2)));
  }
  return data;
}

export const initialAssets: Asset[] = [
  {
    symbol: "S&P 500",
    name: "S&P 500 Index",
    category: "INDEX",
    price: 5204.34,
    change: 42.15,
    changePercent: 0.82,
    history: generateHistoricalData(5120, 40, 0.005),
  },
  {
    symbol: "Nasdaq 100",
    name: "Nasdaq 100 Index",
    category: "INDEX",
    price: 18339.44,
    change: 208.55,
    changePercent: 1.15,
    history: generateHistoricalData(18100, 40, 0.007),
  },
  {
    symbol: "BTCUSD",
    name: "Bitcoin / U.S. Dollar",
    category: "CRYPTO",
    price: 67104.20,
    change: -1656.30,
    changePercent: -2.41,
    history: generateHistoricalData(68800, 40, 0.018),
  },
  {
    symbol: "EURUSD",
    name: "Euro / U.S. Dollar",
    category: "FOREX",
    price: 1.0824,
    change: 0.0000,
    changePercent: 0.00,
    history: generateHistoricalData(1.0824, 40, 0.001),
  },
  {
    symbol: "AAPL",
    name: "Apple Inc.",
    category: "STOCK",
    price: 172.62,
    change: 1.24,
    changePercent: 0.72,
    history: generateHistoricalData(171, 40, 0.009),
  },
  {
    symbol: "TSLA",
    name: "Tesla, Inc.",
    category: "STOCK",
    price: 171.05,
    change: -3.48,
    changePercent: -1.99,
    history: generateHistoricalData(175, 40, 0.015),
  },
  {
    symbol: "NVDA",
    name: "NVIDIA Corp.",
    category: "STOCK",
    price: 903.63,
    change: 21.40,
    changePercent: 2.43,
    history: generateHistoricalData(880, 40, 0.022),
  },
  {
    symbol: "MSFT",
    name: "Microsoft Corp.",
    category: "STOCK",
    price: 421.44,
    change: 3.15,
    changePercent: 0.75,
    history: generateHistoricalData(418, 40, 0.008),
  },
  {
    symbol: "ETHUSD",
    name: "Ethereum / U.S. Dollar",
    category: "CRYPTO",
    price: 3402.12,
    change: -88.24,
    changePercent: -2.50,
    history: generateHistoricalData(3500, 40, 0.019),
  },
  {
    symbol: "XAUUSD",
    name: "Gold / U.S. Dollar",
    category: "FOREX",
    price: 2182.50,
    change: 15.30,
    changePercent: 0.71,
    history: generateHistoricalData(2160, 40, 0.004),
  }
];

export const initialNews: NewsItem[] = [
  {
    id: "news-1",
    source: "Reuters",
    time: "2m ago",
    title: "Fed signals continued rate pause amidst core inflation steadying.",
    summary: "Federal Reserve officials indicated that interest rates are likely to remain elevated for longer as inflation metrics align with projections but remain above the central bank's target parameters.",
  },
  {
    id: "news-2",
    source: "Bloomberg",
    time: "15m ago",
    title: "NVIDIA breaks another record as AI demand continues to skyrocket.",
    summary: "NVIDIA shares breached new structural milestones on heavy volume, fueled by aggressive datacenter allocations and next-generation architectural projections from major hyperscalers.",
  },
  {
    id: "news-3",
    source: "MarketWatch",
    time: "1h ago",
    title: "Gold eyes record territory as global macro hedging accelerates.",
    summary: "Spot gold surged toward psychological boundaries as sovereign central bank reserves and defensive macro desk flows continue to capture defensive positioning across global currency regimes.",
  },
  {
    id: "news-4",
    source: "Financial Times",
    time: "2h ago",
    title: "Euro stabilizes after European Central Bank holds rates steady.",
    summary: "The EUR/USD exchange rate consolidates in a narrow 30-pip range following ECB President Lagarde's press briefing reiterating data-dependent monetary tightening cycles.",
  }
];

export const initialIdeas: CommunityIdea[] = [
  {
    id: "idea-1",
    title: "Bitcoin: The Final Breakout Before All-Time High?",
    author: "Alpha_Level",
    authorInitials: "AL",
    authorColor: "bg-blue-600",
    ticker: "BTCUSD",
    views: "12.4k",
    comments: 42,
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuAbYPEzZgqxTIJg0jsVKhv4qXS-E86AcDeu1pD-9Nhxbo3v2bI1D6rw1lfWHlH4GkncebFT8p4kaVV5kzN6Inlng_v9jNGisWRwHyoj7FJCi4k03Qfp-6-EIOkal6iBJC-t250i_gPMkSlqjr8luSbzCujw4vqS8zLd5UY2pmW6QaxxfJcX8eEwx8dO7LldiK1uavm95LERWYGR73al1IptVGk4o8T_oramOoTjPodTiwDReWL_thSf",
    analysisText: `**SOCIOLOGICAL ACCUMULATION PATTERN DETECTED**

We are witnessing massive technical consolidation inside a weekly ascending triangle. The 50-day SMA is acting as a major dynamic launchpad. 
Immediate target is **$73,500** with strong support levels anchored around **$64,000**.
Volume profile indicators show intense institutional purchasing on pullbacks. Strict stop-loss management recommended.`,
  },
  {
    id: "idea-2",
    title: "S&P 500 Weekly Outlook: Macro Support Zones and Volume Nodes",
    author: "ChartMaster_Pro",
    authorInitials: "CM",
    authorColor: "bg-emerald-600",
    ticker: "S&P 500",
    views: "8.1k",
    comments: 18,
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuCl4b6flIVJjOMfHKKicsl5gMgE2uca6JWj4RR3iS2G8RFKKHBHoRdUUJdV2tbXS91D9n-FEulKOOOCY6r8vLFX1dfVAhzB9wfjmi91trexTFSQp2PKp6osJ4hcELWAbujfjDBy2jAysTcxqpNm7P2aHF9D0M7XnDCZgNLBzmkCJ1So5uZT7Oj6YIjJNHuXUh48oUqylMTdXMENWJkSND1ZHGzllnr4u4v2t8ONY7ZDZPaFbeIbTIUW",
    analysisText: `**LIQUIDITY POOLS AND VOLUME PROFILE SCAN**

The index is trading in a structural channel. We have identified a significant High Volume Node (HVN) around **5,180** representing the immediate consolidation baseline.
If bulls defend this region, the ascending channel maintains its structural path toward the **5,300** target extension. 
Breaking below **5,150** invalidates this thesis, opening up a swift re-test of the 200-day moving average.`,
  },
  {
    id: "idea-3",
    title: "Gold Bull Run: Identifying the Next Leg Up via Daily RSI Divergence",
    author: "TrendRadar",
    authorInitials: "TR",
    authorColor: "bg-gray-600",
    ticker: "XAUUSD",
    views: "15.7k",
    comments: 104,
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuDN24Mm3p95UWyD5pWILfz6qTJPbYtG7uayuYTWgT3Lh4AjauFJ_KE5OpMF_hrKbTkNyY2LdUJsHZpkRRMb68LWSarRyyZwAxfn0YrCOsts4eScHQd6QtemY6Yid_cvohuvs15O5mGT64H5uowMTtLkFY4ESVPMzivSloE_SyPqEyKtUPpFF8ZyX5nvzGrAVu7A8wccFIvIUpu4KruvX89CkTad_y6a0amwg62r4f3uEWI3Ttiu-LAJ",
    analysisText: `**PRECIOUS METALS MACRO REVERSAL THESIS**

Spot Gold displays a highly bullish Hidden Divergence on the Daily RSI indicator, maintaining higher lows while price action sets higher highs.
This structure signals immediate extension continuation. Target **$2,240** in the near term.
Accumulate near structural support zones at **$2,160**. Highly recommended to track macro interest rate updates for sentiment changes.`,
  }
];
