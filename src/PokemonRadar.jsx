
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
            ? value.filter(
                item =>
                    item &&
                    Number.isInteger(item.id) &&
                    GENERATION_LIMITS[item.generation]
            )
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

    // Sauvegarde de l'historique
    useEffect(() => {
        try {
            localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
        } catch (error) {
            console.warn("Impossible de sauvegarder l'historique", error);
        }
    }, [history]);

    // Événement Twitchat
    useEffect(() => {
        const clearTimers = () => {
            timers.current.forEach(window.clearTimeout);
            timers.current = [];
        };

        window.addEventListener("Radar", (param) => {
            console.log(param.detail.data);

            const data = param.detail.data;
            const generation =
                typeof data?.generation === "string"
                    ? data.generation.toLowerCase()
                    : "";

            if (!GENERATION_LIMITS[generation]) {
                console.warn("PokéRadar : génération inconnue", data);
                return;
            }

            // Annule une éventuelle animation précédente
            clearTimers();

            // Sélection aléatoire du Pokémon
            const id = randomPokemon(generation);

            const entry = {
                id,
                generation,
                date: new Date().toISOString(),
            };

            setCurrent(entry);
            setPhase("scan");

            // Son du radar
            if (scanAudio.current) {
                scanAudio.current.currentTime = 0;
                scanAudio.current.volume = 0.35;
                scanAudio.current.play().catch(() => { });
            }

            // Apparition de la silhouette
            timers.current.push(
                window.setTimeout(() => {
                    setPhase("silhouette");
                }, SCAN_DURATION)
            );

            // Révélation du Pokémon
            timers.current.push(
                window.setTimeout(() => {
                    setPhase("reveal");

                    setHistory(items => [entry, ...items]);

                    if (foundAudio.current) {
                        foundAudio.current.currentTime = 0;
                        foundAudio.current.volume = 0.4;
                        foundAudio.current.play().catch(() => { });
                    }
                }, SCAN_DURATION + SILHOUETTE_DURATION)
            );
        });

        return () => {
            clearTimers();
            window.removeEventListener("Radar", arguments.callee);
        };
    }, []);

    const spritePath = entry =>
        `/sprites/${entry.generation}/${entry.id}.png`;

    const statusText = {
        idle: "EN ATTENTE DU SIGNAL",
        scan: "SCAN EN COURS",
        silhouette: "SIGNATURE IDENTIFIÉE",
        reveal: "POKÉMON DÉTECTÉ",
    };

    return (
        <main className="radar-page radar-simple">

            <audio
                ref={scanAudio}
                src="/assets/audio/radar-scan.wav"
                preload="auto"
            />

            <audio
                ref={foundAudio}
                src="/assets/audio/pokemon-found.wav"
                preload="auto"
            />

            <section className="radar-simple-layout">

                {/* RADAR */}
                <div className={`radar-simple-console phase-${phase}`}>

                    <div className="radar-simple-heading">
                        <span className="radar-status-dot" />
                        POKÉRADAR
                        <small>{statusText[phase]}</small>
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
                                className={`radar-simple-pokemon ${phase === "silhouette"
                                        ? "is-silhouette"
                                        : phase === "reveal"
                                            ? "is-revealed"
                                            : ""
                                    }`}
                                src={spritePath(current)}
                                alt={
                                    phase === "reveal"
                                        ? `Pokémon numéro ${current.id}`
                                        : "Silhouette du Pokémon détecté"
                                }
                                onError={event => {
                                    event.currentTarget.style.opacity = "0";
                                }}
                            />
                        )}

                        {phase === "idle" && (
                            <div className="radar-simple-idle">
                                EN ATTENTE
                            </div>
                        )}

                        {phase === "scan" && (
                            <div className="radar-simple-message">
                                ANALYSE DE LA ZONE…
                            </div>
                        )}

                        {phase === "silhouette" && (
                            <div className="radar-simple-message">
                                IDENTIFICATION…
                            </div>
                        )}

                        {phase === "reveal" && current && (
                            <div className="radar-simple-reveal-label">
                                SIGNAL CONFIRMÉ · {current.generation.toUpperCase()}
                            </div>
                        )}

                    </div>

                    {current && phase === "reveal" && (
                        <div className="radar-simple-result">
                            POKÉMON N° {String(current.id).padStart(3, "0")}
                        </div>
                    )}

                </div>

                {/* HISTORIQUE */}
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
                            <div className="radar-simple-history-empty">
                                Les Pokémon détectés apparaîtront ici.
                            </div>
                        ) : (
                            history.map((entry, index) => (
                                <div
                                    className="radar-simple-history-entry"
                                    key={`${entry.date}-${index}`}
                                >
                                    <img
                                        src={spritePath(entry)}
                                        alt=""
                                        onError={event => {
                                            event.currentTarget.style.opacity = "0";
                                        }}
                                    />

                                    <div>
                                        <strong>
                                            N° {String(entry.id).padStart(3, "0")}
                                        </strong>

                                        <small>
                                            {entry.generation.toUpperCase()} ·{" "}
                                            {new Date(entry.date).toLocaleString("fr-FR", {
                                                dateStyle: "short",
                                                timeStyle: "short",
                                            })}
                                        </small>
                                    </div>
                                </div>
                            ))
                        )}

                    </div>
                </aside>

            </section>
        </main>
    );
}
