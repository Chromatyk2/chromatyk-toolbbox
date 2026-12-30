import React, { useEffect, useMemo, useState } from "react";
import games from "./games.json";
import "./scene.css";
import Dropdown from "./Dropdown.jsx";

const STORAGE_KEY = "chroma-retro-roulette-v2";
const SCENE_SETTINGS_KEY = "chroma-scene-layout-v1";

const CONSOLE_LAYOUTS = {
  "NES": { ratio: "4:3", value: 4 / 3 },
  "SNES": { ratio: "4:3", value: 4 / 3 },
  "Nintendo 64": { ratio: "4:3", value: 4 / 3 },
  "GameCube": { ratio: "4:3", value: 4 / 3 },
  "Master System": { ratio: "4:3", value: 4 / 3 },
  "Mega Drive / Genesis": { ratio: "4:3", value: 4 / 3 },
  "Saturn": { ratio: "4:3", value: 4 / 3 },
  "PlayStation": { ratio: "4:3", value: 4 / 3 },
  "PlayStation 2": { ratio: "4:3", value: 4 / 3 },
  "Game Boy": { ratio: "10:9", value: 10 / 9 },
  "Game Boy Color": { ratio: "10:9", value: 10 / 9 },
  "Game Boy Advance": { ratio: "3:2", value: 3 / 2 },
  "Game Gear": { ratio: "10:9", value: 10 / 9 },
  "Nintendo DS": { ratio: "3:4 · double écran", value: 3 / 4 },
  "Dreamcast": { ratio: "4:3", value: 4 / 3 },
  "PSP": { ratio: "16:9", value: 16 / 9 }
};

function readLatest() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    const id = saved?.result?.id;
    return id ? games.find(game => game.id === id) || null : null;
  } catch { return null; }
}

function readSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(SCENE_SETTINGS_KEY) || "null");
    return {
      mode: saved?.mode === "manual" ? "manual" : "auto",
      console: saved?.console || "NES",
      panelOpen: saved?.panelOpen !== false
    };
  } catch {
    return { mode: "auto", console: "NES", panelOpen: true };
  }
}

export default function ChromaScene() {
  const [game, setGame] = useState(readLatest);
  const [settings, setSettings] = useState(readSettings);

  useEffect(() => {
    const refresh = () => setGame(readLatest());
    window.addEventListener("storage", refresh);
    const interval = window.setInterval(refresh, 1000);
    return () => {
      window.removeEventListener("storage", refresh);
      window.clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    try { localStorage.setItem(SCENE_SETTINGS_KEY, JSON.stringify(settings)); } catch {}
  }, [settings]);

  const consoles = useMemo(() => [...new Set(games.map(item => item.console))], []);
  const selectedConsole = settings.mode === "auto" && game?.console
    ? game.console
    : settings.console;
  const layout = CONSOLE_LAYOUTS[selectedConsole] || { ratio: "4:3", value: 4 / 3 };
  const captureStyle = { "--capture-ratio": layout.value };

  const updateSettings = patch => setSettings(current => ({ ...current, ...patch }));

  return <main className="chroma-scene">
    <video className="scene-video" src="/nostal-background-loop.mp4" autoPlay muted loop playsInline />
    <div className="scene-bg-glow"/>

    <section className="game-capture" aria-label="Zone de capture du jeu">
      <div className="capture-frame" style={captureStyle}>
        <div className="capture-corner corner-tl"/><div className="capture-corner corner-tr"/>
        <div className="capture-corner corner-bl"/><div className="capture-corner corner-br"/>
      </div>
    </section>

    <aside className="camera-slot" aria-label="Emplacement caméra" />
    <aside className="chat-slot" aria-label="Emplacement chat" />

    <section className="game-info">
      <div className="cover-wrap">
        {game?.cover ? <img src={game.cover} alt={game.title} onError={e => {e.currentTarget.style.visibility="hidden";}}/> : <div className="cover-placeholder">NO<br/>COVER</div>}
      </div>
      <div className="game-meta">
        <div className="info-kicker">LE JEU DU MOMENT</div>
        <h1>{game?.title || "EN ATTENTE DU PROCHAIN PICK"}</h1>
        <div className="console-name">
          {game ? <>
            {game.maker}  /  {game.console}
            {game.releaseYear && <span className="scene-release-year">  /  {game.releaseYear}</span>}
          </> : "LANCE UN TIRAGE SUR NOSTAL’PICK"}
        </div>
      </div>
      <div className="rating-block">
        <div className="info-kicker">NOTE DU CHAT</div>
        <div className="rating-value">— <small>/ 20</small></div>
        <div className="rating-caption">NOTE COMMUNAUTAIRE</div>
      </div>
    </section>

    <button
      className={`layout-toggle ${settings.panelOpen ? "is-open" : ""}`}
      type="button"
      onClick={() => updateSettings({ panelOpen: !settings.panelOpen })}
      aria-label={settings.panelOpen ? "Masquer les réglages de console" : "Afficher les réglages de console"}
      title={settings.panelOpen ? "Masquer les réglages" : "Réglages de console"}
    >{settings.panelOpen ? "‹" : "☰"}</button>

    <aside className={`layout-panel ${settings.panelOpen ? "is-open" : ""}`} aria-hidden={!settings.panelOpen}>
      <div className="layout-panel-head">
        <div>
          <span className="panel-kicker">CHROMA SCENE</span>
          <h2>FORMAT DE JEU</h2>
        </div>
        <button type="button" className="panel-close" onClick={() => updateSettings({ panelOpen: false })} aria-label="Fermer">×</button>
      </div>

      <div className="layout-mode">
        <button type="button" className={settings.mode === "auto" ? "active" : ""} onClick={() => updateSettings({ mode: "auto" })}>AUTO</button>
        <button type="button" className={settings.mode === "manual" ? "active" : ""} onClick={() => updateSettings({ mode: "manual" })}>MANUEL</button>
      </div>

      <label className="console-select-label" htmlFor="scene-console">CONSOLE</label>
      <Dropdown
        value={settings.console}
        options={consoles.map(consoleName => ({ value: consoleName, label: consoleName }))}
        disabled={settings.mode === "auto"}
        onChange={value => updateSettings({ console: value })}
        className="custom-dropdown--scene"
        ariaLabel="Console"
      />

      <div className="layout-preview">
        <span>FORMAT ACTIF</span>
        <strong>{layout.ratio}</strong>
        <small>{selectedConsole}</small>
      </div>
      <p className="layout-help">
        {settings.mode === "auto"
          ? "Le format suit automatiquement la console du dernier jeu tiré sur Nostal’Pick."
          : "Choisis une console pour forcer le format de capture."}
      </p>
      <div className="panel-current-game">
        <span>DERNIER TIRAGE</span>
        <b>{game?.console || "En attente"}</b>
      </div>
      <a className="back-to-nostal" href="/nostal-pick/">← RETOUR À NOSTAL’PICK</a>
    </aside>
  </main>;
}
