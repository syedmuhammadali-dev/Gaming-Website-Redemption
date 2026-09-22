import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/server/db";
import { analyticsEvents } from "@/lib/analytics";

const eventSchema = z.object({ event: z.enum(analyticsEvents), path: z.string().max(200), metadata: z.record(z.string(), z.string()).optional() });
export async function POST(request: Request) { const parsed = eventSchema.safeParse(await request.json().catch(() => null)); if (!parsed.success) return NextResponse.json({ ok: false }, { status: 400 }); if (process.env.DATABASE_URL) await db.analyticsEvent.create({ data: { event: parsed.data.event, path: parsed.data.path, metadata: parsed.data.metadata ?? undefined } }); return NextResponse.json({ ok: true }, { status: 202 }); }
