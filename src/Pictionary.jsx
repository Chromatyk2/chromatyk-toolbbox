import React, { useCallback, useEffect, useRef, useState } from 'react';

const API = '/api/pictionary';
const makeId = () => (window.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`).replace(/[^a-zA-Z0-9-]/g, '').slice(0, 40);

const DRAW_COLORS = [
  '#000000', '#404040', '#808080', '#c0c0c0', '#ffffff',
  '#7f1d1d', '#dc2626', '#f87171', '#fca5a5', '#fecaca',
  '#7c2d12', '#ea580c', '#fb923c', '#fdba74', '#ffedd5',
  '#713f12', '#ca8a04', '#eab308', '#fde047', '#fef9c3',
  '#14532d', '#16a34a', '#4ade80', '#86efac', '#dcfce7',
  '#134e4a', '#0d9488', '#2dd4bf', '#99f6e4', '#ccfbf1',
  '#1e3a8a', '#2563eb', '#60a5fa', '#93c5fd', '#dbeafe',
  '#581c87', '#9333ea', '#c084fc', '#e9d5ff', '#f5d0fe',
  '#831843', '#db2777', '#f472b6', '#fbcfe8', '#fce7f3',
  '#78350f', '#92400e', '#a16207', '#d6a56d', '#e7c9a9'
];

export default function Pictionary({ words, onClose }) {
  const [mode, setMode] = useState('choose');
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [room, setRoom] = useState(null);
  const [playerId] = useState(makeId);
  const [socketStatus, setSocketStatus] = useState('idle');
  const [chatText, setChatText] = useState('');
  const [error, setError] = useState('');
  const [canvasColor, setCanvasColor] = useState('#26352d');
  const canvasRef = useRef(null);
  const socketRef = useRef(null);
  const drawingRef = useRef(false);
  const lastPointRef = useRef(null);
  const roomRef = useRef(null);

  const send = useCallback((type, payload = {}) => {
    if (socketRef.current?.readyState === WebSocket.OPEN) socketRef.current.send(JSON.stringify({ type, ...payload }));
  }, []);

  const connectRoom = useCallback((roomCode, playerName, asHost, pool) => {
    setError(''); setSocketStatus('connecting');
    const wsProtocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${wsProtocol}//${location.host}${API}/${roomCode}/ws`);
    socketRef.current = ws;
    ws.onopen = () => {
      ws.send(JSON.stringify({ type: asHost ? 'create' : 'join', playerId, name: playerName, words: pool }));
      setSocketStatus('connected');
    };
    ws.onmessage = event => {
      let message; try { message = JSON.parse(event.data); } catch { return; }
      if (message.type === 'error') { setError(message.message || 'Une erreur est survenue.'); return; }
      if (message.type === 'state') { setRoom(message.room); roomRef.current = message.room; setMode('room'); }
      if (message.type === 'word') setRoom(current => current ? { ...current, myWord: message.word } : current);
      if (message.type === 'stroke') {
        const canvas = canvasRef.current; if (!canvas) return;
        const ctx = canvas.getContext('2d');
        ctx.strokeStyle = message.color || '#26352d'; ctx.lineWidth = message.width || 4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.moveTo(message.x1 * canvas.width, message.y1 * canvas.height); ctx.lineTo(message.x2 * canvas.width, message.y2 * canvas.height); ctx.stroke();
      }
      if (message.type === 'clear') clearCanvas();
      if (message.type === 'chat') setRoom(current => current ? { ...current, chat: [...(current.chat || []), message.entry].slice(-60) } : current);
      if (message.type === 'round') { setRoom(current => current ? { ...current, ...message.room } : current); }
    };
    ws.onerror = () => setError('Connexion impossible au salon. Vérifie la configuration du Worker Pictionary.');
    ws.onclose = () => setSocketStatus('closed');
  }, [playerId]);

  useEffect(() => () => socketRef.current?.close(), []);

  function createRoom() {
    if (!name.trim()) return setError('Choisis un pseudo pour continuer.');
    const pool = [...words].sort(() => Math.random() - .5).slice(0, 1000);
    fetch(`${API}/create`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ playerId, name: name.trim(), words: pool }) })
      .then(async response => { const data = await response.json(); if (!response.ok) throw new Error(data.error || 'Création impossible.'); return data; })
      .then(data => { setCode(data.code); connectRoom(data.code, name.trim(), true, pool); })
      .catch(err => setError(err.message));
  }
  function joinRoom() {
    if (!name.trim() || !code.trim()) return setError('Indique ton pseudo et le code du salon.');
    connectRoom(code.trim().toUpperCase(), name.trim(), false);
  }
  function clearCanvas() {
    const canvas = canvasRef.current; if (canvas) canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
  }
  function point(event) {
    const canvas = canvasRef.current; const rect = canvas.getBoundingClientRect();
    return { x: Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)), y: Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height)) };
  }
  function drawStart(event) {
    if (!isDrawer || room?.phase !== 'playing') return;
    event.currentTarget.setPointerCapture(event.pointerId); drawingRef.current = true; lastPointRef.current = point(event);
  }
  function drawMove(event) {
    if (!drawingRef.current || !lastPointRef.current) return;
    const next = point(event); const canvas = canvasRef.current; const ctx = canvas.getContext('2d');
    ctx.strokeStyle = canvasColor; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(lastPointRef.current.x * canvas.width, lastPointRef.current.y * canvas.height); ctx.lineTo(next.x * canvas.width, next.y * canvas.height); ctx.stroke();
    send('stroke', { x1: lastPointRef.current.x, y1: lastPointRef.current.y, x2: next.x, y2: next.y, color: canvasColor, width: 4 }); lastPointRef.current = next;
  }
  function drawEnd() { drawingRef.current = false; lastPointRef.current = null; }
  function submitGuess(event) { event.preventDefault(); if (!chatText.trim()) return; send('guess', { text: chatText.trim() }); setChatText(''); }
  const players = room?.players || [];
  const currentDrawer = players.find(player => player.id === room?.drawerId);
  const isDrawer = room?.drawerId === playerId;
  const amHost = room?.hostId === playerId;
  const sortedScores = [...players].sort((a, b) => (b.score || 0) - (a.score || 0));

  return <div className="chill-modal-backdrop pictionary-backdrop" onClick={onClose}>
    <section className="chill-modal pictionary-modal" role="dialog" aria-modal="true" aria-label="Pictionary" onClick={event => event.stopPropagation()}>
      <button className="chill-modal-close" onClick={onClose} aria-label="Fermer">×</button>
      <span className="zouk-overline">🎨 PICTIONARY MULTIJOUEUR</span>
      {mode === 'choose' && <><h2>On joue comment ?</h2><p>Crée ton salon ou rejoins tes amis avec leur code.</p><div className="pictionary-choice-grid"><button onClick={() => { setMode('host'); setError(''); }}><strong>👑 Créer une partie</strong><small>Tu invites les autres joueurs avec un code.</small></button><button onClick={() => { setMode('guest'); setError(''); }}><strong>🎮 Rejoindre une partie</strong><small>Entre le code communiqué par l'hôte.</small></button></div></>}
      {(mode === 'host' || mode === 'guest') && <><button className="pictionary-back" onClick={() => setMode('choose')}>← Retour</button><h2>{mode === 'host' ? 'Créer un salon' : 'Rejoindre un salon'}</h2><label className="pictionary-label">Ton pseudo<input value={name} maxLength={18} onChange={event => setName(event.target.value)} placeholder="Ex. Chroma" /></label>{mode === 'guest' && <label className="pictionary-label">Code du salon<input value={code} maxLength={6} onChange={event => setCode(event.target.value.toUpperCase())} placeholder="Ex. ZOUK42" /></label>}<button className="timeup-primary" onClick={mode === 'host' ? createRoom : joinRoom}>{mode === 'host' ? 'Créer le salon' : 'Rejoindre la partie'}</button></>}
      {mode === 'room' && room && <><div className="pictionary-room-head"><div><h2>Salon {room.code || code}</h2><p>{socketStatus === 'connected' ? 'Connecté' : 'Connexion…'} · {players.length} joueur(s)</p></div><button className="pictionary-copy" onClick={() => navigator.clipboard?.writeText(room.code || code)}>Copier le code</button></div>
        {room.phase === 'lobby' && <><div className="pictionary-code">{room.code || code}</div><p className="pictionary-center">Partage ce code avec tes amis pour les inviter.</p><div className="pictionary-player-list">{players.map(player => <div key={player.id}>👤 {player.name}{player.id === room.hostId ? ' · Hôte' : ''}</div>)}</div><p className="pictionary-rules">60 secondes par dessin · 5 tours par joueur</p>{amHost ? <button className="timeup-primary" disabled={players.length < 2} onClick={() => send('start')}>Lancer la partie</button> : <p className="pictionary-center">En attente du lancement par l’hôte…</p>}</>}
        {room.phase === 'playing' && <><div className="pictionary-gamebar"><span>Tour {room.turnNumber || 1}/{players.length * 5}</span><strong>⏱ {Math.max(0, room.seconds || 0)} s</strong><span>🎨 {currentDrawer?.name || '…'}</span></div>{isDrawer && <div className="pictionary-secret">Ton mot : <strong>{room.myWord || '…'}</strong></div>}{!isDrawer && <p className="pictionary-center">Devine le dessin de {currentDrawer?.name} !</p>}
          <div className="pictionary-board-wrap"><canvas ref={canvasRef} width="900" height="520" className="pictionary-canvas" onPointerDown={drawStart} onPointerMove={drawMove} onPointerUp={drawEnd} onPointerCancel={drawEnd} /><div className="pictionary-tools"><div className="pictionary-palette-wrap"><span className="pictionary-palette-label">Couleurs</span><div className="pictionary-colors">{DRAW_COLORS.map((color, index) => <button type="button" key={`${color}-${index}`} aria-label={`Choisir la couleur ${color}`} title={color} style={{ background: color }} className={canvasColor.toLowerCase() === color ? 'selected' : ''} onClick={() => setCanvasColor(color)} />)}</div><label className="pictionary-custom-color">Personnalisée <input type="color" value={canvasColor} onChange={event => setCanvasColor(event.target.value)} aria-label="Choisir une couleur personnalisée" /></label></div>{isDrawer && <button onClick={() => { clearCanvas(); send('clear'); }}>Effacer</button>}</div></div>
          <div className="pictionary-lower"><div className="pictionary-chat"><div className="pictionary-chat-log">{(room.chat || []).slice(-30).map((entry, index) => <p key={`${entry.at}-${index}`} className={entry.correct ? 'correct' : ''}><strong>{entry.name} :</strong> {entry.text}</p>)}</div>{!isDrawer && <form onSubmit={submitGuess}><input value={chatText} onChange={event => setChatText(event.target.value)} placeholder="Ta proposition…" maxLength={100}/><button>Envoyer</button></form>}</div><div className="pictionary-scores">{sortedScores.map(player => <div key={player.id}><span>{player.name}</span><strong>{player.score || 0}</strong></div>)}</div></div>
        </>}
        {room.phase === 'finished' && <><h2>Partie terminée ! 🏆</h2><div className="timeup-results">{sortedScores.map((player, index) => <div className="timeup-result-row" key={player.id}><strong>{index + 1}. {player.name}</strong><b>{player.score || 0} pts</b></div>)}</div><button className="timeup-primary" onClick={onClose}>Terminer</button></>}
      </>}
      {error && <p className="pictionary-error" role="alert">{error}</p>}
    </section>
  </div>;
}
