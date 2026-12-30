import React, { Suspense, lazy } from "react";
import "./toolbox.css";

const NostalPick = lazy(() => import("./NostalPick.jsx"));
const PokemonRadar = lazy(() => import("./PokemonRadar.jsx"));
const ChromaScene = lazy(() => import("./ChromaScene.jsx"));

function Dashboard() {
  return <main className="dashboard">
    <header className="topbar">
      <a className="brand" href="/" aria-label="Chroma Toolbox accueil">
        <img src="/assets/chroma-logo.webp" alt="" />
        <span>CHROMA<span className="brand-light"> TOOLBOX</span></span>
      </a>
      <div className="topbar-right"><span className="status-dot"/> STREAMER KIT <b>v1.0</b></div>
    </header>

    <section className="hero">
      <div className="hero-copy">
        <div className="eyebrow"><span/> TON QG DE STREAM</div>
        <h1>CHROMA<br/><em>TOOLBOX</em><span className="spark">✳</span></h1>
        <p>Tout ton univers de stream, réuni au même endroit.</p>
        <a className="jump" href="#tools">EXPLORER LES OUTILS <span>↓</span></a>
      </div>
      <div className="hero-art">
        <div className="pink-orbit orbit-one"/><div className="pink-orbit orbit-two"/>
        <img src="/assets/beudy.webp" alt="Beudy, la mascotte Chroma"/>
        <div className="beudy-tag">BEUDY APPROUVE <span>♥</span></div>
      </div>
      <div className="hero-sticker">STREAM<br/>SMART<br/><b>✦</b></div>
    </section>

    <section className="tools-section" id="tools">
      <div className="section-heading">
        <div><div className="eyebrow"><span/> LA BOÎTE À OUTILS</div><h2>TES OUTILS<span>.</span></h2></div>
        <p>Des petits outils bien pratiques<br/>pour faire vivre le stream.</p>
      </div>
      <div className="tool-grid">
        <a className="tool-card featured" href="/nostal-pick/">
          <div className="card-top"><span className="tool-number">01 / MINI-JEU</span><span className="arrow">↗</span></div>
          <div className="tool-visual chest-visual"><img src="/chroma-chest-closed.webp" alt="Coffre Nostal'Pick"/></div>
          <div className="card-bottom"><div><h3>NOSTAL’PICK</h3><p>Le coffre à souvenirs vidéoludiques.</p></div><span className="launch">OUVRIR ↗</span></div>
        </a>
        <a className="tool-card featured radar-tool-card" href="/pokemon-radar/">
          <div className="card-top"><span className="tool-number">02 / POKÉMON</span><span className="arrow">↗</span></div>
          <div className="radar-card-art"><div className="mini-radar"><i/><i/><i/></div><span>SCAN<br/>YOUR<br/>POKÉMON</span></div>
          <div className="card-bottom"><div><h3>POKÉRADAR</h3><p>Détecte un Pokémon au hasard.</p></div><span className="launch">OUVRIR ↗</span></div>
        </a>
        <a className="tool-card featured" href="/chroma-scene/">
          <div className="card-top"><span className="tool-number">03 / OBS SCENE</span><span className="arrow">↗</span></div>
          <div className="scene-card-art"><div className="scene-card-screen"/><div className="scene-card-side"><i/><i/></div></div>
          <div className="card-bottom"><div><h3>CHROMA SCENE</h3><p>Ta scène de jeu rétro pour OBS.</p></div><span className="launch">OUVRIR ↗</span></div>
        </a>
      </div>
    </section>
    <footer><span>© CHROMATYK · CHROMA TOOLBOX</span><img src="/assets/donate.webp" alt="Donate"/></footer>
  </main>;
}

export default function App() {
  const path = window.location.pathname;
  if (path.startsWith("/nostal-pick")) return <><a className="toolbox-back" href="/">← RETOUR AU DASHBOARD</a><Suspense fallback={<div className="loading">OUVERTURE DU COFFRE…</div>}><NostalPick/></Suspense></>;
  if (path.startsWith("/pokemon-radar")) return <Suspense fallback={<div className="loading">INITIALISATION DU RADAR…</div>}><PokemonRadar/></Suspense>;
  if (path.startsWith("/chroma-scene")) return <Suspense fallback={<div className="loading">PRÉPARATION DE LA SCÈNE…</div>}><ChromaScene/></Suspense>;
  return <Dashboard/>;
}
