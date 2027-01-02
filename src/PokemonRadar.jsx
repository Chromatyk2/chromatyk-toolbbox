import React, { useEffect, useRef, useState } from "react";
import "./radar.css";

const GENERATION_RANGES = {
  "1g": [1, 151],
  "2g": [152, 251],
  "3g": [252, 386],
  "4g": [387, 493],
  "5g": [494, 649],
  "6g": [650, 721],
  "7g": [722, 809],
  "8g": [810, 905],
  "9g": [906, 1025],
};

function normalizeGeneration(value) {
  if (value === null || value === undefined) return null;
  const raw = String(value).trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const compact = raw.replace(/[\s._-]/g, "");

  const aliases = {
    "1": "1g", "1g": "1g", "gen1": "1g", "generation1": "1g", "generation1g": "1g", "premieregeneration": "1g", "1eregeneration": "1g", "1eregeneration": "1g", "kanto": "1g",
    "2": "2g", "2g": "2g", "gen2": "2g", "generation2": "2g", "deuxiemegeneration": "2g", "2emegeneration": "2g", "johto": "2g",
    "3": "3g", "3g": "3g", "gen3": "3g", "generation3": "3g", "troisiemegeneration": "3g", "3emegeneration": "3g", "hoenn": "3g",
    "4": "4g", "4g": "4g", "gen4": "4g", "generation4": "4g", "quatriemegeneration": "4g", "4emegeneration": "4g", "sinnoh": "4g",
    "5": "5g", "5g": "5g", "gen5": "5g", "generation5": "5g", "cinquiemegeneration": "5g", "5emegeneration": "5g", "unys": "5g",
    "6": "6g", "6g": "6g", "gen6": "6g", "generation6": "6g", "sixiemegeneration": "6g", "6emegeneration": "6g", "kalos": "6g",
    "7": "7g", "7g": "7g", "gen7": "7g", "generation7": "7g", "septiemegeneration": "7g", "7emegeneration": "7g", "alola": "7g",
    "8": "8g", "8g": "8g", "gen8": "8g", "generation8": "8g", "huitiemegeneration": "8g", "8emegeneration": "8g", "galar": "8g",
    "9": "9g", "9g": "9g", "gen9": "9g", "generation9": "9g", "neuviemegeneration": "9g", "9emegeneration": "9g", "paldea": "9g",
  };
  return aliases[compact] || aliases[raw] || null;
}

const HISTORY_KEY = "chroma-pokeradar-history-v1";
const SCAN_DURATION = 3200;
const SILHOUETTE_DURATION = 1900;

function loadHistory() {
  try {
    const value = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
    return Array.isArray(value)
      ? value.filter(item =>
          item &&
          Number.isInteger(item.id) &&
          GENERATION_RANGES[item.generation]
        )
      : [];
  } catch {
    return [];
  }
}

function chooseUnusedPokemon(generation, history) {
  const [first, last] = GENERATION_RANGES[generation];
  const used = new Set(
    history
      .filter(item => item.generation === generation)
      .map(item => item.id)
  );
  const available = [];

  for (let id = first; id <= last; id += 1) {
    if (!used.has(id)) available.push(id);
  }

  if (!available.length) return null;
  return available[Math.floor(Math.random() * available.length)];
}

function spritePath(entry) {
  return `/sprites/${entry.generation}/Pokemon (${entry.id}).png`;
}

