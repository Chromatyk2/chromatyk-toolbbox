import { json, readJson, isDartGame, listItems, insertItem } from "../_shared.js";

export async function onRequestGet({ env }) {
  try { return json(await listItems(env.DB, "toolbox_dartgames", "games")); }
  catch (error) { console.error("GET /api/dartgames", error); return json({ error: "Lecture de l'historique fléchettes impossible." }, 500); }
}

export async function onRequestPost({ request, env }) {
  const item = await readJson(request);
  if (!isDartGame(item)) return json({ error: "Données de partie invalides." }, 400);
  try {
    const existing = await env.DB.prepare("SELECT id FROM toolbox_dartgames WHERE id = ?1").bind(item.id).first();
    if (!existing) await insertItem(env.DB, "toolbox_dartgames", item);
    return json(await listItems(env.DB, "toolbox_dartgames", "games"), 201);
  } catch (error) { console.error("POST /api/dartgames", error); return json({ error: "Sauvegarde de la partie impossible." }, 500); }
}
