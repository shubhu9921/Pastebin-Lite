import { nanoid } from "nanoid";
import { redis } from "@/lib/redis";
import { now } from "@/lib/time";

export async function POST(req: Request) {
  let body: any;

  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  // Validation
  if (!body || typeof body.content !== "string" || body.content.trim().length === 0) {
    return Response.json({ error: "content must be a non-empty string" }, { status: 400 });
  }

  if (body.ttl_seconds !== undefined && (!Number.isInteger(body.ttl_seconds) || body.ttl_seconds < 1)) {
    return Response.json({ error: "ttl_seconds must be an integer >= 1" }, { status: 400 });
  }

  if (body.max_views !== undefined && (!Number.isInteger(body.max_views) || body.max_views < 1)) {
    return Response.json({ error: "max_views must be an integer >= 1" }, { status: 400 });
  }

  const id = nanoid(8);
  const expires_at = body.ttl_seconds ? now(req) + body.ttl_seconds * 1000 : null;

  await redis.set(`paste:${id}`, {
    content: body.content,
    expires_at,
    remaining_views: body.max_views ?? null,
  });

  const base =
    process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:3000";

  return Response.json({
    id,
    url: `${base}/p/${id}`,
  });
}