export default function PokemonRadar() {
  const [phase, setPhase] = useState("idle");
  const [current, setCurrent] = useState(null);
  const [history, setHistory] = useState(loadHistory);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const timers = useRef([]);
  const phaseRef = useRef("idle");
  const historyRef = useRef(history);
  const scanAudio = useRef(null);
  const foundAudio = useRef(null);

  useEffect(() => {
    historyRef.current = history;
  }, [history]);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch (error) {
      console.warn("Impossible de sauvegarder l'historique", error);
    }
  }, [history]);

  function clearTimers() {
    timers.current.forEach(window.clearTimeout);
    timers.current = [];
  }

  function playAudio(audioRef, volume) {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = 0;
    audio.volume = volume;
    audio.play().catch(() => {});
  }

  function launchScan(generation) {
    // Verrou synchrone : deux événements Radar rapprochés ne peuvent pas
    // réserver le même Pokémon avant le prochain rendu React.
    if (phaseRef.current === "scan" || phaseRef.current === "silhouette") return;

    if (!GENERATION_RANGES[generation]) {
      console.warn("PokéRadar : génération inconnue", generation);
      return;
    }

    const id = chooseUnusedPokemon(generation, historyRef.current);
    if (id === null) {
      console.warn(`PokéRadar : tous les Pokémon de ${generation} ont déjà été tirés.`);
      return;
    }

    clearTimers();

    const entry = {
      id,
      generation,
      date: new Date().toISOString(),
    };

    // Réservation immédiate et persistante : le Pokémon est exclu dès
    // le lancement du scan, pas seulement après la fin de l'animation.
    const nextHistory = [entry, ...historyRef.current];
    historyRef.current = nextHistory;
    setHistory(nextHistory);

    phaseRef.current = "scan";
    setCurrent(entry);
    setPhase("scan");
    playAudio(scanAudio, 0.25);

    timers.current.push(window.setTimeout(() => {
      phaseRef.current = "silhouette";
      setPhase("silhouette");
    }, SCAN_DURATION));

    timers.current.push(window.setTimeout(() => {
      phaseRef.current = "reveal";
      setPhase("reveal");
      playAudio(foundAudio, 0.25);
    }, SCAN_DURATION + SILHOUETTE_DURATION));
  }

  // Twitchat : l'événement Radar lance toute la séquence.
  useEffect(() => {
    const handleRadar = param => {
      let data = param.detail?.data;

      if (typeof data === "string") {
        try {
          data = JSON.parse(data);
        } catch (error) {
          console.error("JSON Radar invalide :", error);
          return;
        }
      }

      const rawGeneration =
        data?.generation ??
        data?.gen ??
        data?.generationId ??
        data?.generation_id ??
        data?.region ??
        (typeof data === "string" || typeof data === "number" ? data : null);
      const generation = normalizeGeneration(rawGeneration);
      console.log("Événement Radar reçu :", data, "→ génération normalisée :", generation);
      if (!generation) {
        console.warn("PokéRadar : génération absente ou non reconnue dans le payload Radar.", data);
        return;
      }
      launchScan(generation);
    };

    window.addEventListener("Radar", handleRadar);
    return () => window.removeEventListener("Radar", handleRadar);
  }, []);

  useEffect(() => () => clearTimers(), []);

  function resetHistory() {
    clearTimers();
    phaseRef.current = "idle";
    historyRef.current = [];
    setHistory([]);
    setCurrent(null);
    setPhase("idle");
    try {
      localStorage.removeItem(HISTORY_KEY);
    } catch (error) {
      console.warn("Impossible de vider l'historique", error);
    }
    setResetConfirmOpen(false);
  }

  const phaseText = {
    idle: "EN ATTENTE DU SIGNAL",
    scan: "BALAYAGE DE LA ZONE",
    silhouette: "SIGNATURE DÉTECTÉE",
    reveal: "POKÉMON IDENTIFIÉ",
  };

  return (
    <main className="radar-page">
      <audio ref={scanAudio} src="/assets/audio/radar-scan.wav" preload="auto" />
      <audio ref={foundAudio} src="/assets/audio/pokemon-found.wav" preload="auto" />

      <section className="radar-workspace">
        <div className={`radar-console phase-${phase}`}>
          <div className="radar-screen">
            <div className="radar-screen-glow" />
            <div className="radar-grid-lines" />
            <div className="radar-ring ring-a" />
            <div className="radar-ring ring-b" />
            <div className="radar-ring ring-c" />
            <div className="radar-cross cross-h" />
            <div className="radar-cross cross-v" />
            <div className="radar-sweep" />
            <span className="radar-blip blip-one" />
            <span className="radar-blip blip-two" />
            <span className="radar-blip blip-three" />
            <span className="radar-blip blip-four" />

            {current && (phase === "silhouette" || phase === "reveal") && (
              <div className={`pokemon-reveal ${phase === "silhouette" ? "pokemon-silhouette" : "pokemon-full-reveal"}`}>
                <img
                  src={spritePath(current)}
                  alt={phase === "reveal" ? `Pokémon numéro ${current.id}` : "Silhouette détectée"}
                  onError={event => {
                    event.currentTarget.style.visibility = "hidden";
                    console.error("Sprite introuvable :", spritePath(current));
                  }}
                />
                {phase === "reveal" && <span>SIGNAL IDENTIFIÉ</span>}
              </div>
            )}

            <div className={`radar-center-mark ${phase === "silhouette" || phase === "reveal" ? "mark-hidden" : ""}`}>
              {phaseText[phase]}
            </div>
            <div className="radar-coordinates radar-coordinates-top">CHROMATYK · POKÉRADAR</div>
            <div className="radar-coordinates radar-coordinates-bottom">
              {current ? current.generation.toUpperCase() : "9 GÉNÉRATIONS"}
              {phase === "reveal" && current ? ` · N° ${String(current.id).padStart(3, "0")}` : ""}
            </div>
          </div>
        </div>

        <aside className="radar-history">
          <div className="radar-history-header">
            <div>
              <span className="radar-history-kicker">JOURNAL DES RENCONTRES</span>
              <h2>HISTORIQUE <span>{history.length}</span></h2>
            </div>
            <button
              type="button"
              className="radar-reset-button"
              onClick={() => setResetConfirmOpen(true)}
              disabled={!history.length}
            >
              <span aria-hidden="true">↺</span> RESET
            </button>
          </div>

          <div className="radar-history-list">
            {!history.length ? (
              <div className="radar-history-empty">
                <span>◉</span>
                <b>Aucune rencontre</b>
                <small>Les Pokémon détectés apparaîtront ici.</small>
              </div>
            ) : (
              history.map((entry, index) => (
                <div className="radar-history-entry" key={`${entry.generation}-${entry.id}`}>
                  <img
                    src={spritePath(entry)}
                    alt=""
                    onError={event => { event.currentTarget.style.visibility = "hidden"; }}
                  />
                  <div className="radar-history-entry-info">
                    <b>{entry.generation.toUpperCase()} · N° {String(entry.id).padStart(3, "0")}</b>
                    <small>
                      {new Date(entry.date).toLocaleString("fr-FR", {
                        dateStyle: "short",
                        timeStyle: "short",
                      })}
                    </small>
                  </div>
                  <span className="radar-history-index">#{String(history.length - index).padStart(3, "0")}</span>
                </div>
              ))
            )}
          </div>

          <div className="radar-history-foot">
            <span className="radar-history-status-dot" />
            DOUBLONS BLOQUÉS · SAUVEGARDE AUTOMATIQUE
          </div>
        </aside>
      </section>

      {resetConfirmOpen && (
        <div className="radar-confirm-backdrop" onClick={() => setResetConfirmOpen(false)}>
          <section
            className="radar-confirm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="radar-confirm-title"
            onClick={event => event.stopPropagation()}
          >
            <div className="radar-confirm-kicker">RÉINITIALISATION</div>
            <h2 id="radar-confirm-title">VIDER L’HISTORIQUE ?</h2>
            <p>
              Les {history.length} rencontres seront supprimées. Tous les Pokémon
              pourront ensuite être tirés à nouveau.
            </p>
            <div className="radar-confirm-actions">
              <button type="button" onClick={() => setResetConfirmOpen(false)}>ANNULER</button>
              <button type="button" className="radar-confirm-danger" onClick={resetHistory}>
                CONFIRMER
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
