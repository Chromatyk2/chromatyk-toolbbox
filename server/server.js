import express from "express";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, "data");
const DATA_FILE = path.join(DATA_DIR, "blindtests.json");
const DARTS_FILE = path.join(DATA_DIR, "dartgames.json");

app.use(express.json({ limit: "1mb" }));

async function readStore() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const raw = await fs.readFile(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return { blindtests: Array.isArray(parsed.blindtests) ? parsed.blindtests : [] };
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    const initial = { blindtests: [] };
    await writeStore(initial);
    return initial;
  }
}

async function writeStore(store) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tempFile = `${DATA_FILE}.tmp`;
  await fs.writeFile(tempFile, JSON.stringify(store, null, 2), "utf8");
  await fs.rename(tempFile, DATA_FILE);
}

let writeQueue = Promise.resolve();
function serializedWrite(operation) {
  const next = writeQueue.then(operation, operation);
  writeQueue = next.catch(() => {});
  return next;
}

app.get("/api/health", (_req, res) => res.json({ ok: true }));
app.get("/api/blindtests", async (_req, res) => {
  try { res.json(await readStore()); }
  catch (error) { console.error(error); res.status(500).json({ error: "Lecture du fichier de sauvegarde impossible." }); }
});

app.post("/api/blindtests", async (req, res) => {
  try {
    const item = req.body;
    if (!item || typeof item.id !== "string" || !Array.isArray(item.participants) || !Array.isArray(item.rounds)) {
      return res.status(400).json({ error: "Données de blindtest invalides." });
    }
    const result = await serializedWrite(async () => {
      const store = await readStore();
      if (store.blindtests.some((entry) => entry.id === item.id)) throw Object.assign(new Error("Cet identifiant existe déjà."), { status: 409 });
      store.blindtests.unshift(item);
      await writeStore(store);
      return store;
    });
    res.status(201).json(result);
  } catch (error) { console.error(error); res.status(error.status || 500).json({ error: error.message || "Sauvegarde impossible." }); }
});

app.put("/api/blindtests/:id", async (req, res) => {
  try {
    const result = await serializedWrite(async () => {
      const store = await readStore();
      const index = store.blindtests.findIndex((entry) => entry.id === req.params.id);
      if (index < 0) throw Object.assign(new Error("Blindtest introuvable."), { status: 404 });
      if (!req.body || req.body.id !== req.params.id || !Array.isArray(req.body.participants) || !Array.isArray(req.body.rounds)) {
        throw Object.assign(new Error("Données de blindtest invalides."), { status: 400 });
      }
      store.blindtests[index] = req.body;
      await writeStore(store);
      return store;
    });
    res.json(result);
  } catch (error) { console.error(error); res.status(error.status || 500).json({ error: error.message || "Modification impossible." }); }
});

app.delete("/api/blindtests/:id", async (req, res) => {
  try {
    const result = await serializedWrite(async () => {
      const store = await readStore();
      const before = store.blindtests.length;
      store.blindtests = store.blindtests.filter((entry) => entry.id !== req.params.id);
      if (store.blindtests.length === before) throw Object.assign(new Error("Blindtest introuvable."), { status: 404 });
      await writeStore(store);
      return store;
    });
    res.json(result);
  } catch (error) { console.error(error); res.status(error.status || 500).json({ error: error.message || "Suppression impossible." }); }
});


async function readDartGames() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const parsed = JSON.parse(await fs.readFile(DARTS_FILE, "utf8"));
    return { games: Array.isArray(parsed.games) ? parsed.games : [] };
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    const initial = { games: [] };
    await fs.writeFile(DARTS_FILE, JSON.stringify(initial, null, 2), "utf8");
    return initial;
  }
}
async function writeDartGames(store) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tempFile = `${DARTS_FILE}.tmp`;
  await fs.writeFile(tempFile, JSON.stringify(store, null, 2), "utf8");
  await fs.rename(tempFile, DARTS_FILE);
}
app.get("/api/dartgames", async (_req, res) => {
  try { res.json(await readDartGames()); }
  catch (error) { console.error(error); res.status(500).json({ error: "Lecture de l'historique fléchettes impossible." }); }
});
app.post("/api/dartgames", async (req, res) => {
  try {
    const item = req.body;
    if (!item || typeof item.id !== "string" || typeof item.winner !== "string" || !Array.isArray(item.players) || !Array.isArray(item.scores) || !Array.isArray(item.throws)) {
      return res.status(400).json({ error: "Données de partie invalides." });
    }
    const result = await serializedWrite(async () => {
      const store = await readDartGames();
      if (!store.games.some(game => game.id === item.id)) store.games.unshift(item);
      await writeDartGames(store);
      return store;
    });
    res.status(201).json(result);
  } catch (error) { console.error(error); res.status(500).json({ error: "Sauvegarde de la partie impossible." }); }
});

const distPath = path.resolve(__dirname, "../dist");
app.use(express.static(distPath));
app.get("*", (req, res) => {
  if (req.path.startsWith("/api/")) return res.status(404).json({ error: "Route API introuvable." });
  res.sendFile(path.join(distPath, "index.html"));
});

app.listen(PORT, () => console.log(`Chroma Toolbox listening on port ${PORT}`));
