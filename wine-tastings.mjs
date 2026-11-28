import { getDatabase } from "@netlify/database";

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}

export default async (request) => {
  try {
    const db = getDatabase();
    if (request.method === "GET") {
      const rows = await db.sql`SELECT tasting_data FROM wine_tastings ORDER BY updated_at DESC`;
      return json({ tastings: rows.map(row => row.tasting_data) });
    }
    if (request.method === "PUT") {
      const body = await request.json().catch(() => ({}));
      const items = Array.isArray(body.tastings) ? body.tastings : [];
      if (!items.length || items.length > 10) return json({ error: "Send between 1 and 10 tastings per request." }, 400);
      const valid = items.filter(item => item && typeof item === "object" && typeof item.id === "string" && item.id.length > 0 && item.id.length <= 200);
      if (!valid.length) return json({ error: "No valid tasting records supplied." }, 400);
      const client = await db.pool.connect();
      try {
        await client.query("BEGIN");
        for (const item of valid) {
          await client.query(
            `INSERT INTO wine_tastings (tasting_id, tasting_data, updated_at)
             VALUES ($1, $2::jsonb, NOW())
             ON CONFLICT (tasting_id) DO UPDATE SET tasting_data = EXCLUDED.tasting_data, updated_at = NOW()`,
            [item.id, JSON.stringify(item)]
          );
        }
        await client.query("COMMIT");
      } catch (error) {
        await client.query("ROLLBACK");
        throw error;
      } finally { client.release(); }
      return json({ saved: valid.length });
    }
    if (request.method === "DELETE") {
      const id = new URL(request.url).searchParams.get("id");
      if (!id) return json({ error: "Missing tasting id." }, 400);
      await db.sql`DELETE FROM wine_tastings WHERE tasting_id = ${id}`;
      return json({ deleted: true });
    }
    return json({ error: "Method not allowed" }, 405);
  } catch (error) {
    console.error("Wine notebook database error:", error);
    return json({ error: error.message || "Database request failed." }, 500);
  }
};
