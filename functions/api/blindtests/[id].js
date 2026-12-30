import { json, readJson, isBlindtest, listItems } from "../../_shared.js";

export async function onRequestPut({ request, env, params }) {
  const item = await readJson(request);
  if (!isBlindtest(item) || item.id !== params.id) return json({ error: "Données de blindtest invalides." }, 400);
  try {
    const result = await env.DB.prepare("UPDATE toolbox_blindtests SET payload = ?1, updated_at = ?2 WHERE id = ?3")
      .bind(JSON.stringify(item), Date.now(), params.id).run();
    if (!result.meta?.changes) return json({ error: "Blindtest introuvable." }, 404);
    return json(await listItems(env.DB, "toolbox_blindtests", "blindtests"));
  } catch (error) { console.error("PUT /api/blindtests/:id", error); return json({ error: "Modification impossible." }, 500); }
}

export async function onRequestDelete({ env, params }) {
  try {
    const result = await env.DB.prepare("DELETE FROM toolbox_blindtests WHERE id = ?1").bind(params.id).run();
    if (!result.meta?.changes) return json({ error: "Blindtest introuvable." }, 404);
    return json(await listItems(env.DB, "toolbox_blindtests", "blindtests"));
  } catch (error) { console.error("DELETE /api/blindtests/:id", error); return json({ error: "Suppression impossible." }, 500); }
}
