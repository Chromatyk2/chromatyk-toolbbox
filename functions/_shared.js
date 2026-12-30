export function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

export async function readJson(request) {
  try { return await request.json(); }
  catch { return null; }
}

export function isBlindtest(item) {
  return !!item && typeof item.id === "string" && Array.isArray(item.participants) && Array.isArray(item.rounds);
}

export function isDartGame(item) {
  return !!item && typeof item.id === "string" && typeof item.winner === "string" &&
    Array.isArray(item.players) && Array.isArray(item.scores) && Array.isArray(item.throws);
}

export async function listItems(db, table, key) {
  const result = await db.prepare(`SELECT payload FROM ${table} ORDER BY created_at DESC`).all();
  return { [key]: (result.results || []).map(row => JSON.parse(row.payload)) };
}

export async function insertItem(db, table, item) {
  await db.prepare(`INSERT INTO ${table} (id, payload, created_at, updated_at) VALUES (?1, ?2, ?3, ?3)`)
    .bind(item.id, JSON.stringify(item), Date.now()).run();
}
