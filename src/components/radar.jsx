import { useEffect, useRef, useState } from "react";

const SCAN_DURATION = 2600;
const SILHOUETTE_DURATION = 1500;

export default function PokemonRadar({ trigger, pokemonImage, generation, pokemonNumber, onReveal }) {
  const [phase, setPhase] = useState("idle");
  const timers = useRef([]);
  const scanAudio = useRef(null);
  const foundAudio = useRef(null);

  useEffect(() => {
    if (!trigger || !pokemonImage) return;

    timers.current.forEach(clearTimeout);
    timers.current = [];
    setPhase("scan");

    if (scanAudio.current) {
      scanAudio.current.currentTime = 0;
      scanAudio.current.play().catch(() => {});
    }

    timers.current.push(setTimeout(() => setPhase("silhouette"), SCAN_DURATION));
    timers.current.push(setTimeout(() => {
      setPhase("reveal");
      onReveal?.();
      if (foundAudio.current) {
        foundAudio.current.currentTime = 0;
        foundAudio.current.play().catch(() => {});
      }
    }, SCAN_DURATION + SILHOUETTE_DURATION));

    return () => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
    };
  }, [trigger, pokemonImage, onReveal]);

  return (
    <div className={`radar-layout radar-simple-layout ${phase === "scan" ? "is-scanning" : ""}`}>
      <audio ref={scanAudio} src="/assets/audio/radar-scan.wav" preload="auto" />
      <audio ref={foundAudio} src="/assets/audio/pokemon-found.wav" preload="auto" />

      <section className={`radar-console ${phase === "scan" ? "is-scanning" : ""} ${phase === "reveal" ? "has-result" : ""}`}>
        <div className="radar-console-top">
          <span><i /> POKÉDEX · RADAR DE TERRAIN</span>
          <span>{generation ? generation.toUpperCase() : "EN ATTENTE"}</span>
        </div>
        <div className="radar-screen">
          <div className="radar-grid-lines" />
          <div className="radar-ring ring-a" /><div className="radar-ring ring-b" /><div className="radar-ring ring-c" />
          <div className="radar-cross cross-h" /><div className="radar-cross cross-v" />
          <div className="radar-sweep" />
          <span className="radar-blip blip-one" /><span className="radar-blip blip-two" /><span className="radar-blip blip-three" />
          {phase !== "idle" && pokemonImage && (
            <div className={`pokemon-reveal radar-pokemon-stage ${phase}`}>
              <img
                src={pokemonImage}
                alt={phase === "reveal" ? `Pokémon numéro ${pokemonNumber}` : "Silhouette du Pokémon"}
                className={phase === "silhouette" ? "radar-silhouette" : ""}
                onError={event => { event.currentTarget.style.visibility = "hidden"; console.error("Sprite introuvable :", pokemonImage); }}
              />
              <span>{phase === "scan" ? "ANALYSE DU SIGNAL" : phase === "silhouette" ? "SIGNATURE IDENTIFIÉE" : "POKÉMON DÉTECTÉ"}</span>
            </div>
          )}
          {phase === "idle" && <div className="radar-center-mark">EN ATTENTE DU SIGNAL</div>}
          {phase === "scan" && <div className="radar-center-mark">RECHERCHE…</div>}
        </div>
        <div className="radar-console-bottom">
          <span>SCAN AUTOMATIQUE TWITCHAT</span>
          <span className="radar-live">{phase === "idle" ? "EN ATTENTE" : phase === "scan" ? "RECHERCHE EN COURS" : phase === "silhouette" ? "SIGNAL IDENTIFIÉ" : "POKÉMON REPÉRÉ !"}</span>
        </div>
        {phase === "reveal" && <div className="radar-result-number">POKÉMON N° {String(pokemonNumber).padStart(3, "0")}</div>}
      </section>
    </div>
  );
}
