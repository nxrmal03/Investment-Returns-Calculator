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

    if (type === "calendar") {
      const today = new Date();
      const from = today.toISOString().split("T")[0];
      const to = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split("T")[0];
      const res = await fetch(
        `${FINNHUB_BASE}/calendar/economic?from=${from}&to=${to}&token=${key}`,
        { next: { revalidate: 1800 } }
      );
      const data = await res.json();
      return NextResponse.json(data);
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
