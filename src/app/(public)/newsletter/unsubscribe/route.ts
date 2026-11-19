import { db } from "@/server/db";

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token")?.trim();
  if (token) {
    await db.newsletterSubscriber.updateMany({ where: { unsubscribeToken: token, unsubscribedAt: null }, data: { unsubscribedAt: new Date() } });
  }
  return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Newsletter preference</title></head><body style="font-family:Arial,sans-serif;background:#0d1017;color:#f5f7fa;padding:48px;line-height:1.6"><main style="max-width:620px;margin:auto"><p style="color:#c5f36a;text-transform:uppercase;letter-spacing:.12em;font-size:12px">Gaming Rewards Hub</p><h1>Subscription updated</h1><p>You will no longer receive newsletter updates at this address. You can subscribe again from the website whenever you want.</p><a href="/" style="color:#c5f36a">Return to Gaming Rewards Hub</a></main></body></html>`, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}
