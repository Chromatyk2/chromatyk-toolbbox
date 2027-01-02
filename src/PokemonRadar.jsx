import { useCallback, useEffect, useState } from "react";
import PokemonRadarAnimation from "./components/radar";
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

function loadHistory() {
  try {
    const value = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
    return Array.isArray(value) ? value.filter(item => item && Number.isInteger(item.id) && GENERATION_LIMITS[item.generation]) : [];
  } catch {
    return [];
  }
}

export default function PokemonRadar() {
  const [pokemonImage, setPokemonImage] = useState(null);
  const [pokemonNumber, setPokemonNumber] = useState(null);
  const [generation, setGeneration] = useState(null);
  const [scanId, setScanId] = useState(0);
  const [history, setHistory] = useState(loadHistory);

  useEffect(() => {
    try { localStorage.setItem(HISTORY_KEY, JSON.stringify(history)); } catch (error) { console.warn("Historique non sauvegardé", error); }
  }, [history]);

  const addToHistory = useCallback(() => {
    if (!pokemonNumber || !generation) return;
    const entry = { id: pokemonNumber, generation, date: new Date().toISOString() };
    setHistory(items => [entry, ...items].slice(0, 100));
  }, [pokemonNumber, generation]);

  useEffect(() => {
    const handleRadar = (param) => {
      let data = param.detail?.data;
      if (typeof data === "string") {
        try { data = JSON.parse(data); }
        catch (error) { console.error("JSON Radar invalide :", error); return; }
      }
      if (!data) { console.error("Données Radar manquantes."); return; }

      const gen = String(data.generation ?? data.gen ?? "").toLowerCase();
      const max = GENERATION_LIMITS[gen];
      if (!max) { console.error("Génération inconnue :", gen, data); return; }

      const number = Math.floor(Math.random() * max) + 1;
        const imagePath = `/sprites/${gen}/Pokemon (${number}).png`;
      console.log("Génération :", gen);
      console.log("Pokémon tiré :", number);
      console.log("Sprite :", imagePath);

      setGeneration(gen);
      setPokemonNumber(number);
      setPokemonImage(imagePath);
      setScanId(id => id + 1);
    };

    window.addEventListener("Radar", handleRadar);
    console.log("PokéRadar : écoute de l'événement Radar active.");
    return () => window.removeEventListener("Radar", handleRadar);
  }, []);

  return (
    <main className="radar-page radar-event-page">
      <div className="radar-event-content">
        <PokemonRadarAnimation
          trigger={scanId}
          pokemonImage={pokemonImage}
          generation={generation}
          pokemonNumber={pokemonNumber}
          onReveal={addToHistory}
        />
        <aside className="radar-event-history">
          <div className="radar-event-history-heading">
            <span>JOURNAL DU DRESSEUR</span>
            <strong>Historique <b>{history.length}</b></strong>
          </div>
          <div className="radar-event-history-list">
            {!history.length ? <p className="radar-event-empty">Les Pokémon détectés apparaîtront ici.</p> : history.map((entry, index) => (
              <div className="radar-event-entry" key={`${entry.date}-${index}`}>
                <img src={`/sprites/${entry.generation}/Pokemon (${entry.id}).png`} alt="" onError={event => { event.currentTarget.style.visibility = "hidden"; }} />
                <div><strong>N° {String(entry.id).padStart(3, "0")}</strong><small>{entry.generation.toUpperCase()} · {new Date(entry.date).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" })}</small></div>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </main>
  );
}
