import { NextResponse } from "next/server";

const FINNHUB_BASE = "https://finnhub.io/api/v1";

function getKey() {
  const key = process.env.FINNHUB_API_KEY;
  if (!key) throw new Error("FINNHUB_API_KEY is not set");
  return key;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") ?? "general";

  try {
    const key = getKey();

    if (type === "indian-market") {
      const indexSymbols = [
        { symbol: "^NSEI", name: "Nifty 50" },
        { symbol: "^BSESN", name: "Sensex" },
        { symbol: "^NSEBANK", name: "Bank Nifty" },
        { symbol: "^CNXIT", name: "Nifty IT" },
      ];
      const stockSymbols = [
        "RELIANCE.NS","TCS.NS","HDFCBANK.NS","INFY.NS","ICICIBANK.NS",
        "HINDUNILVR.NS","ITC.NS","SBIN.NS","BHARTIARTL.NS","KOTAKBANK.NS",
        "LT.NS","AXISBANK.NS","ASIANPAINT.NS","MARUTI.NS","TITAN.NS",
      ];

      async function fetchChart(symbol: string) {
        const encoded = encodeURIComponent(symbol);
        const res = await fetch(
          `https://query2.finance.yahoo.com/v8/finance/chart/${encoded}?interval=1d&range=1d`,
          { headers: { "User-Agent": "Mozilla/5.0" }, next: { revalidate: 60 } }
        );
        const data = await res.json();
        const meta = data?.chart?.result?.[0]?.meta;
        if (!meta) return null;
        const prev = meta.chartPreviousClose ?? meta.previousClose ?? 0;
        const price = meta.regularMarketPrice ?? 0;
        const change = price - prev;
        const changePct = prev ? (change / prev) * 100 : 0;
        return {
          symbol,
          shortName: meta.shortName ?? meta.symbol ?? symbol,
          regularMarketPrice: price,
          regularMarketChange: change,
          regularMarketChangePercent: changePct,
        };
      }

      const [indicesResults, stockResults] = await Promise.all([
        Promise.all(indexSymbols.map((s) => fetchChart(s.symbol).then((r) => r ? { ...r, shortName: s.name } : null))),
        Promise.all(stockSymbols.map((s) => fetchChart(s))),
      ]);

      return NextResponse.json({
        indices: indicesResults.filter(Boolean),
        movers: stockResults.filter(Boolean),
      });
    }

    if (type === "market-status") {
      const exchanges = ["US", "IN"];
      const results = await Promise.all(
        exchanges.map((ex) =>
          fetch(`${FINNHUB_BASE}/stock/market-status?exchange=${ex}&token=${key}`, {
            next: { revalidate: 60 },
          }).then((r) => r.json())
        )
      );
      return NextResponse.json({ US: results[0], IN: results[1] });
    }

    // general | forex | crypto | merger
    const category = ["general", "forex", "crypto", "merger"].includes(type)
      ? type
      : "general";
    const res = await fetch(
      `${FINNHUB_BASE}/news?category=${category}&minId=0&token=${key}`,
      { next: { revalidate: 300 } }
    );
    const data = await res.json();
    // return max 30 articles
    return NextResponse.json(Array.isArray(data) ? data.slice(0, 30) : data);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
