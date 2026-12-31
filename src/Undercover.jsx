import React, { useCallback, useEffect, useRef, useState } from 'react';
import { UNDERCOVER_PAIRS } from './undercoverPairs.js';

const API = '/api/pictionary';
const makeId = () => (window.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`).replace(/[^a-zA-Z0-9-]/g, '').slice(0, 40);

export default function Undercover({ onClose }) {
  const [mode, setMode] = useState('choose');
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [room, setRoom] = useState(null);
  const [myWord, setMyWord] = useState('');
  const [playerId] = useState(makeId);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const socketRef = useRef(null);

  const connectRoom = useCallback((roomCode, playerName, asHost) => {
    setError('');
    const wsProtocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${wsProtocol}//${location.host}${API}/${roomCode}/ws`);
    socketRef.current = ws;
    ws.onopen = () => {
      ws.send(JSON.stringify({ type: asHost ? 'create' : 'join', playerId, name: playerName }));
    };
    ws.onmessage = event => {
      let message;
      try { message = JSON.parse(event.data); } catch { return; }
      if (message.type === 'error') setError(message.message || 'Une erreur est survenue.');
      if (message.type === 'state') {
        setRoom(message.room);
        setMode(message.room.phase === 'playing' ? 'playing' : 'room');
      }
      if (message.type === 'undercover_word') {
        setMyWord(message.word || '');
        setMode('playing');
      }
    };
    ws.onerror = () => setError('Connexion impossible au salon. Vérifie le Worker.');
    ws.onclose = () => {};
  }, [playerId]);

  useEffect(() => () => socketRef.current?.close(), []);

  async function createRoom() {
    if (!name.trim()) return setError('Choisis un pseudo pour continuer.');
    setBusy(true); setError('');
    try {
      const response = await fetch(`${API}/create`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ game: 'undercover', pairs: UNDERCOVER_PAIRS }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Création impossible.');
      setCode(data.code);
      connectRoom(data.code, name.trim(), true);
    } catch (err) {
      setError(err.message || 'Création impossible.');
    } finally { setBusy(false); }
  }

  function joinRoom() {
    if (!name.trim() || !code.trim()) return setError('Indique ton pseudo et le code du salon.');
    connectRoom(code.trim().toUpperCase(), name.trim(), false);
  }

  function startGame() {
    socketRef.current?.send(JSON.stringify({ type: 'start', playerId }));
  }

  const players = room?.players || [];
  const isHost = room?.hostId === playerId;

  return <div className="pictionary-backdrop">
    <section className="pictionary-panel undercover-panel" role="dialog" aria-modal="true" aria-label="Undercover">
      <button className="pictionary-close" onClick={onClose} aria-label="Fermer">×</button>
      <div className="pictionary-kicker">LE COIN CHILL · JEU D’AMBIANCE</div>
      <h2>🕵️ Undercover</h2>
      <p className="undercover-intro">Tout le monde reçoit un mot… sauf un joueur ! Trouvez l’intrus à l’oral.</p>

      {mode === 'choose' && <>
        <h3>On joue comment ?</h3>
        <p className="undercover-intro">Crée ton salon ou rejoins tes amis avec leur code.</p>
        <div className="pictionary-choice-grid">
          <button type="button" onClick={() => { setMode('host'); setError(''); }}><strong>👑 Créer une partie</strong><small>Tu invites les autres joueurs avec un code.</small></button>
          <button type="button" onClick={() => { setMode('guest'); setError(''); }}><strong>🎮 Rejoindre une partie</strong><small>Entre le code communiqué par l’hôte.</small></button>
        </div>
      </>}

      {(mode === 'host' || mode === 'guest') && <>
        <button type="button" className="undercover-back" onClick={() => { setMode('choose'); setError(''); }}>← Retour</button>
        <h3>{mode === 'host' ? 'Créer un salon' : 'Rejoindre un salon'}</h3>
        <label className="undercover-label">Ton pseudo</label>
        <input className="undercover-input" value={name} onChange={e => setName(e.target.value)} maxLength={18} placeholder="Ton pseudo" />
        {mode === 'guest' && <><label className="undercover-label">Code du salon</label><input className="undercover-input" value={code} onChange={e => setCode(e.target.value.toUpperCase().slice(0,6))} placeholder="CODE" maxLength={6}/></>}
        <button type="button" className="undercover-primary" disabled={busy} onClick={mode === 'host' ? createRoom : joinRoom}>{mode === 'host' ? (busy ? 'Création…' : 'Créer le salon') : 'Rejoindre la partie'}</button>
      </>}

      {mode === 'room' && <>
        <div className="undercover-code-label">CODE DE LA ROOM</div>
        <div className="undercover-room-code">{room?.code || code}</div>
        <p className="undercover-help">Partage ce code avec les autres joueurs.</p>
        <div className="undercover-player-list">
          {players.map((player,index) => <div className="undercover-player" key={player.id}><span>👤 {player.name}</span>{player.id === room?.hostId && <small>Hôte</small>}</div>)}
        </div>
        <p className="undercover-help">{players.length}/12 joueurs · minimum 3 conseillé</p>
        {isHost && <button className="undercover-primary" disabled={players.length < 3} onClick={startGame}>Lancer la partie</button>}
        {!isHost && <p className="undercover-help">En attente du lancement par l’hôte…</p>}
      </>}

      {mode === 'playing' && <>
        <div className="undercover-secret-card">
          <span>TON MOT SECRET</span>
          <strong>{myWord || 'Distribution en cours…'}</strong>
        </div>
        <p className="undercover-help">Regarde ton mot discrètement, puis passe le téléphone. Ne le montre à personne !</p>
        <div className="undercover-player-list">
          {players.map(player => <div className="undercover-player" key={player.id}>👤 {player.name}</div>)}
        </div>
        <p className="undercover-help">La suite se joue entièrement à l’oral : donnez vos indices et débattez entre vous.</p>
      </>}
      {error && <p className="undercover-error" role="alert">{error}</p>}
      <button className="undercover-back" onClick={onClose}>Quitter</button>
    </section>
  </div>;
}
