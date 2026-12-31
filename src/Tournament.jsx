import React, { useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "zoukerie-tournament-v1";
const makeId = () => (window.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`).replace(/[^a-zA-Z0-9-]/g, "").slice(0, 40);
const shuffle = list => [...list].sort(() => Math.random() - 0.5);

function makeRoundRobin(players) {
  const matches = [];
  for (let i = 0; i < players.length; i++) {
    for (let j = i + 1; j < players.length; j++) {
      matches.push({ id: makeId(), a: players[i], b: players[j], winner: null });
    }
  }
  return shuffle(matches);
}

function makeBracketRound(players) {
  // Un joueur isolé est exempté du tour et avance automatiquement.
  // Il ne peut donc jamais être éliminé sans avoir perdu un match.
  const ordered = shuffle(players);
  const matches = [];
  const hasBye = ordered.length % 2 === 1;
  const byePlayer = hasBye ? ordered.pop() : null;

  for (let i = 0; i < ordered.length; i += 2) {
    matches.push({ id: makeId(), a: ordered[i], b: ordered[i + 1], winner: null, bye: false });
  }
  if (byePlayer) {
    matches.push({ id: makeId(), a: byePlayer, b: null, winner: byePlayer.id, bye: true });
  }
  return matches;
}

export default function Tournament({ onClose }) {
  const [tournament, setTournament] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "null"); }
    catch { return null; }
  });
  const [format, setFormat] = useState("bracket");
  const [playersText, setPlayersText] = useState("");
  const [error, setError] = useState("");
  const [tournamentView, setTournamentView] = useState(false);
  const [bracketView, setBracketView] = useState(false);

  useEffect(() => {
    try {
      if (tournament) localStorage.setItem(STORAGE_KEY, JSON.stringify(tournament));
      else localStorage.removeItem(STORAGE_KEY);
    } catch { /* stockage local indisponible : le tournoi reste jouable pendant la session */ }
  }, [tournament]);

  const players = tournament?.players || [];
  const currentRound = tournament?.rounds?.[tournament.roundIndex] || null;
  const currentMatchIndex = currentRound?.matches?.findIndex(match => !match.winner) ?? -1;
  const currentMatch = currentMatchIndex >= 0 ? currentRound.matches[currentMatchIndex] : null;

  function createTournament() {
    const names = playersText.split(/[,;\n]/).map(value => value.trim()).filter(Boolean);
    const unique = [...new Set(names.map(name => name.toLocaleLowerCase("fr-FR")))];
    if (names.length < 2) return setError("Ajoute au moins deux joueurs.");
    if (unique.length !== names.length) return setError("Chaque joueur doit avoir un pseudo différent.");
    if (names.length > 32) return setError("Maximum 32 joueurs par tournoi.");
    const roster = names.map(name => ({ id: makeId(), name }));
    const firstMatches = format === "bracket" ? makeBracketRound(roster) : makeRoundRobin(roster);
    setTournament({
      id: makeId(), format, players: roster, rounds: [{ name: format === "bracket" ? "Premier tour" : "Rencontres", matches: firstMatches }],
      roundIndex: 0, createdAt: Date.now(), phase: "playing"
    });
    setError("");
  }

  function recordWinner(winnerId) {
    if (!currentMatch) return;
    setTournament(previous => {
      if (!previous) return previous;
      const rounds = previous.rounds.map((round, index) => index !== previous.roundIndex ? round : ({
        ...round,
        matches: round.matches.map(match => match.id === currentMatch.id ? { ...match, winner: winnerId } : match)
      }));
      const updatedRound = rounds[previous.roundIndex];
      if (updatedRound.matches.some(match => !match.winner)) return { ...previous, rounds };
      if (previous.format === "bracket") {
        // Les matchs "bye" ont déjà leur gagnant : ils comptent comme qualifiés.
        // Seuls les perdants d'un vrai match sont éliminés.
        const winners = updatedRound.matches
          .filter(match => match.winner)
          .map(match => previous.players.find(player => player.id === match.winner))
          .filter(Boolean);
        if (winners.length === 1) return { ...previous, rounds, phase: "finished", championId: winners[0].id };
        return {
          ...previous,
          rounds: [...rounds, { name: roundName(winners.length), matches: makeBracketRound(winners) }],
          roundIndex: previous.roundIndex + 1
        };
      }
      const allMatches = updatedRound.matches;
      const complete = allMatches.every(match => !!match.winner);
      if (complete) return { ...previous, rounds, phase: "finished" };
      return { ...previous, rounds };
    });
  }

  function roundName(count) {
    if (count === 2) return "Finale";
    if (count === 4) return "Demi-finales";
    if (count === 8) return "Quarts de finale";
    if (count === 16) return "Huitièmes de finale";
    return `Tour à ${count} joueurs`;
  }

  const standings = useMemo(() => {
    if (!tournament) return [];
    const table = tournament.players.map(player => ({ ...player, wins: 0, losses: 0, points: 0 }));
    const byId = Object.fromEntries(table.map(player => [player.id, player]));
    const headToHead = {};
    for (const round of tournament.rounds) {
      for (const match of round.matches) {
        if (!match.winner || !match.b) continue;
        const loserId = match.winner === match.a.id ? match.b.id : match.a.id;
        if (byId[match.winner]) { byId[match.winner].wins++; byId[match.winner].points += 3; }
        if (byId[loserId]) byId[loserId].losses++;
        headToHead[`${match.a.id}:${match.b.id}`] = match.winner;
        headToHead[`${match.b.id}:${match.a.id}`] = match.winner;
      }
    }
    return table.sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      const direct = headToHead[`${a.id}:${b.id}`];
      if (direct === a.id) return -1;
      if (direct === b.id) return 1;
      return a.name.localeCompare(b.name, "fr");
    });
  }, [tournament]);

  function resetTournament() {
    if (window.confirm("Abandonner ce tournoi et revenir à la création ?")) {
      setTournament(null); setPlayersText(""); setError("");
    }
  }

  if (!tournament) return <div className="chill-modal-backdrop" onClick={onClose}>
    <section className="chill-modal tournament-modal" role="dialog" aria-modal="true" aria-label="Créer un tournoi" onClick={event => event.stopPropagation()}>
      <button type="button" className="chill-modal-close" onClick={onClose} aria-label="Fermer">×</button>
      <span className="zouk-overline">🏆 LE COIN CHILL · TOURNOI</span>
      <h2>Créer un <em>tournoi</em></h2>
      <p>Choisis le format, ajoute les joueurs et lance les rencontres.</p>
      <div className="tournament-format-grid">
        <button type="button" className={format === "bracket" ? "selected" : ""} onClick={() => setFormat("bracket")}>
          <span>🏆</span><strong>Élimination directe</strong><small>Le gagnant avance, le perdant est éliminé.</small>
        </button>
        <button type="button" className={format === "roundrobin" ? "selected" : ""} onClick={() => setFormat("roundrobin")}>
          <span>🔁</span><strong>Round Robin</strong><small>Tout le monde joue contre tout le monde.</small>
        </button>
      </div>
      <label className="tournament-label">Les joueurs <small>Un prénom ou pseudo par ligne, ou séparés par des virgules.</small>
        <textarea value={playersText} onChange={event => { setPlayersText(event.target.value); setError(""); }} placeholder={"Chroma\nAlex\nCamille\n..."} rows={5}/>
      </label>
      <div className="tournament-hint">{playersText.split(/[,;\n]/).filter(value => value.trim()).length} joueur(s) ajouté(s) · Maximum 32</div>
      {error && <p className="tournament-error">{error}</p>}
      <button type="button" className="timeup-primary" onClick={createTournament}>Commencer le tournoi</button>
    </section>
  </div>;

  const champion = tournament.players.find(player => player.id === tournament.championId) || (tournament.format === "roundrobin" && tournament.phase === "finished" ? standings[0] : null);
  return <div className="chill-modal-backdrop" onClick={onClose}>
    <section className="chill-modal tournament-modal" role="dialog" aria-modal="true" aria-label="Tournoi" onClick={event => event.stopPropagation()}>
      <button type="button" className="chill-modal-close" onClick={onClose} aria-label="Fermer">×</button>
      <span className="zouk-overline">🏆 TOURNOI · {tournament.format === "bracket" ? "ÉLIMINATION DIRECTE" : "ROUND ROBIN"}</span>
      {tournament.phase === "finished" ? <>
        <h2>Tournoi <em>terminé !</em></h2>
        {champion && <div className="tournament-champion"><span>🏆</span><small>GRAND VAINQUEUR</small><strong>{champion.name}</strong></div>}
        <button type="button" className="tournament-secondary" onClick={() => setTournament(null)}>Créer un nouveau tournoi</button>
      </> : <>
        <h2>Match <em>en cours</em></h2>
        {tournament.format === "bracket" && <div className="tournament-round-name">{currentRound?.name}</div>}
        {currentMatch ? <div className="tournament-match">
          <span className="tournament-match-number">MATCH {currentRound.matches.filter(match => !!match.winner).length + 1} / {currentRound.matches.length}</span>
          <div className="tournament-versus">
            <button type="button" onClick={() => recordWinner(currentMatch.a.id)}>
              <strong>{currentMatch.a.name}</strong><small>Choisir comme vainqueur</small>
            </button>
            <span>VS</span>
            <button type="button" onClick={() => recordWinner(currentMatch.b.id)}>
              <strong>{currentMatch.b.name}</strong><small>Choisir comme vainqueur</small>
            </button>
          </div>
          <p>Appuie sur le joueur qui remporte ce match.</p>
        </div> : <div className="tournament-all-done"><strong>Tous les matchs de ce tour sont terminés !</strong><p>Le classement est à jour.</p></div>}
      </>}
      {tournament.format === "bracket" ? <>
        <button type="button" className="tournament-secondary" onClick={() => setBracketView(view => !view)}>{bracketView ? "Masquer l’arbre" : "🌳 Afficher l’arbre du tournoi"}</button>
        {bracketView && <div className="tournament-bracket-scroll">
          <div className="tournament-bracket">
            {tournament.rounds.map((round, roundIndex) => <section className="tournament-bracket-round" key={`${round.name}-${roundIndex}`}>
              <h3>{round.name}</h3>
              {round.matches.map((match, matchIndex) => {
                const winner = tournament.players.find(player => player.id === match.winner);
                const loser = match.winner ? (match.winner === match.a.id ? match.b : match.a) : null;
                return <div className="tournament-bracket-match" key={match.id}>
                  <div className={match.winner === match.a.id ? "winner" : ""}>{match.a.name}</div>
                  {match.b ? <div className={match.winner === match.b.id ? "winner" : ""}>{match.b.name}</div> : <div className="bye">Exempté</div>}
                  {match.winner && <small>{match.b ? `Gagnant : ${winner?.name || "—"}` : "Qualifié automatiquement"}</small>}
                  {!match.winner && <small>En attente du résultat</small>}
                </div>;
              })}
            </section>)}
          </div>
        </div>}
      </> : <>
        <button type="button" className="tournament-secondary" onClick={() => setTournamentView(view => !view)}>Afficher le classement</button>
        {tournamentView && <div className="tournament-standings">
          <div className="tournament-standings-head"><strong>Classement actuel</strong><small>3 points par victoire</small></div>
          {standings.map((player, index) => <div className="tournament-standing" key={player.id}><b>{index + 1}</b><span>{player.name}</span><strong>{player.points} pts</strong><small>{player.wins} V · {player.losses} D</small></div>)}
        </div>}
      </>}
      <button type="button" className="tournament-reset" onClick={resetTournament}>Abandonner / nouveau tournoi</button>
    </section>
  </div>;
}
