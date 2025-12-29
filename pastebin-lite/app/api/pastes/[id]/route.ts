import { redis } from "@/lib/redis";
import { now } from "@/lib/time";

export async function GET(req: Request, { params }: any) {
  const key = `paste:${params.id}`;
  const data = await redis.get<any>(key);
  if (!data) return Response.json({ error: "Not found" }, { status: 404 });

  if (data.expires_at && now(req) > data.expires_at) {
    await redis.del(key);
    return Response.json({ error: "Expired" }, { status: 404 });
  }

  if (data.remaining_views !== null) {
    if (data.remaining_views <= 0)
      return Response.json({ error: "No views left" }, { status: 404 });

    data.remaining_views--;
    await redis.set(key, data);
  }

  return Response.json({
    content: data.content,
    remaining_views: data.remaining_views,
    expires_at: data.expires_at,
  });
}
