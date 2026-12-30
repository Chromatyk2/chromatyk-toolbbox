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
  return <main className="zouk-page">
    <nav className="zouk-nav">
      <a className="zouk-nav-logo" href="/zoukerie/"><img src="/assets/la-zoukerie-logo.png" alt="La Zoukerie"/><span>la zoukerie</span></a>
      <div className="zouk-nav-links"><a href="#activites">Nos activités</a><a href="#esprit">L’esprit Zoukerie</a></div>
      <a href="/" className="zouk-back">Changer d’univers <span>↗</span></a>
    </nav>
    <section className="zouk-welcome">
      <div className="zouk-welcome-copy">
        <span className="zouk-pill">✦ BIENVENUE À LA MAISON ✦</span>
        <h1>Les soirées<br/>qui font du <em>bien.</em></h1>
        <p>Un peu de musique, quelques fléchettes, une bonne bière… et surtout les copains. Installe-toi, t’es chez toi.</p>
        <a className="zouk-main-link" href="#activites">On fait quoi ce soir ? <span>↓</span></a>
      </div>
      <div className="zouk-welcome-art">
        <div className="zouk-sun"></div><span className="zouk-doodle doodle-one">✳</span><span className="zouk-doodle doodle-two">♫</span>
        <div className="zouk-logo-frame"><img src="/assets/la-zoukerie-logo.png" alt="Logo illustré La Zoukerie"/></div>
        <span className="zouk-note">ENTRE POTES<br/>C’EST ENCORE MIEUX ♥</span>
      </div>
      <div className="zouk-wave"></div>
    </section>
    <section className="zouk-activities" id="activites">
      <div className="zouk-heading"><div><span className="zouk-overline">LE PROGRAMME</span><h2>À chacun son <em>petit plaisir</em></h2></div><p>Choisis ton activité,<br/>on s’occupe de l’ambiance.</p></div>
      <div className="zouk-activity-grid">
        <a href="/zoukerie/blindtest/" className="zouk-activity music-card"><div className="zouk-activity-top"><span>01 — À L’OREILLE</span><span className="zouk-mini-icon">♫</span></div><div className="zouk-illustration music-illustration"><span className="zouk-disc disc-one"></span><span className="zouk-disc disc-two"></span><span className="zouk-mic">🎤</span><i>♪</i><b>♫</b></div><h3>Blindtest</h3><p>Les intros cultes, les refrains qu’on hurle et les réponses données beaucoup trop vite.</p><span className="zouk-coming">Ouvrir le carnet de scores ↗</span></a>
        <article className="zouk-activity darts-card"><div className="zouk-activity-top"><span>02 — À LA CIBLE</span><span className="zouk-mini-icon">✳</span></div><div className="zouk-illustration darts-illustration"><div className="zouk-board"><i></i><b>🎯</b></div><span className="zouk-dart dart-a">➤</span><span className="zouk-dart dart-b">➤</span></div><h3>Fléchettes</h3><p>Un peu d’adresse, beaucoup de mauvaise foi et toujours une revanche à prendre.</p><span className="zouk-coming">La cible se prépare</span></article>
        <article className="zouk-activity chill-card"><div className="zouk-activity-top"><span>03 — TRANQUILLOU</span><span className="zouk-mini-icon">☼</span></div><div className="zouk-illustration chill-illustration"><span className="zouk-beer">🍺</span><span className="zouk-stars">✦ ✧ ✦</span><span className="zouk-heart">♥</span></div><h3>Le coin chill</h3><p>Des jeux, des petits défis et de quoi faire durer les soirées entre amis.</p><span className="zouk-coming">Installe-toi, ça arrive</span></article>
      </div>
    </section>
    <section className="zouk-manifesto" id="esprit"><span>🍻</span><div><span className="zouk-overline">LA PHILOSOPHIE MAISON</span><h2>Pas besoin d’occasion.<br/><em>Juste d’être ensemble.</em></h2></div><p>De la bonne humeur, des classiques musicaux et des souvenirs à fabriquer. Bienvenue dans la Zoukerie.</p></section>
    <footer className="zouk-footer"><span>LA ZOUKERIE</span><span>FAIT AVEC ♥ POUR LES COPAINS</span><a href="/">Retour au portail ↑</a></footer>
  </main>;
}


