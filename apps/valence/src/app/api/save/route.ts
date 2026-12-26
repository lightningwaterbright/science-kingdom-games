import { getDb } from "@/db";
import { saves } from "@/db/schema";
import { sql } from "drizzle-orm";
import { rankFor } from "@/engine/save";
import type { GameState } from "@/data/chapters/types";

export const dynamic = "force-dynamic";

interface PostBody {
  codename?: string;
  state?: GameState;
}

function normalize(name: string): string {
  return name.trim().slice(0, 24).toLowerCase() || "anonymous";
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const codename = normalize(url.searchParams.get("codename") ?? "");
  const rows = await getDb().select().from(saves).where(sql`lower(${saves.codename}) = ${codename}`).limit(1);
  if (rows.length === 0) return Response.json({ found: false }, { status: 404 });
  return Response.json({ found: true, state: rows[0].state });
}

export async function POST(req: Request) {
  let body: PostBody;
  try {
    body = (await req.json()) as PostBody;
  } catch {
    return Response.json({ ok: false, error: "invalid JSON" }, { status: 400 });
  }
  const state = body.state;
  if (!state || typeof state !== "object") {
    return Response.json({ ok: false, error: "state required" }, { status: 400 });
  }
  const codename = normalize(body.codename ?? state.codename ?? "");
  const completed = Object.values(state.chapters ?? {}).filter((c) => c.completed).length;
  const rank = rankFor(state.xp ?? 0).name;

  await getDb()
    .insert(saves)
    .values({ codename, xp: state.xp ?? 0, rank, chaptersCompleted: completed, state })
    .onConflictDoUpdate({
      target: saves.codename,
      set: {
        xp: state.xp ?? 0,
        rank,
        chaptersCompleted: completed,
        state,
        updatedAt: new Date(),
      },
    });

  return Response.json({ ok: true, codename, rank, chaptersCompleted: completed });
}

export async function DELETE() {
  await getDb().execute(sql`select 1`);
  return Response.json({ ok: false, error: "cloud wipe disabled in demo realm" }, { status: 405 });
}
