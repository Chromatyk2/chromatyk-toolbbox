import { useEffect, useMemo, useRef, useState } from "react";
import games from "./games.json";
import Dropdown from "./Dropdown.jsx";
import "./nostal.css";

const makers = ["Toutes", "Nintendo", "Sega", "Sony"];
const STORAGE_KEY = "chroma-retro-roulette-v2";
const RATINGS_STORAGE_KEY = "chroma-nostal-ratings-v1";

function readRatings() {
  try {
    const saved = JSON.parse(localStorage.getItem(RATINGS_STORAGE_KEY) || "{}");
    return saved && typeof saved === "object" ? saved : {};
  } catch { return {}; }
}

function getAverageRating(ratings, gameId) {
  const users = ratings?.[gameId];
  if (!users || typeof users !== "object") return null;
  const values = Object.values(users).filter(value => Number.isFinite(value) && value >= 0 && value <= 20);
  if (!values.length) return null;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function readSavedState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    return saved && typeof saved === "object" ? saved : {};
  } catch {
    return {};
  }
}
function validGame(game) {
  return game ? games.find(item => item.id === game.id) ?? null : null;
}

export default function App() {
  const saved = useMemo(readSavedState, []);
  const [maker, setMaker] = useState(makers.includes(saved.maker) ? saved.maker : "Toutes");
  const [consoleName, setConsoleName] = useState(saved.consoleName || "Toutes");
  const [result, setResult] = useState(() => validGame(saved.result));
  const [rolling, setRolling] = useState(false);
  const [revealed, setRevealed] = useState(Boolean(validGame(saved.result)));
  const [history, setHistory] = useState(() =>
    Array.isArray(saved.history)
      ? saved.history.map(entry => {
          const game = validGame(entry?.game ?? entry);
          return game ? {
            ...game,
            drawnAt: Number.isFinite(entry?.drawnAt) ? entry.drawnAt : null
          } : null;
        }).filter(Boolean)
      : []
  );
  const [historyConsole, setHistoryConsole] = useState("Toutes");
  const [historyOpen, setHistoryOpen] = useState(true);
  const [ratings, setRatings] = useState(readRatings);
  const [drawnIds, setDrawnIds] = useState(() => {
    const savedIds = Array.isArray(saved.drawnIds) ? saved.drawnIds : [];
    const legacyIds = [
      ...(Array.isArray(saved.history) ? saved.history.map(game => game?.id) : []),
      saved.result?.id
    ];
    return [...new Set([...savedIds, ...legacyIds])].filter(id => games.some(game => game.id === id));
  });
  const timer = useRef(null);
  const shakeAudio = useRef(null);
  const revealAudio = useRef(null);
  const [phase, setPhase] = useState("idle"); // idle | shaking | opening | reveal

  const consoles = useMemo(
    () => ["Toutes", ...new Set(games.filter(g => maker === "Toutes" || g.maker === maker).map(g => g.console))],
    [maker]
  );
  const safeConsole = consoles.includes(consoleName) ? consoleName : "Toutes";
  const pool = useMemo(() => games.filter(g =>
    (maker === "Toutes" || g.maker === maker) &&
    (safeConsole === "Toutes" || g.console === safeConsole)
  ), [maker, safeConsole]);
  const remainingPool = useMemo(() => pool.filter(game => !drawnIds.includes(game.id)), [pool, drawnIds]);
  const historyConsoles = useMemo(
    () => ["Toutes", ...new Set(history.map(game => game.console))],
    [history]
  );
  const visibleHistory = useMemo(
    () => historyConsole === "Toutes" ? history : history.filter(game => game.console === historyConsole),
    [history, historyConsole]
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        maker, consoleName: safeConsole,
        result: result ? { id: result.id } : null,
        history: history.map(game => ({ id: game.id, drawnAt: game.drawnAt ?? null })),
        drawnIds
      }));
    } catch (error) {
      console.warn("Impossible de sauvegarder l'état du widget.", error);
    }
  }, [maker, safeConsole, result, history, drawnIds]);

  // Les notes sont écrites depuis Chroma Scene : on les relit pour actualiser l'historique.
  useEffect(() => {
    const refreshRatings = () => setRatings(readRatings());
    window.addEventListener("storage", refreshRatings);
    const interval = window.setInterval(refreshRatings, 1000);
    return () => {
      window.removeEventListener("storage", refreshRatings);
      window.clearInterval(interval);
    };
  }, []);

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  function draw() {
    if (rolling || remainingPool.length === 0) return;
    const winner = remainingPool[Math.floor(Math.random() * remainingPool.length)];
    setRolling(true);
    setRevealed(false);
    setPhase("shaking");
    if (shakeAudio.current) {
      shakeAudio.current.currentTime = 0;
      shakeAudio.current.volume = 0.25;
      shakeAudio.current.play().catch(() => {});
    }

    // Petit suspense : coffre qui tremble, s'ouvre, puis le jeu jaillit de la boîte.
    timer.current = setTimeout(() => {
      // Le jeu est dévoilé dès le début de l'ouverture : sa sortie accompagne
      // le fondu du coffre fermé vers le coffre ouvert.
      setPhase("opening");
      if (revealAudio.current) {
        revealAudio.current.currentTime = 0;
        revealAudio.current.volume = 0.25;
        revealAudio.current.play().catch(() => {});
      }
      setResult(winner);
      setRevealed(true);
      setHistory(current => [{ ...winner, drawnAt: Date.now() }, ...current]);
      setDrawnIds(current => current.includes(winner.id) ? current : [...current, winner.id]);

      timer.current = setTimeout(() => {
        setPhase("reveal");
        setRolling(false);
      }, 1450);
    }, 1450);
  }

  function resetAllDraws() {
    if (rolling) return;
    setHistory([]);
    setHistoryConsole("Toutes");
    setDrawnIds([]);
    setResult(null);
    setRevealed(false);
    setPhase("idle");
  }
  function changeMaker(value) {
    setMaker(value); setConsoleName("Toutes"); setResult(null); setRevealed(false); setPhase("idle");
  }
  function changeConsole(value) {
    setConsoleName(value); setResult(null); setRevealed(false); setPhase("idle");
  }

  return (
    <main className="nostal-scene">
      <audio ref={shakeAudio} src="/assets/audio/nostal-chest-shake.wav" preload="auto" />
      <audio ref={revealAudio} src="/assets/audio/nostal-chest-reveal.wav" preload="auto" />
      <div className="scene-backdrop">
        <video className="scene-video" src="/nostal-background-loop.mp4" autoPlay muted loop playsInline />
      </div>
      <div className="scene-vignette" />

      <header className="nostal-brand">
        <img src="/nostal-logo.webp" alt="Nostal'Pick" />
        <div className="brand-subtitle">LE HASARD A DU GOÛT</div>
      </header>


      <section className="scene-controls">
        <div className="scene-kicker">SÉLECTIONNE TON UNIVERS</div>
        <div className="selector">
          <label className="maker-filter">Editeur
            <Dropdown value={maker} options={makers.map(item => ({ value: item, label: item }))} onChange={changeMaker} ariaLabel="Editeur" />
          </label>
          <label>Console
            <Dropdown value={safeConsole} options={consoles.map(item => ({ value: item, label: item }))} onChange={changeConsole} ariaLabel="Console" />
          </label>
          <div className="remaining"><strong>{remainingPool.length}</strong><span> / {pool.length} disponibles</span></div>
        </div>
      <button
        className="open-chroma-scene"
        type="button"
        disabled={!result || rolling}
        onClick={() => {
          try {
            const current = JSON.parse(localStorage.getItem("chroma-scene-layout-v1") || "{}");
            localStorage.setItem("chroma-scene-layout-v1", JSON.stringify({
              ...current,
              mode: "auto",
              console: result?.console || current.console || "NES"
            }));
          } catch {}
          window.location.assign("/chroma-scene/");
        }}
        title={result ? `Ouvrir Chroma Scene avec ${result.title}` : "Effectue un tirage pour ouvrir Chroma Scene"}
      >
        <span>✦</span> OUVRIR CHROMA SCENE
      </button>
      </section>

      <section className={`play-area phase-${phase}`}>
        <div className="stage-topline">
          <span className="status-pill">{phase === "shaking" ? "LE COFFRE S'AGITE…" : phase === "opening" ? "QU'EST-CE QUI SE CACHE ?" : revealed ? "TON PROCHAIN DÉFI !" : "PRÊT À TENTER TA CHANCE ?"}</span>
          <span className="stage-index">N° {String(history.length + (revealed ? 0 : 1)).padStart(3,"0")}</span>
        </div>
        <div className="chest-scene">
          <div className="light-burst" />
          <div className={`chest-art ${phase === "opening" || phase === "reveal" ? "chest-open" : ""}`} aria-label="Coffre magique">
            <img className="chest-closed" src="/chroma-chest-closed.webp" alt="" />
            <img className="chest-opened" src="/chroma-chest-open.webp" alt="" />
          </div>
          {result && (
            <div className={`prize ${revealed ? "prize-visible" : ""} ${phase === "shaking" ? "prize-tease" : ""}`}>
              <div className="prize-frame">
                <img src={result.cover} alt={`Jaquette de ${result.title}`} onError={event => { event.currentTarget.style.visibility = "hidden"; }} />
              </div>
              <div className="prize-name">{result.title}</div>
            </div>
          )}
          {phase === "shaking" && <div className="question-mark">?</div>}
        </div>
        <div className="result-caption">
          {revealed && result ? <>
            <span className="result-console">{result.maker} · {result.console}</span>
            <h2>{result.title}</h2>
            {result.releaseYear && <span className="result-year">SORTIE : {result.releaseYear}</span>}
            <p>Le hasard a choisi. À toi de jouer !</p>
          </> : <p>{phase === "shaking" ? "Quelque chose remue à l'intérieur…" : phase === "opening" ? "Le coffre révèle son secret !" : "Quel jeu culte vas-tu découvrir ?"}</p>}
        </div>
        <button className="draw-button" onClick={draw} disabled={rolling || remainingPool.length === 0}>
          <span>{rolling ? "OUVERTURE EN COURS…" : remainingPool.length === 0 ? "SÉLECTION ÉPUISÉE" : "OUVRIR LE COFFRE"}</span>
          {!rolling && remainingPool.length > 0 && <b>✦</b>}
        </button>
        <div className="helper">{remainingPool.length === 0 ? "Tous les jeux de cette sélection ont été tirés. Réinitialise pour recommencer." : "Chaque jeu tiré est retiré définitivement jusqu'au reset."}</div>
      </section>

      <div className="camera-space" aria-hidden="true" />

      <div className="nostal-utility-actions">
        {!historyOpen && (
          <button className="history-toggle" type="button" onClick={() => setHistoryOpen(true)} aria-label="Afficher l’historique">
            <span className="history-toggle-icon">◷</span> HISTORIQUE <b>{history.length}</b>
          </button>
        )}
        <a className="dashboard-toggle" href="/chroma/" aria-label="Retour au dashboard">
          <span aria-hidden="true">⌂</span> RETOUR DASHBOARD
        </a>
      </div>

      <aside className={`history-panel ${historyOpen ? "history-panel-open" : "history-panel-closed"}`} aria-hidden={!historyOpen} inert={!historyOpen}>
        <div className="history-panel-head">
          <div>
            <div className="panel-kicker">JOURNAL DE BORD</div>
            <h3>Les derniers picks</h3>
            <p>{history.length} jeu{history.length > 1 ? "x" : ""} tiré{history.length > 1 ? "s" : ""} au total</p>
          </div>
          <div className="history-head-actions">
          <div className="history-filter">
            <label htmlFor="history-console">CONSOLE</label>
            <Dropdown value={historyConsole} options={historyConsoles.map(item => ({ value: item, label: item }))} onChange={setHistoryConsole} className="custom-dropdown--compact" ariaLabel="Filtrer par console" />
          </div>
          <button className="history-close" type="button" onClick={() => setHistoryOpen(false)} aria-label="Masquer l’historique">✕</button>
          </div>
        </div>
        {visibleHistory.length ? (
          <div className="history-archive">
            {visibleHistory.map((game, index) => (
              <article className="archive-entry" key={`${game.id}-${game.drawnAt ?? index}`}>
                <div className="archive-cover"><img src={game.cover} alt="" onError={event => { event.currentTarget.style.visibility = "hidden"; }} /></div>
                <div className="archive-details">
                  <strong>{game.title}</strong>
                  <span>{game.maker} · {game.console}</span>
                  {game.releaseYear && <span className="archive-year">SORTIE : {game.releaseYear}</span>}
                  {getAverageRating(ratings, game.id) !== null && (
                    <span className="archive-rating">
                      NOTE CHAT : {getAverageRating(ratings, game.id).toFixed(1).replace(".", ",")} / 20
                    </span>
                  )}
                  <time>{game.drawnAt ? new Date(game.drawnAt).toLocaleString("fr-FR", {day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit"}) : "Date indisponible (ancien tirage)"}</time>
                </div>
              </article>
            ))}
          </div>
        ) : <p className="empty">{history.length ? "Aucun tirage pour cette console." : "Les jeux tirés apparaîtront ici."}</p>}
        <button className="reset-button" onClick={resetAllDraws} disabled={!drawnIds.length || rolling}>↻ RÉINITIALISER LES TIRAGES</button>
      </aside>

      <div className="scene-footer"><span>NOSTAL'PICK</span><i>✦</i><span>PRESS START TO REMEMBER</span></div>
    </main>
  );
}
