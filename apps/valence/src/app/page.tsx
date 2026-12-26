import { desc } from "drizzle-orm";
import { getDb } from "@/db";
import { saves } from "@/db/schema";
import { GameShell, type CloudSave } from "@/components/GameShell";

export const dynamic = "force-dynamic";

/**
 * PROJECT: VALENCE — server entry.
 * The page is server-rendered and pulls the public Hall of Rebuilders
 * leaderboard from PostgreSQL before handing the chronicle to the client shell.
 */
export default async function HomePage() {
  let cloudSaves: CloudSave[] = [];
  let dbOnline = false;

  try {
    const rows = await getDb()
      .select({
        codename: saves.codename,
        xp: saves.xp,
        rank: saves.rank,
        chaptersCompleted: saves.chaptersCompleted,
        updatedAt: saves.updatedAt,
      })
      .from(saves)
      .orderBy(desc(saves.xp))
      .limit(12);
    cloudSaves = rows.map((r) => ({
      codename: r.codename,
      xp: r.xp,
      rank: r.rank,
      chaptersCompleted: r.chaptersCompleted,
      updatedAt: r.updatedAt ? r.updatedAt.toISOString() : null,
    }));
    dbOnline = true;
  } catch {
    dbOnline = false;
  }

  return (
    <>
      <GameShell cloudSaves={cloudSaves} />
      {!dbOnline && (
        <div className="pointer-events-none fixed bottom-2 right-2 z-40 rounded border border-gold-400/40 bg-obsidian-900/90 px-2 py-1 text-[10px] text-gold-400">
          cloud vault offline · local saves still active
        </div>
      )}
    </>
  );
}
