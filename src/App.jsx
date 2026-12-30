import React, { Suspense, lazy, useState } from "react";
import "./toolbox.css";

const NostalPick = lazy(() => import("./NostalPick.jsx"));
const PokemonRadar = lazy(() => import("./PokemonRadar.jsx"));
const ChromaScene = lazy(() => import("./ChromaScene.jsx"));
const CHROMA_PASSWORD = "chromatyk2295";

function Portal() {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(false);
  function unlock(event) {
    event.preventDefault();
    if (password === CHROMA_PASSWORD) {
      sessionStorage.setItem("chroma-toolbox-unlocked", "1");
      window.location.href = "/chroma/";
    } else setError(true);
  }
  return <main className="portal">
    <div className="portal-kicker">TON ESPACE, TON UNIVERS</div>
    <h1>Bienvenue <span>!</span></h1>
    <p className="portal-subtitle">Tu vas où aujourd’hui ?</p>
    <div className="portal-choices">
      <a className="portal-choice zoukerie-choice" href="/zoukerie/">
        <span className="portal-emoji">🍻</span><span className="portal-choice-name">LA ZOUKERIE</span>
        <span className="portal-choice-desc">Blindtests, fléchettes & soirées entre potes</span>
        <span className="portal-enter">ENTRER ↗</span>
      </a>
      <button className="portal-choice chroma-choice" onClick={() => {setShowPassword(true);setError(false);}}>
        <span className="portal-emoji">🎮</span><span className="portal-choice-name">CHROMA TOOLBOX</span>
        <span className="portal-choice-desc">Tes outils de stream et ton univers gaming</span>
        <span className="portal-enter">ENTRER ↗</span>
      </button>
    </div>
    {showPassword && <div className="portal-modal-backdrop" onClick={() => setShowPassword(false)}>
      <form className="portal-modal" onSubmit={unlock} onClick={e => e.stopPropagation()}>
        <button type="button" className="portal-close" aria-label="Fermer" onClick={() => setShowPassword(false)}>×</button>
        <span className="portal-modal-icon">🔒</span><h2>Accès Chroma</h2>
        <p>Entre le mot de passe pour continuer.</p>
        <input autoFocus type="password" value={password} onChange={e => {setPassword(e.target.value);setError(false);}} placeholder="Mot de passe" />
        {error && <span className="portal-error">Mot de passe incorrect.</span>}
        <button className="portal-submit" type="submit">DÉVERROUILLER</button>
      </form>
    </div>}
    <footer className="portal-footer">FAIT AVEC ♥ PAR CHROMATYK</footer>
  </main>;
}

function ZoukerieHome() {
  return <main className="zoukerie-home"><a href="/" className="zoukerie-back">← CHANGER D’UNIVERS</a><div className="zoukerie-content"><span>🍻 🎯 🎵</span><h1>LA ZOUKERIE</h1><p>Le QG des blindtests, des fléchettes et des soirées entre potes.</p><small>LES OUTILS ARRIVENT BIENTÔT</small></div></main>;
}

function Dashboard() {
  return <main className="dashboard">
    <a className="universe-back" href="/">← UNIVERS</a>
    <header className="topbar"><a className="brand" href="/" aria-label="Chroma Toolbox accueil"><img src="/assets/chroma-logo.webp" alt=""/><span>CHROMA<span className="brand-light"> TOOLBOX</span></span></a><div className="topbar-right"><span className="status-dot"/> STREAMER KIT <b>v1.0</b></div></header>
    <section className="hero"><div className="hero-copy"><div className="eyebrow"><span/> TON QG DE STREAM</div><h1>CHROMA<br/><em>TOOLBOX</em><span className="spark">✳</span></h1><p>Tout ton univers de stream, réuni au même endroit.</p><a className="jump" href="#tools">EXPLORER LES OUTILS <span>↓</span></a></div><div className="hero-art"><div className="pink-orbit orbit-one"/><div className="pink-orbit orbit-two"/><img src="/assets/beudy.webp" alt="Beudy, la mascotte Chroma"/><div className="beudy-tag">BEUDY APPROUVE <span>♥</span></div></div><div className="hero-sticker">STREAM<br/>SMART<br/><b>✦</b></div></section>
    <section className="tools-section" id="tools"><div className="section-heading"><div><div className="eyebrow"><span/> LA BOÎTE À OUTILS</div><h2>TES OUTILS<span>.</span></h2></div><p>Des petits outils bien pratiques<br/>pour faire vivre le stream.</p></div><div className="tool-grid">
      <a className="tool-card featured" href="/nostal-pick/"><div className="card-top"><span className="tool-number">01 / MINI-JEU</span><span className="arrow">↗</span></div><div className="tool-visual chest-visual"><img src="/chroma-chest-closed.webp" alt="Coffre Nostal'Pick"/></div><div className="card-bottom"><div><h3>NOSTAL’PICK</h3><p>Le coffre à souvenirs vidéoludiques.</p></div><span className="launch">OUVRIR ↗</span></div></a>
      <a className="tool-card featured radar-tool-card" href="/pokemon-radar/"><div className="card-top"><span className="tool-number">02 / POKÉMON</span><span className="arrow">↗</span></div><div className="radar-card-art"><div className="mini-radar"><i/><i/><i/></div><span>SCAN<br/>YOUR<br/>POKÉMON</span></div><div className="card-bottom"><div><h3>POKÉRADAR</h3><p>Détecte un Pokémon au hasard.</p></div><span className="launch">OUVRIR ↗</span></div></a>
      <a className="tool-card featured" href="/chroma-scene/"><div className="card-top"><span className="tool-number">03 / OBS SCENE</span><span className="arrow">↗</span></div><div className="scene-card-art"><div className="scene-card-screen"/><div className="scene-card-side"><i/><i/></div></div><div className="card-bottom"><div><h3>CHROMA SCENE</h3><p>Ta scène de jeu rétro pour OBS.</p></div><span className="launch">OUVRIR ↗</span></div></a>
    </div></section><footer><span>© CHROMATYK · CHROMA TOOLBOX</span><img src="/assets/donate.webp" alt="Donate"/></footer>
  </main>;
}

export default function App() {
  const path = window.location.pathname;
  const unlocked = sessionStorage.getItem("chroma-toolbox-unlocked") === "1";
  if (path.startsWith("/nostal-pick") || path.startsWith("/pokemon-radar") || path.startsWith("/chroma-scene") || path.startsWith("/chroma")) {
    if (!unlocked) return <Portal/>;
    if (path.startsWith("/nostal-pick")) return <Suspense fallback={<div className="loading">OUVERTURE DU COFFRE…</div>}><NostalPick/></Suspense>;
    if (path.startsWith("/pokemon-radar")) return <Suspense fallback={<div className="loading">INITIALISATION DU RADAR…</div>}><PokemonRadar/></Suspense>;
    if (path.startsWith("/chroma-scene")) return <Suspense fallback={<div className="loading">PRÉPARATION DE LA SCÈNE…</div>}><ChromaScene/></Suspense>;
    return <Dashboard/>;
  }
  if (path.startsWith("/zoukerie")) return <ZoukerieHome/>;
  if (path === "/") return <Portal/>;
  return <Portal/>;
}