function BlindtestPage() {
  const KEY = "la-zoukerie-blindtests-v1";
  const [sessions, setSessions] = useState(() => { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; } });
  const [activeId, setActiveId] = useState(null);
  const [creating, setCreating] = useState(false);
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0,10));
  const [roundCount, setRoundCount] = useState(2);
  const [participantsText, setParticipantsText] = useState("");
  const [themes, setThemes] = useState(["","",]);
  const active = sessions.find(s => s.id === activeId);
  function persist(next) { setSessions(next); localStorage.setItem(KEY, JSON.stringify(next)); }
  function createSession(e) {
    e.preventDefault();
    const people = participantsText.split(/[,;\n]/).map(x=>x.trim()).filter(Boolean);
    if (!people.length) return;
    const rounds = Array.from({length:roundCount},(_,i)=>({theme:themes[i]||"",scores:{}}));
    const item = {id:Date.now().toString(),title:title.trim()||"Blindtest",date,participants:people.map((name,i)=>({id:`p${i}-${Date.now()}`,name})),rounds,createdAt:Date.now()};
    persist([item,...sessions]); setActiveId(item.id); setCreating(false); setTitle(""); setParticipantsText(""); setThemes(["","",""]);
  }
  function updateActive(patch) { persist(sessions.map(s=>s.id===activeId?{...s,...patch}:s)); }
  function updateTheme(index,value) { updateActive({rounds:active.rounds.map((r,i)=>i===index?{...r,theme:value}:r)}); }
  function updateScore(roundIndex,personId,value) {
    const score = value === "" ? "" : Math.max(0, Number(value)||0);
    updateActive({rounds:active.rounds.map((r,i)=>i===roundIndex?{...r,scores:{...r.scores,[personId]:score}}:r)});
  }
  function total(personId) { return active.rounds.reduce((sum,r)=>sum+(Number(r.scores[personId])||0),0); }
  function deleteSession(id) { if(window.confirm("Supprimer ce blindtest et tous ses scores ?")) { persist(sessions.filter(s=>s.id!==id)); if(activeId===id)setActiveId(null); } }
  return <main className="zouk-page bt-page">
    <nav className="zouk-nav"><a className="zouk-nav-logo" href="/zoukerie/"><img src="/assets/la-zoukerie-logo.png" alt="La Zoukerie"/><span>la zoukerie</span></a><a href="/zoukerie/" className="zouk-back">← Le QG</a></nav>
    <section className="bt-wrap">
      <div className="bt-page-heading"><div><span className="zouk-overline">LE CARNET DES SOIRÉES</span><h1>Nos <em>blindtests</em> 🎤</h1><p>Garde une trace des manches, des thèmes et des scores entre copains.</p></div><button className="bt-primary" onClick={()=>{setCreating(true);setActiveId(null);}}>＋ Nouveau blindtest</button></div>
      {creating && <form className="bt-create" onSubmit={createSession}>
        <div className="bt-form-head"><div><span className="zouk-overline">NOUVELLE SOIRÉE</span><h2>On sort le buzzer !</h2></div><button type="button" className="bt-close" onClick={()=>setCreating(false)}>×</button></div>
        <div className="bt-fields"><label>Nom de la soirée<input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Ex. Blindtest du vendredi"/></label><label>Date<input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label></div>
        <label>Participants <small>(un nom par ligne ou séparé par une virgule)</small><textarea rows="3" value={participantsText} onChange={e=>setParticipantsText(e.target.value)} placeholder={"Chloé\\nMax\\nAlex"} required/></label>
        <div className="bt-round-choice"><span>Nombre de manches</span><div><button type="button" className={roundCount===2?"selected":""} onClick={()=>setRoundCount(2)}>2 manches</button><button type="button" className={roundCount===3?"selected":""} onClick={()=>setRoundCount(3)}>3 manches</button></div></div>
        <div className="bt-theme-fields">{Array.from({length:roundCount},(_,i)=><label key={i}>Thème de la manche {i+1}<input value={themes[i]||""} onChange={e=>setThemes(t=>t.map((v,j)=>j===i?e.target.value:v))} placeholder={["Années 2000, dessins animés…","Génériques, rap français…","Manche surprise…"][i]}/></label>)}</div>
        <button className="bt-primary" type="submit">Créer le blindtest →</button>
      </form>}
      {active ? <section className="bt-detail">
        <div className="bt-detail-head"><div><button className="bt-text-button" onClick={()=>setActiveId(null)}>← Tous les blindtests</button><h2>{active.title}</h2><p>{new Date(active.date+"T12:00:00").toLocaleDateString("fr-FR",{day:"numeric",month:"long",year:"numeric"})} · {active.participants.length} participant{active.participants.length>1?"s":""} · {active.rounds.length} manches</p></div><button className="bt-delete" onClick={()=>deleteSession(active.id)}>Supprimer</button></div>
        {active.rounds.map((round,i)=><div className="bt-round" key={i}><div className="bt-round-title"><span>MANCHE {i+1}</span><input aria-label={`Thème manche ${i+1}`} value={round.theme} onChange={e=>updateTheme(i,e.target.value)} placeholder="Ajouter un thème à cette manche"/></div><div className="bt-score-table"><div className="bt-score-row bt-score-header"><span>Participant</span><span>Points</span></div>{active.participants.map(p=><label className="bt-score-row" key={p.id}><span>{p.name}</span><input type="number" min="0" step="1" value={round.scores[p.id]??""} onChange={e=>updateScore(i,p.id,e.target.value)} placeholder="0"/></label>)}</div></div>)}
        <div className="bt-ranking"><h3>🏆 Classement général</h3>{[...active.participants].sort((a,b)=>total(b.id)-total(a.id)).map((p,i)=><div className="bt-rank-row" key={p.id}><span><b>{i+1}.</b> {p.name}</span><strong>{total(p.id)} pts</strong></div>)}</div>
      </section> : !creating && <section className="bt-list"><div className="bt-list-heading"><h2>Les soirées enregistrées</h2><span>{sessions.length} blindtest{sessions.length>1?"s":""}</span></div>{sessions.length===0?<div className="bt-empty"><span>🎶</span><h3>Pas encore de blindtest enregistré</h3><p>Crée ta première soirée pour garder les thèmes et les scores sous la main.</p><button className="bt-primary" onClick={()=>setCreating(true)}>Créer mon premier blindtest</button></div>:sessions.map(s=><button className="bt-session" key={s.id} onClick={()=>setActiveId(s.id)}><span className="bt-session-icon">♫</span><span className="bt-session-info"><b>{s.title}</b><small>{new Date(s.date+"T12:00:00").toLocaleDateString("fr-FR")} · {s.participants.length} joueurs · {s.rounds.length} manches</small></span><span className="bt-session-arrow">↗</span></button>)}</section>}
    </section>
  </main>;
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
  if (path.startsWith("/zoukerie/blindtest")) return <BlindtestPage/>;
  if (path.startsWith("/zoukerie")) return <ZoukerieHome/>;
  if (path === "/") return <Portal/>;
  return <Portal/>;
}
