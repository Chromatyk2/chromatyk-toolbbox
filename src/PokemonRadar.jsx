import React, { useEffect, useRef, useState } from "react";
import "./radar.css";

const TOTAL_POKEMON = 1376;
const HISTORY_KEY = "chroma-pokeradar-history-v1";

function loadHistory() {
  try {
    const value = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
    return Array.isArray(value) ? value.filter(item => item && Number.isInteger(item.id)) : [];
  } catch { return []; }
}

export default function PokemonRadar() {
  const [scanning, setScanning] = useState(false);
  const [pokemonId, setPokemonId] = useState(null);
  const [history, setHistory] = useState(loadHistory);
  const [soundOn, setSoundOn] = useState(true);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const timer = useRef(null);
  const scanAudio = useRef(null);
  const foundAudio = useRef(null);

  useEffect(() => {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  }, [history]);

  useEffect(() => () => clearTimeout(timer.current), []);

  function launchScan() {
    if (scanning) return;
    setPokemonId(null);
    setScanning(true);
    if (soundOn && scanAudio.current) {
      scanAudio.current.currentTime = 0;
      scanAudio.current.volume = 0.25;
      scanAudio.current.play().catch(() => {});
    }
    const nextId = Math.floor(Math.random() * TOTAL_POKEMON) + 1;
    timer.current = setTimeout(() => {
      const entry = { id: nextId, date: new Date().toISOString() };
      setPokemonId(nextId);
      setHistory(items => [entry, ...items]);
      setScanning(false);
      if (soundOn && foundAudio.current) {
        foundAudio.current.currentTime = 0;
        foundAudio.current.volume = 0.25;
        foundAudio.current.play().catch(() => {});
      }
    }, 2800);
  }

  function saveHistory() {
    const payload = {
      app: "Chroma Toolbox - PokéRadar",
      exportedAt: new Date().toISOString(),
      totalScans: history.length,
      scans: history
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `pokeradar-historique-${new Date().toISOString().slice(0,10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    // Laisser au moteur Chromium d'OBS le temps de prendre en charge le téléchargement.
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function resetHistory() {
    setHistory([]);
    setPokemonId(null);
    localStorage.removeItem(HISTORY_KEY);
    setResetConfirmOpen(false);
  }

  return <main className="radar-page">
    <audio ref={scanAudio} src="/assets/audio/radar-scan.wav" preload="auto"/>
    <audio ref={foundAudio} src="/assets/audio/pokemon-found.wav" preload="auto"/>
    <header className="radar-header">
      <div><div className="radar-kicker">CHROMA TOOLBOX / OUTIL 02</div><h1>POKÉ<span>RADAR</span></h1><p>Un signal. Un Pokémon. Le hasard décide.</p></div>
      <div className="radar-header-actions">
        <button className={`sound-toggle ${soundOn ? "sound-enabled" : ""}`} onClick={() => setSoundOn(v => !v)}>{soundOn ? "♫ SON ON" : "♪ SON OFF"}</button>
        <button className="history-toggle" onClick={() => setHistoryOpen(true)}>☷ HISTORIQUE <b>{history.length}</b></button>
        <a href="/chroma/" className="radar-home">← RETOUR AU DASHBOARD</a>
      </div>
    </header>
    <section className="radar-layout">
      <div className={`radar-console ${scanning ? "is-scanning" : ""} ${pokemonId ? "has-result" : ""}`}>
        <div className="radar-console-top"><span><i/> POKÉDEX · RADAR DE TERRAIN</span><span>SCAN #{String(history.length + (scanning ? 1 : 0)).padStart(3,"0")}</span></div>
        <div className="radar-screen">
          <div className="radar-grid-lines"/>
          <div className="radar-ring ring-a"/><div className="radar-ring ring-b"/><div className="radar-ring ring-c"/>
          <div className="radar-cross cross-h"/><div className="radar-cross cross-v"/>
          <div className="radar-sweep"/>
          <span className="radar-blip blip-one"/><span className="radar-blip blip-two"/><span className="radar-blip blip-three"/>
          {pokemonId && <div className="pokemon-reveal"><img src={`/sprites/${pokemonId}.webp`} alt={`Pokémon numéro ${pokemonId}`} onError={e => {e.currentTarget.style.visibility="hidden";}}/><span>SIGNAL IDENTIFIÉ</span></div>}
          {!pokemonId && <div className="radar-center-mark">{scanning ? "RECHERCHE…" : "EN ATTENTE"}</div>}
        </div>
        <div className="radar-console-bottom"><span>ZONE : PRAIRIE NOCTURNE · 1 376 ESPÈCES</span><span className="radar-live">{scanning ? "RECHERCHE EN COURS" : pokemonId ? "POKÉMON REPÉRÉ !" : "EN ATTENTE D’UN SIGNAL"}</span></div>
      </div>
      <aside className="radar-side">
        <div className="radar-side-label">CARNET DU DRESSEUR</div>
        <div className="radar-result">
          <div className="radar-result-label">RENCONTRE SAUVAGE</div>
          {pokemonId ? <><div className="radar-number">N° {String(pokemonId).padStart(4,"0")}</div><div className="radar-result-text">Un Pokémon sauvage vient d’apparaître !</div></> : <><div className="radar-empty-icon">?</div><div className="radar-result-text">La prairie est calme… Lance une recherche pour rencontrer un Pokémon.</div></>}
        </div>
        <button className="radar-button" onClick={launchScan} disabled={scanning}>{scanning ? "RECHERCHE EN COURS…" : "CHERCHER UN POKÉMON"} <span>✦</span></button>
        <div className="radar-hint">Chaque scan sélectionne aléatoirement un sprite parmi les 1 376 disponibles.</div>
        <div className="radar-count"><span>SCANS EFFECTUÉS</span><b>{history.length}</b></div>
      </aside>
    </section>
    <footer className="radar-footer">CHROMATYK · POKÉRADAR <span>BEUDY GARDE UN ŒIL SUR LES SIGNAUX ✦</span></footer>

    {historyOpen && <div className="history-backdrop" onClick={() => setHistoryOpen(false)}>
      <aside className="history-drawer" onClick={event => event.stopPropagation()}>
        <div className="history-drawer-head">
          <div><div className="history-drawer-kicker">JOURNAL DU DRESSEUR</div><h2>HISTORIQUE <span>({history.length})</span></h2></div>
          <button className="history-close" onClick={() => setHistoryOpen(false)} aria-label="Fermer">×</button>
        </div>
        <div className="history-drawer-actions">
          <button onClick={saveHistory} disabled={!history.length}>↓ SAUVEGARDER</button>
          <button className="reset-history" onClick={() => setResetConfirmOpen(true)} disabled={!history.length}>↺ RESET</button>
        </div>
        <div className="history-list">
          {!history.length ? <div className="history-empty"><span>✦</span><b>Aucune rencontre pour le moment</b><small>Les Pokémon détectés apparaîtront ici.</small></div> :
            history.map((entry, index) => <div className="history-entry" key={`${entry.date}-${index}`}>
              <img src={`/sprites/${entry.id}.webp`} alt="" onError={e => {e.currentTarget.style.visibility="hidden";}}/>
              <div className="history-entry-info"><b>POKÉMON N° {String(entry.id).padStart(4,"0")}</b><small>{new Date(entry.date).toLocaleString("fr-FR", { dateStyle:"short", timeStyle:"short" })}</small></div>
              <span className="history-entry-index">#{String(history.length-index).padStart(3,"0")}</span>
            </div>)}
        </div>
        <div className="history-drawer-foot">SAUVEGARDE AUTOMATIQUE SUR CET APPAREIL</div>
      </aside>
    </div>}
    {resetConfirmOpen && <div className="radar-confirm-backdrop" onClick={() => setResetConfirmOpen(false)}>
      <section className="radar-confirm" role="dialog" aria-modal="true" aria-labelledby="radar-confirm-title" onClick={event => event.stopPropagation()}>
        <div className="radar-confirm-kicker">ACTION IRRÉVERSIBLE</div>
        <h2 id="radar-confirm-title">VIDER L’HISTORIQUE ?</h2>
        <p>Les {history.length} rencontres enregistrées seront supprimées de cet appareil.</p>
        <div className="radar-confirm-actions">
          <button type="button" onClick={() => setResetConfirmOpen(false)}>ANNULER</button>
          <button type="button" className="radar-confirm-danger" onClick={resetHistory}>CONFIRMER LE RESET</button>
        </div>
      </section>
    </div>}
  </main>;
}
