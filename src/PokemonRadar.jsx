import React, { useEffect, useRef, useState } from "react";
import "./radar.css";

const GENERATION_LIMITS = {
  "1g": 185, "2g": 106, "3g": 137, "4g": 107, "5g": 166,
  "6g": 75, "7g": 92, "8g": 98, "9g": 120,
};
const HISTORY_KEY = "chroma-pokeradar-history-v1";
const SCAN_DURATION = 3200;
const SILHOUETTE_DURATION = 1900;

function loadHistory() {
  try {
    const value = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
    return Array.isArray(value)
      ? value.filter(item => item && Number.isInteger(item.id) && GENERATION_LIMITS[item.generation])
      : [];
  } catch {
    return [];
  }
}

function chooseUnusedPokemon(generation, history) {
  const max = GENERATION_LIMITS[generation];
  const used = new Set(history.filter(item => item.generation === generation).map(item => item.id));
  const available = [];
  for (let id = 1; id <= max; id += 1) {
    if (!used.has(id)) available.push(id);
  }
  if (!available.length) return null;
  return available[Math.floor(Math.random() * available.length)];
}

export default function PokemonRadar() {
  const [phase, setPhase] = useState("idle");
  const [current, setCurrent] = useState(null);
  const [history, setHistory] = useState(loadHistory);
  const [soundOn, setSoundOn] = useState(true);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const timers = useRef([]);
  const scanAudio = useRef(null);
  const foundAudio = useRef(null);
  const historyRef = useRef(history);
  const phaseRef = useRef(phase);
  const soundRef = useRef(soundOn);

  useEffect(() => { historyRef.current = history; }, [history]);
  useEffect(() => { phaseRef.current = phase; }, [phase]);
  useEffect(() => { soundRef.current = soundOn; }, [soundOn]);

  useEffect(() => {
    try { localStorage.setItem(HISTORY_KEY, JSON.stringify(history)); } catch (error) {
      console.warn("Impossible de sauvegarder l'historique", error);
    }
  }, [history]);

  function clearTimers() {
    timers.current.forEach(window.clearTimeout);
    timers.current = [];
  }

  function launchScan(generation) {
    if (phaseRef.current === "scan" || phaseRef.current === "silhouette") return;
    if (!GENERATION_LIMITS[generation]) {
      console.warn("PokéRadar : génération inconnue", generation);
      return;
    }

    const id = chooseUnusedPokemon(generation, historyRef.current);
    if (id === null) {
      console.warn(`PokéRadar : tous les Pokémon de ${generation} ont déjà été tirés.`);
      return;
    }

    clearTimers();
    const entry = { id, generation, date: new Date().toISOString() };
    setCurrent(entry);
    setPhase("scan");

    if (soundRef.current && scanAudio.current) {
      scanAudio.current.currentTime = 0;
      scanAudio.current.volume = 0.25;
      scanAudio.current.play().catch(() => {});
    }

    timers.current.push(window.setTimeout(() => setPhase("silhouette"), SCAN_DURATION));
    timers.current.push(window.setTimeout(() => {
      setPhase("reveal");
      setHistory(items => [entry, ...items]);
      if (soundRef.current && foundAudio.current) {
        foundAudio.current.currentTime = 0;
        foundAudio.current.volume = 0.25;
        foundAudio.current.play().catch(() => {});
      }
    }, SCAN_DURATION + SILHOUETTE_DURATION));
  }

  // Twitchat : l'événement Radar lance toute la séquence.
  useEffect(() => {
    const handleRadar = (param) => {
      let data = param.detail?.data;
      if (typeof data === "string") {
        try { data = JSON.parse(data); } catch (error) {
          console.error("JSON Radar invalide :", error);
          return;
        }
      }
      const generation = String(data?.generation ?? data?.gen ?? "").toLowerCase();
      console.log("Événement Radar reçu :", data);
      launchScan(generation);
    };

    window.addEventListener("Radar", handleRadar);
    return () => window.removeEventListener("Radar", handleRadar);
  }, []);

  useEffect(() => () => clearTimers(), []);

  function saveHistory() {
    const payload = {
      app: "Chroma Toolbox - PokéRadar",
      exportedAt: new Date().toISOString(),
      totalScans: history.length,
      scans: history,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `pokeradar-historique-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function resetHistory() {
    clearTimers();
    setHistory([]);
    historyRef.current = [];
    setCurrent(null);
    setPhase("idle");
    localStorage.removeItem(HISTORY_KEY);
    setResetConfirmOpen(false);
  }

  const spritePath = entry => `/sprites/${entry.generation}/${entry.id}.png`;
  const phaseText = {
    idle: "EN ATTENTE D’UN SIGNAL",
    scan: "BALAYAGE DE LA ZONE…",
    silhouette: "SIGNATURE DÉTECTÉE",
    reveal: "POKÉMON IDENTIFIÉ",
  };

  return <main className="radar-page">
    <audio ref={scanAudio} src="/assets/audio/radar-scan.wav" preload="auto" />
    <audio ref={foundAudio} src="/assets/audio/pokemon-found.wav" preload="auto" />
    <header className="radar-header">
      <div><div className="radar-kicker">CHROMA TOOLBOX / OUTIL 02</div><h1>POKÉ<span>RADAR</span></h1><p>Un signal. Un Pokémon. Le hasard décide.</p></div>
      <div className="radar-header-actions">
        <button className={`sound-toggle ${soundOn ? "sound-enabled" : ""}`} onClick={() => setSoundOn(v => !v)}>{soundOn ? "♫ SON ON" : "♪ SON OFF"}</button>
        <button className="history-toggle" onClick={() => setHistoryOpen(true)}>☷ HISTORIQUE <b>{history.length}</b></button>
        <a href="/chroma/" className="radar-home">← RETOUR AU DASHBOARD</a>
      </div>
    </header>

    <section className="radar-layout">
      <div className={`radar-console ${phase === "scan" ? "is-scanning" : ""} ${phase === "silhouette" ? "is-silhouette-phase" : ""} ${phase === "reveal" ? "has-result" : ""}`}>
        <div className="radar-console-top"><span><i /> POKÉDEX · RADAR DE TERRAIN</span><span>SCAN #{String(history.length + ((phase === "scan" || phase === "silhouette") ? 1 : 0)).padStart(3, "0")}</span></div>
        <div className="radar-screen">
          <div className="radar-grid-lines" />
          <div className="radar-ring ring-a" /><div className="radar-ring ring-b" /><div className="radar-ring ring-c" />
          <div className="radar-cross cross-h" /><div className="radar-cross cross-v" />
          <div className="radar-sweep" />
          <span className="radar-blip blip-one" /><span className="radar-blip blip-two" /><span className="radar-blip blip-three" />
          {current && (phase === "silhouette" || phase === "reveal") && <div className={`pokemon-reveal ${phase === "silhouette" ? "pokemon-silhouette" : "pokemon-full-reveal"}`}>
            <img src={spritePath(current)} alt={phase === "reveal" ? `Pokémon numéro ${current.id}` : "Silhouette détectée"} onError={e => { e.currentTarget.style.visibility = "hidden"; }} />
            {phase === "reveal" && <span>SIGNAL IDENTIFIÉ</span>}
          </div>}
          <div className={`radar-center-mark ${phase === "silhouette" || phase === "reveal" ? "mark-hidden" : ""}`}>{phaseText[phase]}</div>
        </div>
        <div className="radar-console-bottom"><span>ZONE : PRAIRIE NOCTURNE · {current ? current.generation.toUpperCase() : "9 GÉNÉRATIONS"}</span><span className="radar-live">{phaseText[phase]}</span></div>
      </div>

      <aside className="radar-side">
        <div className="radar-side-label">CARNET DU DRESSEUR</div>
        <div className="radar-result">
          <div className="radar-result-label">RENCONTRE SAUVAGE</div>
          {phase === "reveal" && current ? <><div className="radar-number">N° {String(current.id).padStart(3, "0")}</div><div className="radar-result-text">Un Pokémon sauvage vient d’apparaître !</div></> : <><div className="radar-empty-icon">?</div><div className="radar-result-text">{phase === "scan" || phase === "silhouette" ? "Une présence se rapproche…" : "La prairie est calme… Le radar attend un signal Twitchat."}</div></>}
        </div>
        <div className="radar-hint">Un Pokémon déjà rencontré ne peut plus être tiré dans sa génération. Le reset de l’historique réinitialise aussi les tirages.</div>
        <div className="radar-count"><span>RENCONTRES</span><b>{history.length}</b></div>
      </aside>
    </section>

    <footer className="radar-footer">CHROMATYK · POKÉRADAR <span>BEUDY GARDE UN ŒIL SUR LES SIGNAUX ✦</span></footer>

    {historyOpen && <div className="history-backdrop" onClick={() => setHistoryOpen(false)}>
      <aside className="history-drawer" onClick={event => event.stopPropagation()}>
        <div className="history-drawer-head"><div><div className="history-drawer-kicker">JOURNAL DU DRESSEUR</div><h2>HISTORIQUE <span>({history.length})</span></h2></div><button className="history-close" onClick={() => setHistoryOpen(false)} aria-label="Fermer">×</button></div>
        <div className="history-drawer-actions"><button onClick={saveHistory} disabled={!history.length}>↓ SAUVEGARDER</button><button className="reset-history" onClick={() => setResetConfirmOpen(true)} disabled={!history.length}>↺ RESET</button></div>
        <div className="history-list">
          {!history.length ? <div className="history-empty"><span>✦</span><b>Aucune rencontre pour le moment</b><small>Les Pokémon détectés apparaîtront ici.</small></div> : history.map((entry, index) => <div className="history-entry" key={`${entry.generation}-${entry.id}`}>
            <img src={spritePath(entry)} alt="" onError={e => { e.currentTarget.style.visibility = "hidden"; }} />
            <div className="history-entry-info"><b>{entry.generation.toUpperCase()} · N° {String(entry.id).padStart(3, "0")}</b><small>{new Date(entry.date).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" })}</small></div>
            <span className="history-entry-index">#{String(history.length - index).padStart(3, "0")}</span>
          </div>)}
        </div>
        <div className="history-drawer-foot">SAUVEGARDE AUTOMATIQUE SUR CET APPAREIL</div>
      </aside>
    </div>}

    {resetConfirmOpen && <div className="radar-confirm-backdrop" onClick={() => setResetConfirmOpen(false)}>
      <section className="radar-confirm" role="dialog" aria-modal="true" aria-labelledby="radar-confirm-title" onClick={event => event.stopPropagation()}>
        <div className="radar-confirm-kicker">ACTION IRRÉVERSIBLE</div><h2 id="radar-confirm-title">VIDER L’HISTORIQUE ?</h2>
        <p>Les {history.length} rencontres seront supprimées. Les Pokémon pourront ensuite être tirés à nouveau.</p>
        <div className="radar-confirm-actions"><button type="button" onClick={() => setResetConfirmOpen(false)}>ANNULER</button><button type="button" className="radar-confirm-danger" onClick={resetHistory}>CONFIRMER LE RESET</button></div>
      </section>
    </div>}
  </main>;
}
