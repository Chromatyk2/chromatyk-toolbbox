import React, { useEffect, useRef, useState } from "react";
import "./radar.css";

const GENERATION_LIMITS = {
  "1g": 185,
  "2g": 106,
  "3g": 137,
  "4g": 107,
  "5g": 166,
  "6g": 75,
  "7g": 92,
  "8g": 98,
  "9g": 120,
};

const HISTORY_KEY = "chroma-pokeradar-history-v2";
const SCAN_DURATION = 2600;
const SILHOUETTE_DURATION = 1500;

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

function randomPokemon(generation) {
  const max = GENERATION_LIMITS[generation];
  return Math.floor(Math.random() * max) + 1;
}

export default function PokemonRadar() {
  const [phase, setPhase] = useState("idle");
  const [current, setCurrent] = useState(null);
  const [history, setHistory] = useState(loadHistory);
  const timers = useRef([]);
  const scanAudio = useRef(null);
  const foundAudio = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch (error) {
      console.warn("Impossible de sauvegarder l’historique PokéRadar", error);
    }
  }, [history]);

  useEffect(() => {
    const clearTimers = () => {
      timers.current.forEach(window.clearTimeout);
      timers.current = [];
    };

    const handleRadar = event => {
      const data = event?.detail?.data;
      const generation = typeof data?.generation === "string" ? data.generation.toLowerCase() : "";
      if (!GENERATION_LIMITS[generation]) {
        console.warn("PokéRadar : génération inconnue", data);
        return;
      }

      clearTimers();
      const id = randomPokemon(generation);
      const entry = { id, generation, date: new Date().toISOString() };
      setCurrent(entry);
      setPhase("scan");

      if (scanAudio.current) {
        scanAudio.current.currentTime = 0;
        scanAudio.current.volume = 0.35;
        scanAudio.current.play().catch(() => {});
      }

      timers.current.push(window.setTimeout(() => {
        setPhase("silhouette");
      }, SCAN_DURATION));

      timers.current.push(window.setTimeout(() => {
        setPhase("reveal");
        setHistory(items => [entry, ...items]);
        if (foundAudio.current) {
          foundAudio.current.currentTime = 0;
          foundAudio.current.volume = 0.4;
          foundAudio.current.play().catch(() => {});
        }
      }, SCAN_DURATION + SILHOUETTE_DURATION));
    };

    window.addEventListener("Radar", handleRadar);
    return () => {
      window.removeEventListener("Radar", handleRadar);
      clearTimers();
    };
  }, []);

  const spritePath = entry => `/sprites/${entry.generation}/${entry.id}.png`;

  return (
    <main className="radar-page radar-simple">
      <audio ref={scanAudio} src="/assets/audio/radar-scan.wav" preload="auto" />
      <audio ref={foundAudio} src="/assets/audio/pokemon-found.wav" preload="auto" />

      <section className="radar-simple-layout">
        <div className={`radar-simple-console phase-${phase}`} aria-live="polite">
          <div className="radar-simple-heading">
            <span className="radar-status-dot" />
            POKÉRADAR
            <small>{phase === "idle" ? "EN ATTENTE DU SIGNAL" : phase === "scan" ? "SCAN EN COURS" : phase === "silhouette" ? "SIGNATURE IDENTIFIÉE" : "POKÉMON DÉTECTÉ"}</small>
          </div>

          <div className="radar-simple-screen">
            <div className="radar-simple-grid" />
            <div className="radar-simple-orbit orbit-one" />
            <div className="radar-simple-orbit orbit-two" />
            <div className="radar-simple-orbit orbit-three" />
            <div className="radar-simple-sweep" />
            <div className="radar-simple-cross cross-horizontal" />
            <div className="radar-simple-cross cross-vertical" />

            {current && phase !== "idle" && (
              <img
                key={`${current.generation}-${current.id}-${phase}`}
                className={`radar-simple-pokemon ${phase === "silhouette" ? "is-silhouette" : "is-revealed"}`}
                src={spritePath(current)}
                alt={phase === "reveal" ? `Pokémon numéro ${current.id}` : "Silhouette du Pokémon détecté"}
                onError={event => { event.currentTarget.style.opacity = "0"; }}
              />
            )}

            {phase === "idle" && <div className="radar-simple-idle">EN ATTENTE</div>}
            {phase === "scan" && <div className="radar-simple-message">ANALYSE DE LA ZONE…</div>}
            {phase === "silhouette" && <div className="radar-simple-message">IDENTIFICATION…</div>}
            {phase === "reveal" && current && (
              <div className="radar-simple-reveal-label">SIGNAL CONFIRMÉ · {current.generation.toUpperCase()}</div>
            )}
          </div>

          {current && phase === "reveal" && (
            <div className="radar-simple-result">POKÉMON N° {String(current.id).padStart(3, "0")}</div>
          )}
        </div>

        <aside className="radar-simple-history">
          <header>
            <div>
              <span>JOURNAL DU DRESSEUR</span>
              <h2>Historique</h2>
            </div>
            <b>{history.length}</b>
          </header>
          <div className="radar-simple-history-list">
            {!history.length ? (
              <div className="radar-simple-history-empty">Les Pokémon détectés apparaîtront ici.</div>
            ) : history.map((entry, index) => (
              <div className="radar-simple-history-entry" key={`${entry.date}-${index}`}>
                <img src={spritePath(entry)} alt="" onError={event => { event.currentTarget.style.opacity = "0"; }} />
                <div>
                  <strong>N° {String(entry.id).padStart(3, "0")}</strong>
                  <small>{entry.generation.toUpperCase()} · {new Date(entry.date).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" })}</small>
                </div>
              </div>
            ))}
          </div>
        </aside>
      </section>
    </main>
  );
}
