import { NextRequest, NextResponse } from "next/server";
import { incrementSiteStat, readSiteStats } from "@/lib/siteStats";

export const dynamic = "force-dynamic";

const ALLOWED_EVENTS = new Set(["visit", "hype", "turbo"]);

export async function GET() {
  const stats = await readSiteStats();
  return NextResponse.json({
    online: stats.online,
    hype: stats.hype,
    turbo: stats.turbo,
    gamesTotal: stats.gamesTotal,
    mpMatchesStarted: stats.mpMatchesStarted,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { event?: string };
    const event = String(body.event || "");
    if (!ALLOWED_EVENTS.has(event)) {
      return NextResponse.json({ error: "Evento inválido" }, { status: 400 });
    }

    const field = event === "visit" ? "visits" : event;
    const rawVal = await incrementSiteStat(field, 1);

    if (event === "hype") {
      return NextResponse.json({
        ok: true,
        hype: rawVal !== null ? 148 + rawVal : null,
      });
    }

    return NextResponse.json({ ok: true, value: rawVal });
  } catch {
    return NextResponse.json({ error: "Error registrando estadística" }, { status: 500 });
  }
}
