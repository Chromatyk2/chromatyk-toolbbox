import { json, readJson, isBlindtest, listItems, insertItem } from "../_shared.js";

export async function onRequestGet({ env }) {
  try { return json(await listItems(env.DB, "toolbox_blindtests", "blindtests")); }
  catch (error) { console.error("GET /api/blindtests", error); return json({ error: "Lecture des blindtests impossible." }, 500); }
}

export async function onRequestPost({ request, env }) {
  const item = await readJson(request);
  if (!isBlindtest(item)) return json({ error: "Données de blindtest invalides." }, 400);
  try {
    await insertItem(env.DB, "toolbox_blindtests", item);
    return json(await listItems(env.DB, "toolbox_blindtests", "blindtests"), 201);
  } catch (error) {
    const duplicate = /UNIQUE constraint failed/i.test(String(error?.message));
    console.error("POST /api/blindtests", error);
    return json({ error: duplicate ? "Cet identifiant existe déjà." : "Sauvegarde impossible." }, duplicate ? 409 : 500);
  }
}
