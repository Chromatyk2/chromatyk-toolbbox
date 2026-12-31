import React, { Suspense, lazy, useEffect, useState } from "react";
import "./toolbox.css";

const NostalPick = lazy(() => import("./NostalPick.jsx"));
const PokemonRadar = lazy(() => import("./PokemonRadar.jsx"));
const ChromaScene = lazy(() => import("./ChromaScene.jsx"));
const CHROMA_PASSWORD = "chromatyk2295";

// Le stockage peut être indisponible dans certains contextes de navigation mobile.
function isChromaUnlocked() {
  try {
    return window.sessionStorage.getItem("chroma-toolbox-unlocked") === "1";
  } catch (error) {
    console.warn("Session storage indisponible : accès Chroma verrouillé par défaut.", error);
    return false;
  }
}

function saveChromaUnlock() {
  try {
    window.sessionStorage.setItem("chroma-toolbox-unlocked", "1");
    return true;
  } catch (error) {
    console.warn("Impossible d'enregistrer l'accès Chroma.", error);
    return false;
  }
}

function Portal() {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(false);
  function unlock(event) {
    event.preventDefault();
    if (password === CHROMA_PASSWORD) {
      saveChromaUnlock();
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


function ChromaAccess() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);
  function unlock(event) {
    event.preventDefault();
    if (password === CHROMA_PASSWORD) {
      saveChromaUnlock();
      window.location.href = "/chroma/";
    } else setError(true);
  }
  return <main className="portal">
    <div className="portal-kicker">ESPACE PRIVÉ</div>
    <h1>Chroma <span>Toolbox</span></h1>
    <p className="portal-subtitle">Entre ton mot de passe pour accéder à ton univers.</p>
    <form className="portal-modal" onSubmit={unlock}>
      <span className="portal-modal-icon">🔒</span><h2>Accès Chroma</h2>
      <input autoFocus type="password" value={password} onChange={e => {setPassword(e.target.value);setError(false);}} placeholder="Mot de passe" />
      {error && <span className="portal-error">Mot de passe incorrect.</span>}
      <button className="portal-submit" type="submit">DÉVERROUILLER</button>
      <a className="portal-enter" href="/zoukerie/">← Retour à La Zoukerie</a>
    </form>
    <footer className="portal-footer">FAIT AVEC ♥ PAR CHROMATYK</footer>
  </main>;
}

function InstallZoukerieButton() {
  const [installPrompt, setInstallPrompt] = React.useState(null);
  const [showHelp, setShowHelp] = React.useState(false);
  React.useEffect(() => {
    const capture = (event) => { event.preventDefault(); setInstallPrompt(event); };
    window.addEventListener("beforeinstallprompt", capture);
    return () => window.removeEventListener("beforeinstallprompt", capture);
  }, []);
  const isIos = /iphone|ipad|ipod/i.test(window.navigator.userAgent);
  const standalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  async function install() {
    if (installPrompt) {
      installPrompt.prompt();
      await installPrompt.userChoice;
      setInstallPrompt(null);
    } else setShowHelp(true);
  }
  if (standalone) return null;
  return <>
    <button className="zoukerie-install-button" type="button" onClick={install}>
      <span className="zoukerie-install-icon">↓</span>
      <span><strong>Installer La Zoukerie</strong><small>Ajouter l’application à mon téléphone</small></span>
    </button>
    {showHelp && <div className="zoukerie-install-backdrop" onClick={() => setShowHelp(false)}>
      <div className="zoukerie-install-help" role="dialog" aria-modal="true" aria-label="Installer La Zoukerie" onClick={event => event.stopPropagation()}>
        <button type="button" className="zoukerie-install-close" onClick={() => setShowHelp(false)} aria-label="Fermer">×</button>
        <img src="/apple-touch-icon.png" alt="" />
        <h2>Installer La Zoukerie</h2>
        {isIos
          ? <p>Dans Safari, appuie sur <strong>Partager</strong>, puis sur <strong>Sur l’écran d’accueil</strong> et enfin <strong>Ajouter</strong>.</p>
          : <p>Ouvre le menu de ton navigateur puis choisis <strong>Installer l’application</strong> ou <strong>Ajouter à l’écran d’accueil</strong>.</p>}
        <button type="button" className="zoukerie-install-dismiss" onClick={() => setShowHelp(false)}>J’ai compris</button>
      </div>
    </div>}
  </>;
}

function ZoukerieHome() {
  const [chillOpen, setChillOpen] = useState(false);
  const [timeSetup, setTimeSetup] = useState(false);
  const [playersText, setPlayersText] = useState("");
  const [players, setPlayers] = useState([]);
  const [turnIndex, setTurnIndex] = useState(0);
  const [wordIndex, setWordIndex] = useState(0);
  const [score, setScore] = useState({});
  const [seconds, setSeconds] = useState(30);
  const [gamePhase, setGamePhase] = useState("setup");
  const [words, setWords] = useState([]);
  const [pictionarySetup, setPictionarySetup] = useState(false);
  const [pictionaryPlayersText, setPictionaryPlayersText] = useState("");
  const [pictionaryPlayers, setPictionaryPlayers] = useState([]);
  const [pictionaryTurn, setPictionaryTurn] = useState(0);
  const [pictionaryWordIndex, setPictionaryWordIndex] = useState(0);
  const [pictionaryScore, setPictionaryScore] = useState({});
  const [pictionarySeconds, setPictionarySeconds] = useState(30);
  const [pictionaryPhase, setPictionaryPhase] = useState("setup");
  const [pictionaryWords, setPictionaryWords] = useState([]);
  const timeWords = ["Super Mario Bros. 3","The Legend of Zelda","Super Mario Bros.","Mega Man 2","Metroid","Castlevania III: Dracula's Curse","Kirby's Adventure","DuckTales","Punch-Out!!","Ninja Gaiden","Contra / Probotector","Super Mario Bros. 2","Zelda II: The Adventure of Link","Castlevania","Final Fantasy","Dragon Quest / Dragon Warrior","Tetris","Dr. Mario","Mega Man 3","Mega Man 4","River City Ransom","Double Dragon II: The Revenge","Blaster Master","Bionic Commando","Batman: The Video Game","Teenage Mutant Ninja Turtles II: The Arcade Game","Teenage Mutant Ninja Turtles III: The Manhattan Project","Battletoads","Chip 'n Dale: Rescue Rangers","Little Nemo: The Dream Master","The Goonies II","Bucky O’Hare","Shadow of the Ninja","Gargoyle's Quest II","Crystalis","Kid Icarus","Excitebike","RC Pro-Am","Micro Machines","Ice Climber","Bubble Bobble","Bomberman II","Lode Runner","Solomon's Key","Puyo Puyo","Pro Wrestling","Goal!","Track & Field II","Gradius","Life Force / Salamander","Super Mario World","The Legend of Zelda: A Link to the Past","Super Metroid","Chrono Trigger","Super Mario World 2: Yoshi's Island","Donkey Kong Country","Donkey Kong Country 2: Diddy's Kong Quest","Final Fantasy VI","Super Mario RPG: Legend of the Seven Stars","Street Fighter II Turbo: Hyper Fighting","Secret of Mana","EarthBound","Mega Man X","Super Mario Kart","Super Castlevania IV","Contra III: The Alien Wars","Teenage Mutant Ninja Turtles IV: Turtles in Time","F-Zero","Star Fox","Kirby Super Star","Super Punch-Out!!","Super Mario All-Stars","ActRaiser","Illusion of Time (Illusion of Gaia)","Terranigma","Lufia II: Rise of the Sinistrals","Secret of Evermore","Breath of Fire II","Final Fantasy IV","Final Fantasy V","Dragon Quest V: Hand of the Heavenly Bride","Tales of Phantasia","Seiken Densetsu 3 (Trials of Mana)","Phantasy Star IV","The Legend of the Mystical Ninja","Sunset Riders","Zombies Ate My Neighbors","Goof Troop","Disney's Aladdin","The Lion King","Mickey Mania","Pocky & Rocky","Pocky & Rocky 2","Wild Guns","Killer Instinct","Mortal Kombat II","NBA Jam Tournament Edition","Super Bomberman","Tetris Attack","Harvest Moon","Pokémon Émeraude","Pokémon Rouge Feu / Vert Feuille","Pokémon Rubis / Saphir","The Legend of Zelda: The Minish Cap","Metroid: Zero Mission","Metroid Fusion","Golden Sun","Golden Sun: The Lost Age","Castlevania: Aria of Sorrow","Castlevania: Circle of the Moon","Castlevania: Harmony of Dissonance","Fire Emblem","Fire Emblem: The Sacred Stones","Advance Wars","Advance Wars 2","Mario & Luigi: Superstar Saga","Mario Kart: Super Circuit","Super Mario Advance 4: Super Mario Bros. 3","Yoshi's Island: Super Mario Advance 3","The Legend of Zelda: A Link to the Past & Four Swords","Final Fantasy VI Advance","Final Fantasy Tactics Advance","Tactics Ogre: The Knight of Lodis","Pokémon Donjon Mystère: Équipe de Secours Rouge","Pokémon Pinball: Rubis & Saphir","Mario vs. Donkey Kong","Wario Land 4","WarioWare, Inc.","WarioWare: Twisted!","Kirby & The Amazing Mirror","Kirby: Nightmare in Dream Land","Klonoa: Empire of Dreams","Astro Boy: Omega Factor","Advance Guardian Heroes","Ninja Five-O","Gunstar Super Heroes","Mega Man Zero","Mega Man Zero 2","Mega Man Zero 3","Sonic Advance","Sonic Advance 2","Sonic Advance 3","F-Zero: Maximum Velocity","F-Zero: GP Legend","Tony Hawk's Pro Skater 2","Mario Golf: Advance Tour","Mario Tennis: Power Tour","Harvest Moon: Friends of Mineral Town","Dragon Ball Z: Supersonic Warriors","Mother 3","Pokémon HeartGold / SoulSilver","Pokémon Platine","Pokémon Noir / Blanc","Pokémon Noir 2 / Blanc 2","Pokémon Diamant / Perle","The Legend of Zelda: Phantom Hourglass","The Legend of Zelda: Spirit Tracks","Castlevania: Dawn of Sorrow","Castlevania: Portrait of Ruin","Castlevania: Order of Ecclesia","The World Ends with You","Professor Layton and the Curious Village","Professor Layton and the Diabolical Box","Professor Layton and the Unwound Future","Phoenix Wright: Ace Attorney","Apollo Justice: Ace Attorney","Ghost Trick: Phantom Detective","Animal Crossing: Wild World","Mario Party DS","Pokémon Donjon Mystère: Explorateurs du Temps / Ombre","Pokémon Ranger","Pokémon Ranger: Nuit sur Almia","Pokémon Conquest","Pokémon Dash","Mario & Luigi: Partners in Time","Mario & Luigi: Bowser's Inside Story","New Super Mario Bros.","Super Mario 64 DS","Mario Kart DS","WarioWare: Touched!","Kirby: Super Star Ultra","Kirby: Canvas Curse","Kirby Mass Attack","Sonic Rush","Sonic Rush Adventure","Dragon Quest IX","Dragon Quest V","Final Fantasy Tactics A2","Radiant Historia","Shin Megami Tensei: Devil Survivor","Advance Wars: Dual Strike","Advance Wars: Days of Ruin","Elite Beat Agents","Nintendogs","Hotel Dusk: Room 215","Another Code: Two Memories","GTA: Chinatown Wars","Aliens: Infestation","The Legend of Zelda: The Wind Waker","The Legend of Zelda: Twilight Princess","Metroid Prime","Super Smash Bros. Melee","Resident Evil 4","Paper Mario: La Porte Millénaire","Super Mario Sunshine","Mario Kart: Double Dash!!","F-Zero GX","Pokémon Colosseum","Pokémon XD: Le Souffle des Ténèbres","Metroid Prime 2: Echoes","Fire Emblem: Path of Radiance","Tales of Symphonia","Baten Kaitos","Baten Kaitos Origins","Skies of Arcadia Legends","Star Wars Rogue Squadron II","Star Wars Rogue Squadron III","Viewtiful Joe","Donkey Kong Jungle Beat","Donkey Konga","Mario Party 4","Mario Party 6","Mario Golf: Toadstool Tour","Luigi's Mansion","Pikmin","Pikmin 2","Animal Crossing","Eternal Darkness: Sanity’s Requiem","Mario Party 5","Viewtiful Joe 2","Killer7","Beyond Good & Evil","Prince of Persia: The Sands of Time","Prince of Persia: Warrior Within","SoulCalibur II","Super Monkey Ball","Super Monkey Ball 2","TimeSplitters 2","TimeSplitters: Future Perfect","XIII","SSX 3","Tony Hawk's Underground","NBA Street Vol. 2","Metal Gear Solid: The Twin Snakes","Resident Evil (Remake)","Resident Evil Zero","Ikaruga","Chibi-Robo!","Pokémon Rouge / Bleu","The Legend of Zelda: Link's Awakening","Super Mario Land 2: 6 Golden Coins","Kirby's Dream Land","Donkey Kong (1994)","Wario Land: Super Mario Land 3","Metroid II: Return of Samus","Pokémon Jaune","Pokémon Or / Argent","Pokémon Cristal","The Legend of Zelda: Oracle of Seasons","The Legend of Zelda: Oracle of Ages","Super Mario Bros. Deluxe","Wario Land 3","Mario Tennis","Dragon Warrior III","Shantae","Pokémon Pinball","Super Mario 64","The Legend of Zelda: Ocarina of Time","Mario Kart 64","GoldenEye 007","The Legend of Zelda: Majora's Mask","Super Smash Bros.","Banjo-Kazooie","Donkey Kong 64","Pokémon Stadium","Star Fox 64","Alex Kidd in Miracle World","Wonder Boy III: The Dragon's Trap","Sonic the Hedgehog","Phantasy Star","Shinobi","Wonder Boy in Monster Land","R-Type","Out Run","Fantasy Zone","Golden Axe Warrior","Sonic the Hedgehog 2","Sonic 3 & Knuckles","Streets of Rage 2","Shinobi III: Return of the Ninja Master","Gunstar Heroes","Earthworm Jim","Golden Axe","Sonic Chaos","Shining Force: The Sword of Hajya","Columns","The GG Shinobi","Mortal Kombat","Streets of Rage","Ristar","Ax Battler: A Legend of Golden Axe","Sega Rally Championship","Virtua Fighter 2","Nights into Dreams...","Panzer Dragoon Saga","Guardian Heroes","Dragon Force","Virtua Cop 2","Street Fighter Alpha 2","Fighters Megamix","Sonic Jam","Sonic Adventure 2","Shenmue","Soulcalibur","Crazy Taxi","Jet Set Radio","Marvel vs. Capcom 2","Skies of Arcadia","Resident Evil: Code Veronica","Power Stone 2","Phantasy Star Online","Final Fantasy VII","Metal Gear Solid","Gran Turismo 2","Crash Bandicoot 3: Warped","Tekken 3","Resident Evil 2","Tomb Raider","Castlevania: Symphony of the Night","Spyro the Dragon","Grand Theft Auto: San Andreas","God of War II","Shadow of the Colossus","Metal Gear Solid 3: Snake Eater","Gran Turismo 4","Final Fantasy X","Kingdom Hearts","Jak and Daxter: The Precursor Legacy","Tekken 5","God of War: Chains of Olympus","Grand Theft Auto: Liberty City Stories","Monster Hunter Freedom Unite","Crisis Core: Final Fantasy VII","Daxter","Tekken 6","Patapon 2","Gran Turismo","Lumines","Metal Gear Solid: Peace Walker","Pokémon Trading Card Game","The Final Fantasy Legend","Final Fantasy Adventure","Kirby's Dream Land 2","Balloon Kid","Alleyway","Qix","Gargoyle's Quest","Harvest Moon GB","Mole Mania","Dragon Warrior Monsters 2","Harvest Moon 3 GBC","Mario Golf","Pokémon Trading Card Game 2","Metal Gear: Ghost Babel","Toki Tori","Survival Kids","Legend of the River King 2","Tetris DX","Dragon Warrior Monsters","Perfect Dark","Wave Race 64","Diddy Kong Racing","Mario Party 2","Pokémon Snap","1080° Snowboarding","Conker's Bad Fur Day","F-Zero X","Star Wars: Rogue Squadron","Space Harrier","Wonder Boy","Double Dragon","Asterix","The Lucky Dime Caper","Castle of Illusion","Land of Illusion","Ghouls 'n Ghosts","Road Rash","Sonic the Hedgehog 3","Shining Force II","Comix Zone","ToeJam & Earl","Phantasy Star II","Road Rash II","Thunder Force IV","The Revenge of Shinobi","Columns III","Defenders of Oasis","GG Aleste","Mickey Mouse: Castle of Illusion","Mickey's Ultimate Challenge","Wonder Boy: The Dragon's Trap","Woody Pop","Radiant Silvergun","Burning Rangers","Sega Touring Car Championship","Die Hard Arcade","Daytona USA","The House of the Dead","Fighting Vipers","Shining the Holy Ark","Dungeons & Dragons Collection","Albert Odyssey: Legend of Eldean","Rez","Sonic Adventure","Virtua Tennis 2","ChuChu Rocket!","The Typing of the Dead","Grandia II","Ecco the Dolphin: Defender of the Future","Resident Evil 3: Nemesis","Dead or Alive 2","Final Fantasy IX","Final Fantasy VIII","Silent Hill","Dino Crisis","Wipeout 3","Crash Team Racing","Vagrant Story","Suikoden II","Grand Theft Auto: Vice City","Grand Theft Auto III","Devil May Cry 3: Dante's Awakening","Kingdom Hearts II","Okami","Bully","Ratchet & Clank 3","Jak II","Burnout 3: Takedown","Dragon Quest VIII: Journey of the Cursed King","Grand Theft Auto: Vice City Stories","Dissidia 012 Final Fantasy","Persona 3 Portable","LittleBigPlanet","Wipeout Pure","Final Fantasy Tactics: The War of the Lions","Jeanne d'Arc","Tekken: Dark Resurrection","Midnight Club 3: DUB Edition","Burnout Legends","Pokémon Argent / Or","Super Mario Land","The Legend of Zelda: Link’s Awakening DX","Kirby’s Block Ball","Kirby’s Star Stacker","Donkey Kong Land","Donkey Kong Land 2","Donkey Kong Land III","Wario Land II","Pokémon Puzzle Challenge","The Legend of Zelda: Link’s Awakening","Gargoyle’s Quest","Castlevania II: Belmont’s Revenge","Castlevania: The Adventure","Kid Icarus: Of Myths and Monsters","Operation C","Mega Man: Dr. Wily’s Revenge","Mega Man II","Mega Man III","Mega Man IV","Mega Man V","For the Frog the Bell Tolls","Navy SEALs","The Sword of Hope II","Kirby’s Pinball Land","Pokémon Bleu","Pokémon Puzzle League","Dragon Warrior Monsters 2: Cobi’s Journey","Dragon Warrior Monsters 2: Tara’s Adventure","Donkey Kong Country 2","Donkey Kong Country 3","Resident Evil Gaiden","Azure Dreams","Cannon Fodder","Tomb Raider: Curse of the Sword","Bugs Bunny: Crazy Castle 3","The Smurfs’ Nightmare","Hamtaro: Ham-Hams Unite!","Hamtaro: Ham-Ham Heartbreak","Mr. Driller","Rayman","Survival Kids 2","Dragon Quest Monsters","Conker’s Pocket Tales","Pocket Bomberman","Bomberman Max: Blue Champion","Bomberman Max: Red Challenger","Wendy: Every Witch Way","The Fish Files","Banjo-Tooie","Paper Mario","The Legend of Zelda: Ocarina of Time – Master Quest","Mario Party","Mario Party 3","Pokémon Stadium 2","Kirby 64: The Crystal Shards","Yoshi’s Story","Excitebike 64","1080° Avalanche","WWF No Mercy","Harvest Moon 64","Mischief Makers","Goemon’s Great Adventure","Mystical Ninja Starring Goemon","Blast Corps","Jet Force Gemini","Turok 2: Seeds of Evil","Doom 64","Quake II","Star Wars: Episode I Racer","Ridge Racer 64","International Superstar Soccer 64","Pilotwings 64","Body Harvest","Beetle Adventure Racing","Snowboard Kids 2","Sonic Blast","Wonder Boy in Monster World","Wonder Boy III: The Dragon’s Trap","Asterix and the Secret Mission","Asterix and the Great Rescue","The Lucky Dime Caper Starring Donald Duck","Deep Duck Trouble Starring Donald Duck","Castle of Illusion Starring Mickey Mouse","Land of Illusion Starring Mickey Mouse","The Ninja","Kenseiden","Power Strike","Power Strike II","Zillion","Zillion II: The Tri Formation","Rastan","Psycho Fox","Krusty’s Fun House","California Games","Fantasy Zone II","Fantasy Zone: The Maze","Choplifter","Enduro Racer","Golvellius: Valley of Doom","Master of Darkness","Lemmings","Aerial Assault","Sonic the Hedgehog CD","Sonic 3D: Flickies’ Island","Sonic Spinball","Streets of Rage 3","Shining Force","Shining in the Darkness","Landstalker: The Treasures of King Nole","Beyond Oasis","Light Crusader","Dynamite Headdy","Rocket Knight Adventures","Castlevania: Bloodlines","Contra: Hard Corps","Ecco the Dolphin","Ecco: The Tides of Time","Aladdin","World of Illusion Starring Mickey Mouse and Donald Duck","QuackShot Starring Donald Duck","Earthworm Jim 2","Alien Soldier","Thunder Force III","Herzog Zwei","General Chaos","Micro Machines 2: Turbo Tournament","M.U.S.H.A.","Splatterhouse 2","Alien 3","Sonic the Hedgehog: Triple Trouble","Sonic Drift 2","Sonic Labyrinth","Shining Force II: The Sword of Hajya","Shining Force Gaiden: Final Conflict","The GG Shinobi II","Wonder Boy: The Dragon’s Trap","Dr. Robotnik’s Mean Bean Machine","GG Aleste 2","Tails Adventure","Baku Baku Animal","Nazo Puyo","Crystal Warriors","Factory Panic","Sylvan Tale","Panzer Dragoon Mini","Arena: Maze of Death","Shenmue II","Power Stone","Marvel vs. Capcom","Street Fighter III: 3rd Strike","Capcom vs. SNK 2","Garou: Mark of the Wolves","Guilty Gear X","Virtua Fighter 3tb","Daytona USA 2001","Metropolis Street Racer","F355 Challenge","Crazy Taxi 2","Space Channel 5","Space Channel 5: Part 2","Samba de Amigo","Seaman","Phantasy Star Online Ver. 2","Record of Lodoss War","Bangai-O","Giga Wing 2","Zero Gunner 2","Mars Matrix","The King of Fighters Dream Match 1999","Dynamite Cop","Blue Stinger","Illbleed","Toy Commander","Pen Pen TriIcelon","Tokyo Xtreme Racer 2","E.G.G.: Elemental Gimmick Gear","Final Fantasy Tactics","Chrono Cross","Xenogears","Suikoden","Valkyrie Profile","Legend of Dragoon","Breath of Fire III","Breath of Fire IV","Alundra","Parasite Eve","Parasite Eve II","Dino Crisis 2","Resident Evil","Ape Escape","Medievil","Medievil 2","Spyro 2: Gateway to Glimmer","Spyro: Year of the Dragon","Crash Bandicoot","Crash Bandicoot 2: Cortex Strikes Back","Tomb Raider II","Tomb Raider III","Wipeout","Wipeout 2097","Ridge Racer Type 4","Driver","Einhander","Bushido Blade","Tenchu: Stealth Assassins","Klonoa: Door to Phantomile","ICO","Kingdom Hearts: Chain of Memories","Final Fantasy XII","Final Fantasy X-2","Persona 4","Shin Megami Tensei: Nocturne","Ōkami","Jak 3","Ratchet & Clank","Ratchet & Clank: Going Commando","Ratchet & Clank: Up Your Arsenal","Sly 2: Band of Thieves","Sly 3: Honor Among Thieves","Prince of Persia: The Two Thrones","Devil May Cry","Devil May Cry 2","Tony Hawk’s Underground 2","Ace Combat 5: The Unsung War","Persona 3","Ratchet: Deadlocked","Sly Cooper and the Thievius Raccoonus","God of War: Ghost of Sparta","Monster Hunter Freedom","Monster Hunter Freedom 2","Monster Hunter Portable 3rd","Tactics Ogre: Let Us Cling Together","Final Fantasy II","Final Fantasy III","Final Fantasy IV: The Complete Collection","Persona 2: Innocent Sin","Persona 2: Eternal Punishment","Persona","The 3rd Birthday","Ys: The Oath in Felghana","Ys Seven","Dissidia Final Fantasy","Kingdom Hearts: Birth by Sleep","Kingdom Hearts: Birth by Sleep Final Mix","Valkyria Chronicles II","Disgaea: Afternoon of Darkness","Disgaea 2: Dark Hero Days","Jeanne d’Arc","LocoRoco","LocoRoco 2","Everybody’s Golf","Wipeout Pulse","Metal Gear Acid 2","Ridge Racer","Syphon Filter: Dark Mirror","Exit","Astérix","Harry Potter","Beyoncé","Mario","Dark Vador","Tour Eiffel","Shrek","Céline Dion","Pikachu","Titanic","Batman","Kylian Mbappé","Barbie","Sonic","Napoléon","Spider-Man","Zidane","La Casa de Papel","Ratatouille","Stromae","James Bond","Elsa","Bob l’éponge","Taylor Swift","Gandalf","Minecraft","Goku","Indiana Jones","Adèle","Homer Simpson","Léonard de Vinci","Joker","One Piece","Mickey","Lady Gaga","Bob Marley","Iron Man","Koh-Lanta","Cendrillon","Johnny Hallyday","Fortnite","Cléopâtre","Le Roi Lion","Ninja","Père Noël","Dracula","Mr Bean","Lara Croft","Oppenheimer","Les Minions","Superman","Daft Punk","Shakira","Tintin","Pac-Man","Voldemort","Rihanna","Le Titanic","Gollum","Avatar","Snoop Dogg","Peppa Pig","Mario Kart","Sherlock Holmes","Mulan","The Rock","GTA","Jésus","Crocodile Dundee","Gérard Depardieu","WALL-E","Kermit","Usain Bolt","Popeye","La Joconde","Dora l’exploratrice","King Kong","Robocop","Coco Chanel","E.T.","Pulp Fiction","Le Grinch","MrBeast","Sailor Moon","Le Père Fouras","Kendrick Lamar","Babar","Gremlins","Neymar","Le Petit Prince","Freddy Krueger","Ariana Grande","Le Seigneur des anneaux","Groot","Mona Lisa","Scooby-Doo","Charles de Gaulle","James Cameron","Steven Spielberg","Tom Cruise","Brad Pitt","Angelina Jolie","Meryl Streep","Leonardo DiCaprio","Julia Roberts","Dwayne Johnson","Will Smith","Morgan Freeman","Jackie Chan","Keanu Reeves","Johnny Depp","Marion Cotillard","Omar Sy","Jean Dujardin","Louis de Funès","Bourvil","Alain Chabat","Jamel Debbouze","Florence Foresti","Gad Elmaleh","François Damiens","Kad Merad","Jean Reno","Audrey Tautou","Sophie Marceau","Catherine Deneuve","Orelsan","Jul","Soprano","Bigflo et Oli","Gims","Aya Nakamura","Mylène Farmer","Louane","Angèle","Sting","Elton John","Freddie Mercury","Madonna","Michael Jackson","Prince","Elvis Presley","The Beatles","Nirvana","Metallica","AC/DC","Coldplay","Queen","Eminem","Drake","The Weeknd","Justin Bieber","Billie Eilish","Dua Lipa","Ed Sheeran","Bruno Mars","Renaud","Francis Cabrel","Michel Sardou","Florent Pagny","Patrick Bruel","Charles Aznavour","Édith Piaf","Serge Gainsbourg","Jacques Brel","Georges Brassens","Mozart","Beethoven","Van Gogh","Pablo Picasso","Salvador Dalí","Marie Curie","Albert Einstein","Isaac Newton","Galilée","Jules César","Napoléon Bonaparte","Charlemagne","Louis XIV","Marie-Antoinette","Victor Hugo","Molière","Jules Verne","Simone Veil","Nelson Mandela","Martin Luther King","Mahatma Gandhi","Barack Obama","Winston Churchill","reine Elizabeth II","Cristiano Ronaldo","Lionel Messi","Antoine Griezmann","Thierry Henry","Roger Federer","Rafael Nadal","Serena Williams","Michael Jordan","LeBron James","Tony Parker","Teddy Riner","Zinédine Zidane","Michael Phelps","Lewis Hamilton","Ayrton Senna","Ousmane Dembélé","Olivier Giroud","Didier Deschamps","Tony Stark","Captain America","Thor","Black Panther","Wonder Woman","Aquaman","Hulk","Wolverine","Deadpool","Thanos","Scarlett Witch","Black Widow","Doctor Strange","Captain Marvel","Flash","Green Lantern","Harley Quinn","Catwoman","Lex Luthor","Darkseid","Yoda","Chewbacca","Princesse Leia","Luke Skywalker","Obi-Wan Kenobi","R2-D2","C-3PO","Boba Fett","Grogu","Chucky","Annabelle","Jack Sparrow","Barbe Noire","Peter Pan","Alice au pays des merveilles","Le Chapelier fou","Pinocchio","Peter Parker","Mary Poppins","Winnie l’ourson","Tigrou","Bugs Bunny","Daffy Duck","Tom et Jerry","La Panthère rose","Garfield","Lucky Luke","Les Dalton","Spirou","Fantasio","Gaston Lagaffe","Marsupilami","Titeuf","Dragon Ball","Naruto","Sasuke","Luffy","Zoro","Totoro","Princesse Mononoké","Astro Boy","Doraemon","Hello Kitty","Kirby","Donkey Kong","Bowser","Luigi","Princesse Peach","Yoshi","Link","Zelda","Ganondorf","Samus Aran","Spyro","Sackboy","Master Chief","Kratos","Geralt de Riv","Ellie","Joel","Among Us","Fall Guys","Les Sims","World of Warcraft","League of Legends","Overwatch"];
  React.useEffect(() => {
    if (gamePhase !== "play") return;
    if (seconds <= 0) {
      if (wordIndex >= 19) setGamePhase("pass");
      else { setWordIndex(i => i + 1); setSeconds(30); }
      return;
    }
    const timer = window.setTimeout(() => setSeconds(s => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [gamePhase, seconds, wordIndex]);
  React.useEffect(() => {
    if (pictionaryPhase !== "play") return;
    if (pictionarySeconds <= 0) {
      if (pictionaryWordIndex >= 19) setPictionaryPhase("pass");
      else { setPictionaryWordIndex(i => i + 1); setPictionarySeconds(30); }
      return;
    }
    const timer = window.setTimeout(() => setPictionarySeconds(s => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [pictionaryPhase, pictionarySeconds, pictionaryWordIndex]);
  function startPictionary() {
    const names = pictionaryPlayersText.split(/[,;\n]/).map(x => x.trim()).filter(Boolean);
    if (names.length < 2) return;
    const pool = [...timeWords].sort(() => Math.random() - .5);
    setPictionaryPlayers(names);
    setPictionaryScore(Object.fromEntries(names.map(n => [n, 0])));
    setPictionaryWords(pool);
    setPictionaryTurn(0); setPictionaryWordIndex(0); setPictionarySeconds(30);
    setPictionaryPhase("ready"); setPictionarySetup(false);
  }
  function nextPictionaryPlayer() {
    if (pictionaryTurn + 1 >= pictionaryPlayers.length) setPictionaryPhase("results");
    else { setPictionaryTurn(i => i + 1); setPictionaryWordIndex(0); setPictionarySeconds(30); setPictionaryPhase("ready"); }
  }
  function nextPictionaryWord(found) {
    if (found) setPictionaryScore(v => ({...v,[pictionaryPlayers[pictionaryTurn]]:(v[pictionaryPlayers[pictionaryTurn]] || 0)+1}));
    if (pictionaryWordIndex >= 19) setPictionaryPhase("pass");
    else { setPictionaryWordIndex(i => i + 1); setPictionarySeconds(30); }
  }
  function startTimeUp() {
    const names = playersText.split(/[,;\n]/).map(x => x.trim()).filter(Boolean);
    if (names.length < 2) return;
    const pool = [...timeWords].sort(() => Math.random() - .5);
    setPlayers(names); setScore(Object.fromEntries(names.map(n => [n, 0]))); setWords(pool);
    setTurnIndex(0); setWordIndex(0); setSeconds(30); setGamePhase("ready"); setTimeSetup(false);
  }
  function nextPlayer() {
    if (turnIndex + 1 >= players.length) setGamePhase("results");
    else { setTurnIndex(i => i + 1); setWordIndex(0); setSeconds(30); setGamePhase("ready"); }
  }
  return <main className="zouk-page">
    <nav className="zouk-nav">
      <a className="zouk-nav-logo" href="/zoukerie/"><img src="/assets/la-zoukerie-logo.png" alt="La Zoukerie"/><span>la zoukerie</span></a>
      <div className="zouk-nav-links"><a href="#activites">Nos activités</a><a href="#esprit">L’esprit Zoukerie</a></div>
    </nav>
    <section className="zouk-welcome">
      <div className="zoukerie-install-placement"><InstallZoukerieButton/></div>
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
        <a href="/zoukerie/flechettes/" className="zouk-activity darts-card"><div className="zouk-activity-top"><span>02 — À LA CIBLE</span><span className="zouk-mini-icon">✳</span></div><div className="zouk-illustration darts-illustration"><div className="zouk-board"><i></i><b>🎯</b></div><span className="zouk-dart dart-a">➤</span><span className="zouk-dart dart-b">➤</span></div><h3>Fléchettes</h3><p>Un peu d’adresse, beaucoup de mauvaise foi et toujours une revanche à prendre.</p><span className="zouk-coming">Préparer une partie ↗</span></a>
        <button type="button" className="zouk-activity chill-card chill-card-button" onClick={() => setChillOpen(true)}><div className="zouk-activity-top"><span>03 — TRANQUILLOU</span><span className="zouk-mini-icon">☼</span></div><div className="zouk-illustration chill-illustration"><span className="zouk-beer">🍺</span><span className="zouk-stars">✦ ✧ ✦</span><span className="zouk-heart">♥</span></div><h3>Le coin chill</h3><p>Des jeux, des petits défis et de quoi faire durer les soirées entre amis.</p><span className="zouk-coming">Découvrir les jeux ↗</span></button>
      </div>
    </section>
    {chillOpen && <div className="chill-modal-backdrop" role="presentation" onClick={() => setChillOpen(false)}><section className="chill-modal" role="dialog" aria-modal="true" aria-labelledby="chill-modal-title" onClick={event => event.stopPropagation()}><button type="button" className="chill-modal-close" aria-label="Fermer" onClick={() => setChillOpen(false)}>×</button><span className="zouk-overline">03 — TRANQUILLOU</span><h2 id="chill-modal-title">Le coin <em>chill</em> ☼</h2><p>Choisissez votre jeu et que la soirée commence !</p><div className="chill-games-list"><button type="button" className="chill-game-row chill-game-button" onClick={() => {setTimeSetup(true);setChillOpen(false);}}><span className="chill-game-icon">⏳</span><span><strong>Time’s Up</strong><small>30 secondes par mot · 20 mots par joueur</small></span><b className="chill-game-status">Jouer ↗</b></button><button type="button" className="chill-game-row chill-game-button" onClick={() => {setPictionarySetup(true);setChillOpen(false);}}><span className="chill-game-icon">🎨</span><span><strong>Pictionary</strong><small>Dessine et fais deviner · 30 secondes par mot</small></span><b className="chill-game-status">Jouer ↗</b></button></div></section></div>}
    {pictionarySetup && <div className="chill-modal-backdrop" onClick={() => setPictionarySetup(false)}><section className="chill-modal" role="dialog" aria-modal="true" onClick={e => e.stopPropagation()}><button className="chill-modal-close" onClick={() => setPictionarySetup(false)}>×</button><span className="zouk-overline">PICTIONARY</span><h2>Qui dessine ce soir ?</h2><p>Ajoute les prénoms, séparés par une virgule. Chacun aura 20 mots à dessiner, tirés de la même liste que Time’s Up.</p><textarea className="timeup-players-input" value={pictionaryPlayersText} onChange={e => setPictionaryPlayersText(e.target.value)} placeholder="Chroma, Alex, Camille, ..."/><button className="timeup-primary" disabled={pictionaryPlayersText.split(/[,;\n]/).filter(x=>x.trim()).length < 2} onClick={startPictionary}>Lancer la partie</button></section></div>}
    {pictionaryPhase !== "setup" && <div className="chill-modal-backdrop"><section className="chill-modal timeup-modal" role="dialog" aria-modal="true">
      {pictionaryPhase === "ready" && <><span className="zouk-overline">À TON TOUR</span><h2>{pictionaryPlayers[pictionaryTurn]}</h2><p>Prends le téléphone, regarde ton mot sans le montrer, puis dessine-le sur papier ou tableau.</p><button className="timeup-primary" onClick={() => {setPictionaryPhase("play");setPictionarySeconds(30);}}>Afficher mon mot</button></>}
      {pictionaryPhase === "play" && <><span className="zouk-overline">JOUEUR {pictionaryTurn+1}/{pictionaryPlayers.length} · MOT {pictionaryWordIndex+1}/20</span><h2>{pictionaryPlayers[pictionaryTurn]}</h2><div className="timeup-clock">00:{String(pictionarySeconds).padStart(2,"0")}</div><div className="timeup-word">{pictionaryWords[pictionaryWordIndex]}</div><p>Fais deviner ce mot uniquement avec ton dessin !</p><button className="timeup-primary" onClick={() => nextPictionaryWord(true)}>Mot trouvé ✓</button><button className="timeup-skip" onClick={() => nextPictionaryWord(false)}>Passer ce mot</button></>}
      {pictionaryPhase === "pass" && <><span className="zouk-overline">FIN DES 20 MOTS</span><h2>Bien joué {pictionaryPlayers[pictionaryTurn]} !</h2><p>Tu as fait deviner <strong>{pictionaryScore[pictionaryPlayers[pictionaryTurn]] || 0} dessins</strong>.</p><button className="timeup-primary" onClick={nextPictionaryPlayer}>{pictionaryTurn+1 < pictionaryPlayers.length ? `Passer le téléphone à ${pictionaryPlayers[pictionaryTurn+1]}` : "Voir les résultats"}</button></>}
      {pictionaryPhase === "results" && <><span className="zouk-overline">RÉSULTATS FINAUX</span><h2>Le classement 🏆</h2><div className="timeup-results">{[...pictionaryPlayers].sort((a,b)=>(pictionaryScore[b]||0)-(pictionaryScore[a]||0)).map((name,i)=><div className="timeup-result-row" key={name}><strong>{i+1}. {name}</strong><b>{pictionaryScore[name]||0} mots</b></div>)}</div><button className="timeup-primary" onClick={() => {setPictionaryPhase("setup");setPictionaryPlayersText("");setChillOpen(true);}}>Terminer</button></>}
    </section></div>}
    {timeSetup && <div className="chill-modal-backdrop" onClick={() => setTimeSetup(false)}><section className="chill-modal" role="dialog" aria-modal="true" onClick={e => e.stopPropagation()}><button className="chill-modal-close" onClick={() => setTimeSetup(false)}>×</button><span className="zouk-overline">TIME’S UP</span><h2>Qui joue ce soir ?</h2><p>Ajoute les prénoms, séparés par une virgule. Chacun aura 20 mots à faire deviner.</p><textarea className="timeup-players-input" value={playersText} onChange={e => setPlayersText(e.target.value)} placeholder="Chroma, Alex, Camille, ..."/><button className="timeup-primary" disabled={playersText.split(/[,;\n]/).filter(x=>x.trim()).length < 2} onClick={startTimeUp}>Lancer la partie</button></section></div>}
    {gamePhase !== "setup" && <div className="chill-modal-backdrop"><section className="chill-modal timeup-modal" role="dialog" aria-modal="true">
      {gamePhase === "ready" && <><span className="zouk-overline">À TON TOUR</span><h2>{players[turnIndex]}</h2><p>Prends le téléphone, puis lance tes 20 mots.</p><button className="timeup-primary" onClick={() => {setGamePhase("play");setSeconds(30);}}>C’est parti !</button></>}
      {gamePhase === "play" && <><span className="zouk-overline">JOUEUR {turnIndex+1}/{players.length} · MOT {wordIndex+1}/20</span><h2>{players[turnIndex]}</h2><div className="timeup-clock">00:{String(seconds).padStart(2,"0")}</div><div className="timeup-word">{words[wordIndex]}</div><p>Fais deviner le mot avant la fin du temps !</p><button className="timeup-primary" onClick={() => {setScore(v => ({...v,[players[turnIndex]]:v[players[turnIndex]]+1}));if(wordIndex>=19)setGamePhase("pass");else {setWordIndex(i=>i+1);setSeconds(30);}}}>Mot trouvé ✓</button><button className="timeup-skip" onClick={() => {if(wordIndex>=19)setGamePhase("pass");else {setWordIndex(i=>i+1);setSeconds(30);}}}>Passer ce mot</button></>}
      {gamePhase === "pass" && <><span className="zouk-overline">FIN DES 20 MOTS</span><h2>Bien joué {players[turnIndex]} !</h2><p>Tu as fait deviner <strong>{score[players[turnIndex]] || 0} mots</strong>.</p><button className="timeup-primary" onClick={nextPlayer}>{turnIndex+1 < players.length ? `Passer le téléphone à ${players[turnIndex+1]}` : "Voir les résultats"}</button></>}
      {gamePhase === "results" && <><span className="zouk-overline">RÉSULTATS FINAUX</span><h2>Le classement 🏆</h2><div className="timeup-results">{[...players].sort((a,b)=>score[b]-score[a]).map((name,i)=><div className="timeup-result-row" key={name}><strong>{i+1}. {name}</strong><b>{score[name]} mots</b></div>)}</div><button className="timeup-primary" onClick={() => {setGamePhase("setup");setPlayersText("");setChillOpen(true);}}>Terminer</button></>}
    </section></div>}
    <section className="zouk-manifesto" id="esprit"><span>🍻</span><div><span className="zouk-overline">LA PHILOSOPHIE MAISON</span><h2>Pas besoin d’occasion.<br/><em>Juste d’être ensemble.</em></h2></div><p>De la bonne humeur, des classiques musicaux et des souvenirs à fabriquer. Bienvenue dans la Zoukerie.</p></section>
    <footer className="zouk-footer"><span>LA ZOUKERIE</span><span>FAIT AVEC ♥ POUR LES COPAINS</span></footer>
  </main>;
}


function BlindtestPage() {
  const [sessions, setSessions] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [historyTab, setHistoryTab] = useState("team");
  const [creating, setCreating] = useState(false);
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0,10));
  const [roundCount, setRoundCount] = useState(2);
  const [mode, setMode] = useState("friends");
  const [teamName, setTeamName] = useState("");
  const [teamMembersText, setTeamMembersText] = useState("");
  const [teamRoundPoints, setTeamRoundPoints] = useState(["","",""]);
  const [teamRoundRanks, setTeamRoundRanks] = useState(["","",""]);
  const [teamCount, setTeamCount] = useState("");
  const [participantsText, setParticipantsText] = useState("");
  const [themes, setThemes] = useState(["","",""]);
  const [draftScores, setDraftScores] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const active = sessions.find(s => s.id === activeId);
  const draftParticipants = participantsText.split(/[,;\n]/).map(x=>x.trim()).filter(Boolean);
  const isTeam = active?.mode === "team";
  const teamRankCounts = (sessions || []).filter(session => session.mode === "team").reduce((counts, session) => {
    (session.rounds || []).forEach(round => {
      const rank = Number(round.teamRank);
      if (Number.isInteger(rank) && rank >= 1) {
        const bucket = rank >= 5 ? "5plus" : String(rank);
        counts[bucket] += 1;
      }
    });
    return counts;
  }, { "1": 0, "2": 0, "3": 0, "4": 0, "5plus": 0 });
  const totalTeamResults = Object.values(teamRankCounts).reduce((sum, count) => sum + count, 0);
  const friendLeaderboard = (sessions || []).filter(session => session.mode === "friends").reduce((board, session) => {
    const totals = (session.participants || []).map(person => ({
      person,
      score: (session.rounds || []).reduce((sum, round) => sum + (Number(round.scores?.[person.id]) || 0), 0)
    })).sort((a, b) => b.score - a.score);
    let previousScore = null;
    let currentRank = 0;
    totals.forEach((entry, index) => {
      if (previousScore === null || entry.score !== previousScore) currentRank = index + 1;
      previousScore = entry.score;
      const key = String(entry.person.name || "").trim().toLocaleLowerCase("fr-FR");
      if (!key) return;
      if (!board[key]) board[key] = { name: entry.person.name.trim(), wins: 0, appearances: 0 };
      board[key].appearances += 1;
      if (currentRank === 1) board[key].wins += 1;
    });
    return board;
  }, {});
  const friendLeaderboardRows = Object.values(friendLeaderboard).map(player => ({
    ...player,
    ratio: player.appearances ? player.wins / player.appearances : 0
  })).sort((a, b) => b.ratio - a.ratio || b.wins - a.wins || b.appearances - a.appearances || a.name.localeCompare(b.name, "fr"));
  const teamSessions = sessions.filter(session => session.mode === "team");
  const friendSessions = sessions.filter(session => session.mode === "friends");

  async function loadSessions() {
    try {
      setLoading(true); setError("");
      const response = await fetch("/api/blindtests");
      if (!response.ok) throw new Error("Impossible de charger les blindtests.");
      const data = await response.json();
      setSessions(Array.isArray(data.blindtests) ? data.blindtests : []);
    } catch (err) { setError(err.message || "Erreur de connexion au serveur."); }
    finally { setLoading(false); }
  }
  React.useEffect(() => { loadSessions(); }, []);

  async function apiSave(method, url, body) {
    setSaving(true); setError("");
    try {
      const response = await fetch(url,{method,headers:{"Content-Type":"application/json"},body:body?JSON.stringify(body):undefined});
      const data = await response.json().catch(()=>({}));
      if (!response.ok) throw new Error(data.error || "La sauvegarde a échoué.");
      setSessions(Array.isArray(data.blindtests)?data.blindtests:[]);
      return true;
    } catch(err) { setError(err.message || "Erreur de sauvegarde."); return false; }
    finally { setSaving(false); }
  }

  function startCreation() {
    setActiveId(null); setCreating(true); setTitle("");
    setDate(new Date().toISOString().slice(0,10)); setRoundCount(2);
    setMode("friends"); setRoundCount(1); setTeamName(""); setTeamMembersText(""); setTeamRoundPoints(["","",""]); setTeamRoundRanks(["","",""]); setTeamCount("");
    setParticipantsText(""); setThemes(["",""]); setDraftScores({}); setError("");
  }

  function updateDraftScore(roundIndex, personIndex, value) {
    const score = value === "" ? "" : Math.max(0, Number(value)||0);
    setDraftScores(previous => ({...previous,[`${roundIndex}-${personIndex}`]:score}));
  }

  async function createSession(e) {
    e.preventDefault();
    if (mode === "friends" && !draftParticipants.length) {
      setError("Ajoute au moins un joueur avant de terminer le blindtest."); return;
    }
    if (mode === "team" && !teamName.trim()) {
      setError("Indique le nom de ton équipe."); return;
    }
    const teamMembers = teamMembersText.split(/[,;\n]/).map(name=>name.trim()).filter(Boolean);
    if (mode === "team" && !teamMembers.length) {
      setError("Ajoute au moins un membre dans ton équipe."); return;
    }
    if (mode === "team" && Array.from({length:roundCount},(_,i)=>teamRoundRanks[i]).some(rank=>!Number.isInteger(Number(rank)) || Number(rank)<1)) {
      setError("Indique un classement valide pour chaque manche (1 pour la première place)."); return;
    }
    const participants = mode === "friends"
      ? draftParticipants.map((name,i)=>({id:`p${i}-${crypto.randomUUID()}`,name}))
      : [];
    const rounds = Array.from({length:roundCount},(_,roundIndex)=>({
      theme: themes[roundIndex] || "",
      scores: mode === "friends"
        ? Object.fromEntries(participants.map((person,personIndex)=>[person.id,draftScores[`${roundIndex}-${personIndex}`] ?? ""]))
        : {}
    }));
    const item = {
      id: crypto.randomUUID(),
      title: title.trim() || "Blindtest",
      date,
      mode,
      team: mode === "team" ? {
        name: teamName.trim(),
        members: teamMembers,
        totalTeams: teamCount === "" ? null : Math.max(1, Number(teamCount))
      } : null,
      participants,
      rounds: mode === "team" ? rounds.map((round,index)=>({...round, teamPoints: teamRoundPoints[index] === "" ? 0 : Math.max(0,Number(teamRoundPoints[index])||0), teamRank: Number(teamRoundRanks[index])})) : rounds,
      createdAt: Date.now()
    };
    if (await apiSave("POST","/api/blindtests",item)) {
      setActiveId(item.id); setCreating(false);
      setTitle(""); setParticipantsText(""); setThemes(["","",""]); setDraftScores({});
    }
  }

  function total(personId) {
    return (active?.rounds || []).reduce((sum,r)=>sum+(Number(r.scores?.[personId])||0),0);
  }

  function roundTotal(round, personId) {
    return Number(round?.scores?.[personId]) || 0;
  }

  function addFriendRound() {
    setRoundCount(count => count + 1);
    setThemes(previous => [...Array.from({length: count}, (_,i)=>previous[i] ?? ""), ""]);
  }

  async function deleteSession(id) {
    if(window.confirm("Supprimer ce blindtest et tous ses résultats ?")) {
      if(await apiSave("DELETE",`/api/blindtests/${id}`)) setActiveId(null);
    }
  }

  function sessionSummary(session) {
    if (session.mode === "team") {
      const team = session.team || {};
      const ranks = (session.rounds || []).map((round,index)=>`M${index+1} : #${round.teamRank || "—"}`).join(" · ");
      return `${team.name || "Notre équipe"} · ${session.rounds.length} manche${session.rounds.length > 1 ? "s" : ""}`;
    }
    const winner = [...(session.participants || [])].sort((a,b)=>(session.rounds||[]).reduce((n,r)=>n+(Number(r.scores?.[b.id])||0),0)-(session.rounds||[]).reduce((n,r)=>n+(Number(r.scores?.[a.id])||0),0))[0];
    const winnerScore = winner ? (session.rounds||[]).reduce((n,r)=>n+(Number(r.scores?.[winner.id])||0),0) : 0;
    return `${winner ? `🏆 ${winner.name} · ${winnerScore} pts` : `${session.participants?.length || 0} joueurs`} · 1 blindtest`;
  }

  return <main className="zouk-page bt-page">
    <nav className="zouk-nav"><a className="zouk-nav-logo" href="/zoukerie/"><img src="/assets/la-zoukerie-logo.png" alt="La Zoukerie"/><span>la zoukerie</span></a><a href="/zoukerie/" className="zouk-back">← Le QG</a></nav>
    <section className="bt-wrap">
      <div className="bt-page-heading"><div><span className="zouk-overline">LE CARNET DES SOIRÉES</span><h1>Nos <em>blindtests</em> 🎤</h1><p>Garde une trace des manches, des thèmes et des scores entre copains.</p></div><button className="bt-primary" onClick={startCreation}>＋ Nouveau blindtest</button></div>
      {error && <div className="bt-error">{error} <button onClick={loadSessions}>Réessayer</button></div>}
      {saving && <div className="bt-saving">Sauvegarde en cours…</div>}
      {creating && <form className="bt-create" onSubmit={createSession}>
        <div className="bt-form-head"><div><span className="zouk-overline">NOUVELLE SOIRÉE</span><h2>On sort le buzzer !</h2></div><button type="button" className="bt-close" onClick={()=>setCreating(false)}>×</button></div>
        <div className="bt-fields"><label>Nom de la soirée<input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Ex. Blindtest du vendredi"/></label><label>Date<input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label></div>

        <div className="bt-mode-picker">
          <span className="bt-mode-label">Comment jouez-vous ?</span>
          <div className="bt-mode-options">
            <button type="button" className={`bt-mode-option ${mode==="team"?"selected":""}`} onClick={()=>{setMode("team");setRoundCount(2);}}><span>🍻</span><b>En équipe</b><small>Blindtest en bar : on note notre équipe et son classement à chaque manche.</small></button>
            <button type="button" className={`bt-mode-option ${mode==="friends"?"selected":""}`} onClick={()=>{setMode("friends");setRoundCount(1);}}><span>🎤</span><b>Entre potes</b><small>On saisit les points de chaque joueur et on obtient le classement individuel.</small></button>
          </div>
        </div>

        {mode === "team" ? <div className="bt-team-fields">
          <label>Nom de notre équipe<input value={teamName} onChange={e=>setTeamName(e.target.value)} placeholder="Ex. Les Zoukeurs"/></label>
          <label>Membres de l’équipe <small>(un nom par ligne ou séparé par une virgule)</small><textarea rows="3" value={teamMembersText} onChange={e=>setTeamMembersText(e.target.value)} placeholder={"Chloé\nMax\nAlex"}/></label>
          <div className="bt-team-rank-fields">
            <label>Nombre total d’équipes <small>(facultatif, identique à chaque manche)</small><input type="number" min="1" step="1" value={teamCount} onChange={e=>setTeamCount(e.target.value)} placeholder="Ex. 12"/></label>
          </div>
          <p className="bt-save-hint">Pas besoin d’enregistrer les scores des autres équipes : seul votre résultat est conservé.</p>
        </div> : <>
          <label>Joueurs <small>(un nom par ligne ou séparé par une virgule)</small><textarea rows="3" value={participantsText} onChange={e=>setParticipantsText(e.target.value)} placeholder={"Chloé\nMax\nAlex"} required/></label>
        </>}

        {mode === "team" ? <div className="bt-round-choice"><span>Nombre de manches</span><div><button type="button" className={roundCount===2?"selected":""} onClick={()=>setRoundCount(2)}>2 manches</button><button type="button" className={roundCount===3?"selected":""} onClick={()=>setRoundCount(3)}>3 manches</button></div></div> : <div className="bt-friend-round-count"><span>1 manche = 1 blindtest</span><small>Chaque blindtest sera enregistré séparément dans l’historique.</small></div>}
        <div className="bt-theme-fields">{Array.from({length:roundCount},(_,i)=><label key={`theme-${i}`}>Thème de la manche {i+1}<input value={themes[i] ?? ""} onChange={e=>setThemes(previous=>Array.from({length:Math.max(previous.length,i+1)},(_,j)=>j===i?e.target.value:(previous[j]??"")))} placeholder={["Années 2000, dessins animés…","Génériques, rap français…","Manche surprise…"][i]}/></label>)}</div>

        {mode === "team" && <div className="bt-team-points"><h3>Résultat de notre équipe par manche</h3>{Array.from({length:roundCount},(_,i)=><div className="bt-team-round-input" key={`team-points-${i}`}><strong>Manche {i+1} — {themes[i] || "Thème à définir"}</strong><label>Points obtenus<input type="number" min="0" step="1" value={teamRoundPoints[i] ?? ""} onChange={e=>setTeamRoundPoints(previous=>previous.map((v,j)=>j===i?e.target.value:v))} placeholder="Ex. 18"/></label><label>Notre classement<input type="number" min="1" step="1" value={teamRoundRanks[i] ?? ""} onChange={e=>setTeamRoundRanks(previous=>previous.map((v,j)=>j===i?e.target.value:v))} placeholder="Ex. 2"/></label></div>)}</div>}

        {mode === "friends" && draftParticipants.length > 0 && <div className="bt-draft-scores">
          <h3>Les points du blindtest</h3>
          {Array.from({length:roundCount},(_,roundIndex)=><div className="bt-round" key={`score-round-${roundIndex}`}>
            <div className="bt-round-title"><span>BLINDTEST</span><strong>{themes[roundIndex] || "Thème à définir"}</strong></div>
            <div className="bt-score-table"><div className="bt-score-row bt-score-header"><span>Joueur</span><span>Points</span></div>
              {draftParticipants.map((person,personIndex)=><label className="bt-score-row" key={`${roundIndex}-${personIndex}`}><span>{person}</span><input type="number" min="0" step="1" value={draftScores[`${roundIndex}-${personIndex}`] ?? ""} onChange={e=>updateDraftScore(roundIndex,personIndex,e.target.value)} placeholder="0"/></label>)}
            </div>
          </div>)}
        </div>}
        <button className="bt-primary" type="submit" disabled={saving}>Finir le Blindtest →</button>
        <p className="bt-save-hint">La soirée sera enregistrée dans l’historique uniquement lorsque tu appuieras sur « Finir le Blindtest ».</p>
      </form>}

      {loading ? <div className="bt-empty">Chargement des soirées…</div> : active ? <section className="bt-detail">
        <div className="bt-detail-head"><div><button className="bt-text-button" onClick={()=>setActiveId(null)}>← Tous les blindtests</button><h2>{active.title}</h2><p>{new Date(active.date+"T12:00:00").toLocaleDateString("fr-FR",{day:"numeric",month:"long",year:"numeric"})} · {active.mode === "team" ? "Format équipe" : `${active.participants?.length || 0} joueurs`} · {active.rounds.length} manches</p></div><button className="bt-delete" onClick={()=>deleteSession(active.id)}>Supprimer</button></div>
        {active.mode === "team" ? <div className="bt-team-result"><span>🍻 NOTRE ÉQUIPE</span><h3>{active.team?.name || "Notre équipe"}</h3><div className="bt-team-members"><h4>Les membres</h4><div>{(active.team?.members || []).map((member,i)=><span key={`${member}-${i}`}>{member}</span>)}</div></div></div> : <>
          {active.rounds.map((round,i)=><div className="bt-round" key={i}><div className="bt-round-title"><span>MANCHE {i+1}</span><strong>{round.theme || "Sans thème"}</strong></div><div className="bt-score-table"><div className="bt-score-row bt-score-header"><span>Joueur</span><span>Points</span></div>{active.participants.map(p=><div className="bt-score-row" key={p.id}><span>{p.name}</span><strong>{round.scores?.[p.id] === "" || round.scores?.[p.id] == null ? "—" : round.scores[p.id]}</strong></div>)}</div><div className="bt-ranking bt-round-ranking"><h3>🥇 Classement de la manche {i+1}</h3>{[...active.participants].sort((a,b)=>roundTotal(round,b.id)-roundTotal(round,a.id)).map((p,rankIndex)=><div className="bt-rank-row" key={p.id}><span><b>{rankIndex+1}.</b> {p.name}</span><strong>{roundTotal(round,p.id)} pts</strong></div>)}</div></div>)}
          <div className="bt-ranking bt-global-ranking"><h3>🏆 Classement général</h3>{[...active.participants].sort((a,b)=>total(b.id)-total(a.id)).map((p,i)=><div className="bt-rank-row" key={p.id}><span><b>{i+1}.</b> {p.name}</span><strong>{total(p.id)} pts</strong></div>)}</div>
        </>}
        {active.mode === "team" && <div className="bt-team-rounds">{active.rounds.map((round,i)=><div className="bt-round" key={i}><div className="bt-round-title"><span>MANCHE {i+1}</span><strong>{round.theme || "Sans thème"}</strong></div><div className="bt-team-round-result"><div className="bt-team-round-score">{Number(round.teamPoints)||0} <small>points</small></div><div className="bt-team-rank">{round.teamRank ? `${round.teamRank}${round.teamRank===1?"ère":"ème"} place` : "Classement non renseigné"}</div>{active.team?.totalTeams ? <small>sur {active.team.totalTeams} équipes</small> : null}</div></div>)}</div>}
      </section> : !creating && <section className="bt-list"><div className="bt-list-heading"><h2>Les historiques</h2><span>{sessions.length} blindtest{sessions.length>1?"s":""}</span></div><div className="bt-history-tabs" role="tablist" aria-label="Type d'historique"><button type="button" role="tab" aria-selected={historyTab === "team"} className={historyTab === "team" ? "active" : ""} onClick={()=>setHistoryTab("team")}>🍻 Historique en équipe <small>{teamSessions.length}</small></button><button type="button" role="tab" aria-selected={historyTab === "friends"} className={historyTab === "friends" ? "active" : ""} onClick={()=>setHistoryTab("friends")}>🎤 Historique entre potes <small>{friendSessions.length}</small></button></div>{historyTab === "team" ? <><section className="bt-team-position-stats" aria-label="Statistiques des classements en équipe"><div className="bt-team-position-heading"><div><span>TOUS LES RÉSULTATS EN ÉQUIPE</span><h3>Nos positions cumulées</h3></div><strong>{totalTeamResults} <small>manches</small></strong></div><div className="bt-team-position-grid">{[{key:"1",label:"1ère place",icon:"🥇"},{key:"2",label:"2e place",icon:"🥈"},{key:"3",label:"3e place",icon:"🥉"},{key:"4",label:"4e place",icon:"4️⃣"},{key:"5plus",label:"5e ou plus",icon:"🏅"}].map(item=><div className="bt-team-position-item" key={item.key}><span>{item.icon}</span><strong>{teamRankCounts[item.key]}</strong><small>{item.label}</small></div>)}</div></section>{teamSessions.length===0?<div className="bt-empty"><span>🍻</span><h3>Aucun blindtest en équipe</h3><p>Les soirées en équipe apparaîtront ici.</p><button className="bt-primary" onClick={()=>{startCreation();setMode("team");setRoundCount(2);}}>Créer un blindtest en équipe</button></div>:teamSessions.map(s=><button className="bt-session" key={s.id} onClick={()=>setActiveId(s.id)}><span className="bt-session-icon">🍻</span><span className="bt-session-info"><b>{s.title}</b><small>{new Date(s.date+"T12:00:00").toLocaleDateString("fr-FR")} · {sessionSummary(s)}</small></span><span className="bt-session-team-rankings" aria-label="Classements par manche">{(s.rounds || []).map((r,i)=><span className="bt-session-team-round" key={`${s.id}-round-${i}`}><small>MANCHE {i+1}</small><strong>{r.teamRank ? `${r.teamRank}${r.teamRank===1?"ère":"e"}` : "—"}</strong><em>{Number(r.teamPoints)||0} pts</em></span>)}</span><span className="bt-session-arrow">↗</span></button>)}</> : <><section className="bt-friends-global-stats" aria-label="Classement général entre potes"><div className="bt-team-position-heading"><div><span>CLASSEMENT GÉNÉRAL</span><h3>Les rois du blindtest 🏆</h3></div><strong>{friendSessions.length} <small>blindtests</small></strong></div>{friendLeaderboardRows.length ? <div className="bt-friends-table"><div className="bt-friends-row bt-friends-header"><span>Participant</span><span>Top 1</span><span>Ratio</span><span>Soirées</span></div>{friendLeaderboardRows.map((player,index)=><div className="bt-friends-row" key={player.name.toLocaleLowerCase("fr-FR")}><span><b>{index+1}.</b> {player.name}</span><strong>{player.wins}</strong><strong>{Math.round(player.ratio*100)} %</strong><small>{player.appearances}</small></div>)}</div> : <div className="bt-empty"><span>🎤</span><h3>Pas encore de classement</h3><p>Enregistre des blindtests entre potes pour voir apparaître le classement général.</p></div>}</section>{friendSessions.length===0?<div className="bt-empty"><span>🎶</span><h3>Aucun blindtest entre potes</h3><p>Les soirées entre potes apparaîtront ici.</p><button className="bt-primary" onClick={()=>{startCreation();setMode("friends");}}>Créer un blindtest entre potes</button></div>:friendSessions.map(s=><button className="bt-session" key={s.id} onClick={()=>setActiveId(s.id)}><span className="bt-session-icon">♫</span><span className="bt-session-info"><b>{s.title}</b><small>{new Date(s.date+"T12:00:00").toLocaleDateString("fr-FR")} · {sessionSummary(s)}</small></span><span className="bt-session-ranking friends">🏆 {(s.participants||[]).slice().sort((a,b)=>(s.rounds||[]).reduce((n,r)=>n+(Number(r.scores?.[b.id])||0),0)-(s.rounds||[]).reduce((n,r)=>n+(Number(r.scores?.[a.id])||0),0))[0]?.name || "—"}</span><span className="bt-session-arrow">↗</span></button>)}</>}</section>}
    </section>
  </main>;
}

function Dashboard() {
  return <main className="dashboard">
    <a className="universe-back" href="/chroma/">← UNIVERS</a>
    <header className="topbar"><a className="brand" href="/chroma/" aria-label="Chroma Toolbox accueil"><img src="/assets/chroma-logo.webp" alt=""/><span>CHROMA<span className="brand-light"> TOOLBOX</span></span></a><div className="topbar-right"><span className="status-dot"/> STREAMER KIT <b>v1.0</b></div></header>
    <section className="hero"><div className="hero-copy"><div className="eyebrow"><span/> TON QG DE STREAM</div><h1>CHROMA<br/><em>TOOLBOX</em><span className="spark">✳</span></h1><p>Tout ton univers de stream, réuni au même endroit.</p><a className="jump" href="#tools">EXPLORER LES OUTILS <span>↓</span></a></div><div className="hero-art"><div className="pink-orbit orbit-one"/><div className="pink-orbit orbit-two"/><img src="/assets/beudy.webp" alt="Beudy, la mascotte Chroma"/><div className="beudy-tag">BEUDY APPROUVE <span>♥</span></div></div><div className="hero-sticker">STREAM<br/>SMART<br/><b>✦</b></div></section>
    <section className="tools-section" id="tools"><div className="section-heading"><div><div className="eyebrow"><span/> LA BOÎTE À OUTILS</div><h2>TES OUTILS<span>.</span></h2></div><p>Des petits outils bien pratiques<br/>pour faire vivre le stream.</p></div><div className="tool-grid">
      <a className="tool-card featured" href="/nostal-pick/"><div className="card-top"><span className="tool-number">01 / MINI-JEU</span><span className="arrow">↗</span></div><div className="tool-visual chest-visual"><img src="/chroma-chest-closed.webp" alt="Coffre Nostal'Pick"/></div><div className="card-bottom"><div><h3>NOSTAL’PICK</h3><p>Le coffre à souvenirs vidéoludiques.</p></div><span className="launch">OUVRIR ↗</span></div></a>
      <a className="tool-card featured radar-tool-card" href="/pokemon-radar/"><div className="card-top"><span className="tool-number">02 / POKÉMON</span><span className="arrow">↗</span></div><div className="radar-card-art"><div className="mini-radar"><i/><i/><i/></div><span>SCAN<br/>YOUR<br/>POKÉMON</span></div><div className="card-bottom"><div><h3>POKÉRADAR</h3><p>Détecte un Pokémon au hasard.</p></div><span className="launch">OUVRIR ↗</span></div></a>
      <a className="tool-card featured" href="/chroma-scene/"><div className="card-top"><span className="tool-number">03 / OBS SCENE</span><span className="arrow">↗</span></div><div className="scene-card-art"><div className="scene-card-screen"/><div className="scene-card-side"><i/><i/></div></div><div className="card-bottom"><div><h3>CHROMA SCENE</h3><p>Ta scène de jeu rétro pour OBS.</p></div><span className="launch">OUVRIR ↗</span></div></a>
    </div></section><footer><span>© CHROMATYK · CHROMA TOOLBOX</span><img src="/assets/donate.webp" alt="Donate"/></footer>
  </main>;
}


function DartsPage() {
  const [mode, setMode] = useState("501");
  const [doubleOut, setDoubleOut] = useState(false);
  const [playerName, setPlayerName] = useState("");
  const [players, setPlayers] = useState([]);
  const [started, setStarted] = useState(false);
  const [scores, setScores] = useState([]);
  const [active, setActive] = useState(0);
  const [dartCount, setDartCount] = useState(0);
  const [selectedMultiplier, setSelectedMultiplier] = useState(1);
  const [turnStart, setTurnStart] = useState(501);
  const [turnThrows, setTurnThrows] = useState([]);
  const [history, setHistory] = useState([]);
  const [winner, setWinner] = useState(null);
  const [message, setMessage] = useState("");
  const [dartFx, setDartFx] = useState(null);
  const [cricketMarks, setCricketMarks] = useState([]);
  const [throwLog, setThrowLog] = useState([]);
  const [savedGames, setSavedGames] = useState([]);
  const [selectedSavedGame, setSelectedSavedGame] = useState(null);
  const [historyMode, setHistoryMode] = useState("301");
  const [saveError, setSaveError] = useState("");
  const modes = [
    { value: "301", label: "301", detail: "Partie rapide", icon: "⚡" },
    { value: "501", label: "501", detail: "Le grand classique", icon: "🎯" },
    { value: "701", label: "701", detail: "Pour prolonger", icon: "🏆" },
    { value: "cricket", label: "Cricket", detail: "Cut Throat", icon: "🦗" },
  ];
  function addPlayer(event) {
    event?.preventDefault();
    const name = playerName.trim();
    if (!name || players.some(player => player.toLowerCase() === name.toLowerCase())) return;
    setPlayers(current => [...current, name]); setPlayerName("");
  }
  function removePlayer(index) { setPlayers(current => current.filter((_, i) => i !== index)); }
  function beginGame() {
    const start = Number(mode) || 0;
    setScores(players.map(() => start)); setActive(0); setDartCount(0); setTurnStart(start); setSelectedMultiplier(1);
    setTurnThrows([]); setHistory([]); setThrowLog([]); setWinner(null); setMessage("");
    setCricketMarks(players.map(() => Object.fromEntries([15,16,17,18,19,20,25].map(n => [n,0]))));
    setStarted(true);
  }
  function recordThrow(value, label, multiplier=1) {
    if (winner !== null) return;
    const snapshot = { scores:[...scores], active, dartCount, turnStart, turnThrows:[...turnThrows], cricketMarks:cricketMarks.map(x=>({...x})), winner, message, throwLog:[...throwLog] };
    const playerVisit = dartCount === 0
      ? 1 + throwLog.filter(t => t.player === players[active]).reduce((max,t) => Math.max(max, t.visit || 0), 0)
      : Math.max(1, ...throwLog.filter(t => t.player === players[active]).map(t => t.visit || 1));
    setHistory(h => [...h, snapshot]);
    const fx = label === "Double Bull" ? { kind:"double-bull", title:"DOUBLE BULL !", subtitle:"50 points" }
      : label === "Bull" ? { kind:"bull", title:"BULLSEYE !", subtitle:"25 points" }
      : label === "Miss" ? { kind:"miss", title:"RATÉ !", subtitle:"0 point" }
      : multiplier === 3 ? { kind:"triple", title:"TRIPLE !", subtitle:`${value} points` }
      : multiplier === 2 ? { kind:"double", title:"DOUBLE !", subtitle:`${value} points` } : null;
    if (fx) { setDartFx(fx); setTimeout(() => setDartFx(current => current === fx ? null : current), 1900); }
    let logPoints = mode === "cricket" ? 0 : value;
    let wasBust = false;
    if (mode === "cricket") {
      const target = value;
      const nextMarks = cricketMarks.map(x=>({...x}));
      const before = nextMarks[active][target] || 0;
      const after = Math.min(3, before + multiplier);
      const extra = Math.max(0, before + multiplier - 3) * target;
      nextMarks[active][target] = after;
      // Cut Throat: chaque marque au-delà de la 3e rapporte la valeur
      // de la cible à CHAQUE adversaire qui ne l'a pas encore fermée.
      const nextScores = scores.map((score,i) => {
        if (i === active || (cricketMarks[i][target] || 0) >= 3) return score;
        return score + extra;
      });
      setCricketMarks(nextMarks);
      setScores(nextScores);
      const openCount = players.filter((_,i) => i !== active && (cricketMarks[i][target] || 0) < 3).length;
      logPoints = extra * openCount;
      if (extra > 0) {
        const openNames = players.filter((_,i) => i !== active && (cricketMarks[i][target] || 0) < 3);
        setMessage(openNames.length ? `+${extra} points pour chaque adversaire encore ouvert sur ${target === 25 ? "Bull" : target}.` : `Aucun point : tous les adversaires ont fermé ${target === 25 ? "Bull" : target}.`);
      } else {
        setMessage(after === 3 && before < 3 ? `${target === 25 ? "Bull" : target} fermé !` : `${target === 25 ? "Bull" : target} marqué.`);
      }
      const allClosed = [15,16,17,18,19,20,25].every(n=>nextMarks[active][n]>=3);
      const others = nextScores.filter((_,i)=>i!==active);
      if (allClosed && others.every(score=>nextScores[active] <= score)) {
        setWinner(players[active]);
        const winFx = { kind:"win", title:"VICTOIRE !", subtitle:`${players[active]} ferme toutes les cibles avec le moins de points` };
        setDartFx(winFx);
        setTimeout(() => setDartFx(current => current === winFx ? null : current), 5200);
      }
    } else {
      const remaining = scores[active] - value;
      const validFinish = remaining === 0 && (!doubleOut || multiplier === 2);
      const bust = remaining < 0 || (remaining === 0 && !validFinish);
      wasBust = bust;
      if (bust) { const next = [...scores]; next[active] = turnStart; setScores(next); setMessage("BUST ! Le score de la volée est restauré."); const bustFx = { kind:"bust", title:"BUST !", subtitle:"Volée annulée · score restauré" }; setDartFx(bustFx); setTimeout(() => setDartFx(current => current === bustFx ? null : current), 2400); }
      else { const next = [...scores]; next[active] = remaining; setScores(next); if (validFinish) { setWinner(players[active]); const winFx = { kind:"win", title:"VICTOIRE !", subtitle:`${players[active]} remporte la partie` }; setDartFx(winFx); setTimeout(() => setDartFx(current => current === winFx ? null : current), 3800); } }
    }
    setThrowLog(log => [...log, { player: players[active], label, value, mode, visit: playerVisit, points: logPoints, bust: wasBust }]);
    const nextCount = dartCount + 1;
    const nextThrows = [...turnThrows, label];
    if (mode !== "cricket" && (scores[active]-value < 0 || (scores[active]-value===0 && doubleOut && multiplier!==2))) {
      setTurnThrows([...turnThrows, "BUST"]); setDartCount(3);
    } else { setTurnThrows(nextThrows); setDartCount(nextCount); }
    if (nextCount >= 3 || (mode !== "cricket" && (scores[active]-value < 0 || (scores[active]-value===0 && doubleOut && multiplier!==2)))) {
      const nextPlayer=(active+1)%players.length; setActive(nextPlayer); setDartCount(0); setTurnThrows([]); setTurnStart(nextPlayer===active ? (mode === "cricket" ? 0 : (scores[active] - (scores[active]-value < 0 || (scores[active]-value===0 && doubleOut && multiplier!==2) ? 0 : value))) : scores[nextPlayer]);
      if (!winner) setMessage(message || "Volée terminée.");
    }
  }
  function undo() {
    if (!history.length) return;
    const h=[...history]; const prev=h.pop(); setHistory(h); setScores(prev.scores); setActive(prev.active); setDartCount(prev.dartCount); setTurnStart(prev.turnStart); setTurnThrows(prev.turnThrows); setCricketMarks(prev.cricketMarks); setWinner(prev.winner); setMessage(prev.message); setThrowLog(prev.throwLog || []);
  }
  React.useEffect(() => {
    fetch("/api/dartgames").then(r => { if (!r.ok) throw new Error("Chargement impossible"); return r.json(); })
      .then(data => setSavedGames(Array.isArray(data.games) ? data.games : []))
      .catch(() => setSaveError("Historique indisponible : vérifiez le serveur."));
  }, []);
  React.useEffect(() => {
    if (winner === null || !started) return;
    const match = {
      id: `darts-${Date.now()}-${Math.random().toString(36).slice(2,8)}`,
      date: new Date().toISOString(), mode, doubleOut: mode === "cricket" ? false : doubleOut,
      players: [...players], winner, scores: [...scores], initialScore: Number(mode) || null,
      throws: [...throwLog],
      playerStats: players.map((name,index) => {
        const visits = [...new Set(throwLog.filter(t=>t.player===name).map(t=>t.visit || 1))].map(visit => {
          const darts = throwLog.filter(t=>t.player===name && (t.visit || 1)===visit);
          return { visit, points: darts.some(t=>t.bust) ? 0 : darts.reduce((sum,t)=>sum+(t.points || 0),0), bust: darts.some(t=>t.bust) };
        });
        const total = visits.reduce((sum,v)=>sum+v.points,0);
        return { name, visits:visits.length, totalPoints:total, average:visits.length ? total/visits.length : 0, finalScore:scores[index] };
      }),
      cricketClosures: mode==="cricket" ? players.map((name,index)=>({ name, marks:{...cricketMarks[index]}, points:scores[index] })) : null
    };
    fetch("/api/dartgames", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(match) })
      .then(r => { if (!r.ok) throw new Error("Sauvegarde impossible"); return r.json(); })
      .then(data => setSavedGames(Array.isArray(data.games) ? data.games : []))
      .catch(() => setSaveError("La partie est terminée, mais sa sauvegarde a échoué."));
  }, [winner]);
  const cricketTargets=[20,19,18,17,16,15,25];
  const modeGames = savedGames.filter(game => String(game.mode) === historyMode);
  const globalRanking = (() => {
    const totals = new Map();
    modeGames.forEach(game => {
      (game.players || []).forEach(rawName => {
        const name = String(rawName || "").trim();
        if (!name) return;
        const key = name.toLocaleLowerCase("fr-FR");
        const entry = totals.get(key) || { name, wins: 0, appearances: 0 };
        entry.appearances += 1;
        if (String(game.winner).trim().toLocaleLowerCase("fr-FR") === key) entry.wins += 1;
        totals.set(key, entry);
      });
    });
    return [...totals.values()].map(entry => ({ ...entry, ratio: entry.appearances ? entry.wins / entry.appearances : 0 }))
      .sort((a,b) => b.ratio-a.ratio || b.wins-a.wins || b.appearances-a.appearances || a.name.localeCompare(b.name,"fr"));
  })();
  return <main className="zouk-page darts-page">
    <nav className="zouk-nav"><a className="zouk-nav-logo" href="/zoukerie/"><img src="/assets/la-zoukerie-logo.png" alt="La Zoukerie"/><span>la zoukerie</span></a><a href="/zoukerie/" className="zouk-back">← Le QG</a></nav>
    <div className="darts-wrap">
      <header className="darts-heading"><span className="zouk-overline">À VOUS DE VISER JUSTE</span><h1>Soirée <em>fléchettes</em> 🎯</h1><p>Choisissez votre jeu, réunissez les joueurs et que la meilleure précision gagne !</p></header>
      {!started ? <>
        <section className="darts-section"><div className="darts-section-title"><span>01</span><div><h2>Choisissez le mode</h2><p>Quel jeu on lance ce soir ?</p></div></div><div className="darts-mode-grid">{modes.map(item=><button type="button" key={item.value} className={`darts-mode-card ${mode===item.value?"selected":""}`} onClick={()=>setMode(item.value)} aria-pressed={mode===item.value}><span className="darts-mode-icon">{item.icon}</span><strong>{item.label}</strong><small>{item.detail}</small>{mode===item.value&&<span className="darts-selected-mark">✓</span>}</button>)}</div></section>
        {mode !== "cricket" && <section className="darts-section darts-double-section"><div className="darts-section-title"><span>02</span><div><h2>Règle du Double Out</h2><p>Faut-il terminer la partie sur un double ?</p></div></div><div className="darts-toggle-row"><div><strong>{doubleOut ? "Double Out activé" : "Double Out désactivé"}</strong><small>{doubleOut ? "Il faudra toucher un double pour atteindre exactement zéro." : "Vous pouvez terminer avec n’importe quelle zone."}</small></div><button type="button" className={`darts-switch ${doubleOut?"on":""}`} role="switch" aria-checked={doubleOut} onClick={()=>setDoubleOut(value=>!value)}><span/></button></div></section>}
        <section className="darts-section"><div className="darts-section-title"><span>{mode === "cricket" ? "02" : "03"}</span><div><h2>Ajoutez les joueurs</h2><p>{players.length===0?"Qui participe à la partie ?":`${players.length} joueur${players.length>1?"s":""} inscrit${players.length>1?"s":""}`}</p></div></div><form className="darts-add-player" onSubmit={addPlayer}><input value={playerName} onChange={event=>setPlayerName(event.target.value)} placeholder="Prénom ou pseudo…" aria-label="Nom du joueur" maxLength={24}/><button type="submit" disabled={!playerName.trim()}>＋ Ajouter</button></form>{players.length>0?<div className="darts-player-list">{players.map((player,index)=><div className="darts-player" key={`${player}-${index}`}><span className="darts-player-number">{index+1}</span><strong>{player}</strong><button type="button" aria-label={`Retirer ${player}`} onClick={()=>removePlayer(index)}>×</button></div>)}</div>:<div className="darts-no-players">👋 Les joueurs ajoutés apparaîtront ici.</div>}</section>
        <button type="button" className="darts-primary" disabled={players.length<1} onClick={beginGame}>Lancer la partie <span>→</span></button>
        <section className="darts-saved-section">
          <div className="darts-section-title"><span>★</span><div><h2>Classements & historiques</h2><p>Un onglet indépendant pour chaque mode de jeu.</p></div></div>
          <div className="darts-history-tabs" role="tablist" aria-label="Mode de fléchettes">
            {modes.map(item=><button type="button" role="tab" aria-selected={historyMode===item.value} className={historyMode===item.value?"active":""} key={item.value} onClick={()=>{setHistoryMode(item.value);setSelectedSavedGame(null);}}>{item.label}</button>)}
          </div>
          <div className="darts-global-ranking">
            <h3>🏆 Classement global — {historyMode === "cricket" ? "Cricket Cut Throat" : historyMode}</h3>
            <p>Ratio de victoires par partie jouée dans ce mode.</p>
            {globalRanking.length ? <div className="darts-ranking-list">{globalRanking.map((entry,index)=><div className="darts-ranking-row" key={entry.name}><span className="darts-ranking-position">{index+1}</span><strong>{entry.name}</strong><b>{entry.wins} victoire{entry.wins>1?"s":""}</b><span>{Math.round(entry.ratio*100)} %</span><small>{entry.appearances} partie{entry.appearances>1?"s":""}</small></div>)}</div> : <p className="darts-no-players">Aucune victoire enregistrée dans ce mode pour le moment.</p>}
          </div>
          <div className="darts-section-title darts-history-subtitle"><span>☷</span><div><h2>Historique {historyMode === "cricket" ? "Cricket" : historyMode}</h2><p>{modeGames.length} partie{modeGames.length>1?"s":""} enregistrée{modeGames.length>1?"s":""}</p></div></div>
          {saveError && <p className="darts-save-error">{saveError}</p>}
          {modeGames.length ? <div className="darts-saved-list">{modeGames.map(game=><button type="button" className="darts-saved-item" key={game.id} onClick={()=>setSelectedSavedGame(selectedSavedGame?.id===game.id?null:game)}>
            <span><strong>{game.winner}</strong><small>{game.mode==="cricket"?"Cricket Cut Throat":`${game.mode} · ${game.doubleOut?"Double Out":"Sans Double Out"}`}</small></span>
            <time>{new Date(game.date).toLocaleDateString("fr-FR")}</time><b>Voir le détail</b>
          </button>)}</div> : <p className="darts-no-players">Aucune partie terminée pour le moment.</p>}
          {selectedSavedGame && <div className="darts-saved-detail">
            <h3>🏆 {selectedSavedGame.winner} — vainqueur</h3>
            <p>{selectedSavedGame.players.join(" · ")}</p>
            {selectedSavedGame.mode !== "cricket" ? <>
              <h4>Scores finaux</h4>
              <div className="darts-saved-scores">{selectedSavedGame.players.map((name,i)=><span key={name}><b>{name}</b>{selectedSavedGame.scores[i]} pts restants</span>)}</div>
              <h4>Moyenne par tour</h4>
              <div className="darts-history-stats">{(selectedSavedGame.playerStats || []).map(stat=><div className="darts-history-stat" key={stat.name}><strong>{stat.name}</strong><b>{Number(stat.average||0).toFixed(1)} pts / tour</b><small>{stat.visits||0} tours · {stat.totalPoints||0} points marqués</small></div>)}</div>
            </> : <>
              <h4>Moyenne par tour — Cricket</h4>
              <div className="darts-history-stats">{(selectedSavedGame.playerStats || []).map(stat=><div className="darts-history-stat" key={stat.name}><strong>{stat.name}</strong><b>{Number(stat.average||0).toFixed(1)} pts / tour</b><small>{stat.visits||0} tours · {stat.totalPoints||0} points distribués aux adversaires</small></div>)}</div>
              <h4>Tableau récapitulatif des fermetures</h4>
              <div className="darts-history-cricket-wrap"><table className="darts-history-cricket"><thead><tr><th>Joueur</th>{[20,19,18,17,16,15,"Bull"].map(n=><th key={n}>{n}</th>)}<th>Points</th></tr></thead><tbody>{(selectedSavedGame.cricketClosures || []).map((row,i)=><tr key={row.name}><th>{i+1}. {row.name}</th>{[20,19,18,17,16,15,25].map(n=><td key={n}>{row.marks?.[n]>=3?"✓":`${row.marks?.[n]||0}/3`}</td>)}<td>{row.points}</td></tr>)}</tbody></table></div>
              <h4>Classement final</h4>
              <ol className="darts-history-ranking">{(selectedSavedGame.cricketClosures || []).slice().sort((a,b)=>a.points-b.points).map((row,i)=><li key={row.name}><strong>{i+1}. {row.name}</strong><span>{row.points} points</span></li>)}</ol>
            </>}
          </div>}
        </section>
        {players.length<1&&<p className="darts-hint">Ajoutez au moins un joueur pour continuer.</p>}
      </> : <section className="darts-game">
        <div className="darts-game-top"><div><span className="zouk-overline">PARTIE EN COURS</span><h2>{mode === "cricket" ? "Cricket Cut Throat" : `${mode} points`}</h2><p>{mode !== "cricket" && (doubleOut ? "Double Out activé" : "Sans Double Out")}</p></div><button className="darts-exit" onClick={()=>setStarted(false)}>Configuration</button></div>
        {dartFx && <div key={`${dartFx.kind}-${dartCount}-${active}`} className={`darts-fx darts-fx-${dartFx.kind}`} aria-live="assertive"><span className="darts-fx-symbol">{dartFx.kind === "win" ? "🏆" : dartFx.kind === "bust" ? "💥" : dartFx.kind === "miss" ? "〰" : dartFx.kind.includes("bull") ? "🎯" : "✦"}</span><strong>{dartFx.title}</strong><small>{dartFx.subtitle}</small></div>}
        <div className="darts-scoreboard">{players.map((player,i)=><div className={`darts-score-card ${active===i?"active":""}`} key={player}><span>{player}{active===i?" · À VOUS":""}</span><strong>{mode === "cricket" ? scores[i] : scores[i]}</strong><small>{mode === "cricket" ? "points reçus" : "points restants"}</small></div>)}</div>
        {winner !== null ? <div className="darts-winner">🏆 {winner} remporte la partie !</div> : <>
          <div className="darts-current-score"><small>AU TOUR DE</small><strong>{players[active]}</strong><span>{mode === "cricket" ? "Fermez les cibles 15 à 20 et Bull" : `Fléchette ${dartCount+1} / 3 · Départ de volée : ${turnStart}`}</span></div>
          {mode === "cricket" ? <><h3 className="darts-throw-title">Zones fermées</h3><div className="cricket-compact-board">{players.map((p,i)=><div className={`cricket-player-line ${i===active?"active":""}`} key={p}><div className="cricket-player-identity"><strong className="cricket-player-name">{p}</strong><b className="cricket-player-points">{scores[i]} pts</b></div><div className="cricket-player-marks">{cricketTargets.map(n=>{const marks=cricketMarks[i]?.[n]||0;return <span className={`cricket-mark ${marks>=3?"closed":""}`} key={n}><small>{n===25?"BULL":n}</small><b>{"●".repeat(marks)}{"○".repeat(3-marks)}</b></span>})}</div></div>)}</div><h3 className="darts-throw-title">Saisir une fléchette</h3><p className="darts-multiplier-note">Choisissez le multiplicateur puis la cible.</p><div className="darts-multiplier-picker" aria-label="Multiplicateur"><button type="button" className={selectedMultiplier===1?"selected":""} aria-pressed={selectedMultiplier===1} onClick={()=>setSelectedMultiplier(1)}>Simple</button><button type="button" className={selectedMultiplier===2?"selected":""} aria-pressed={selectedMultiplier===2} onClick={()=>setSelectedMultiplier(2)}>Double</button><button type="button" className={selectedMultiplier===3?"selected":""} aria-pressed={selectedMultiplier===3} onClick={()=>setSelectedMultiplier(3)}>Triple</button></div><div className="darts-number-pad">{[20,19,18,17,16,15].map(n=><button type="button" key={n} onClick={()=>recordThrow(n,`${n} ${selectedMultiplier===1?"simple":selectedMultiplier===2?"double":"triple"}`,selectedMultiplier)}>{n}</button>)}</div><div className="darts-special-pad"><button type="button" className="darts-bull" onClick={()=>recordThrow(25,"Bull",1)}>Bull</button><button type="button" className="darts-bull inner" onClick={()=>recordThrow(25,"Double Bull",2)}>Double Bull</button><button type="button" className="darts-miss" onClick={()=>recordThrow(0,"Miss",1)}>Miss</button></div></> : <><h3 className="darts-throw-title">Saisir une fléchette</h3><p className="darts-multiplier-note">Choisissez la zone touchée. Le score se calcule automatiquement.</p><div className="darts-multiplier-picker" aria-label="Multiplicateur"><button type="button" className={selectedMultiplier===1?"selected":""} aria-pressed={selectedMultiplier===1} onClick={()=>setSelectedMultiplier(1)}>Simple</button><button type="button" className={selectedMultiplier===2?"selected":""} aria-pressed={selectedMultiplier===2} onClick={()=>setSelectedMultiplier(2)}>Double</button><button type="button" className={selectedMultiplier===3?"selected":""} aria-pressed={selectedMultiplier===3} onClick={()=>setSelectedMultiplier(3)}>Triple</button></div><div className="darts-number-pad">{Array.from({length:20},(_,i)=>i+1).map(n=><button type="button" key={n} onClick={()=>recordThrow(n*selectedMultiplier,`${selectedMultiplier===1?"S":selectedMultiplier===2?"D":"T"}${n}`,selectedMultiplier)}>{n}</button>)}</div><div className="darts-special-pad"><button type="button" className="darts-bull" onClick={()=>recordThrow(25,"Bull",1)}>Bull</button><button type="button" className="darts-bull inner" onClick={()=>recordThrow(50,"Double Bull",2)}>Double Bull</button><button type="button" className="darts-miss" onClick={()=>recordThrow(0,"Miss",1)}>Miss</button></div></>}
          <div className="darts-turn-darts"><strong>Volée en cours</strong>{[0,1,2].map(i=><span className={turnThrows[i]?"done":""} key={i}>{turnThrows[i]||`Fléchette ${i+1}`}</span>)}</div>
          {message&&<p className={message.includes("BUST")?"darts-bust":"darts-message"}>{message}</p>}
        </>}
        <div className="darts-controls"><button onClick={undo} disabled={!history.length}>↶ Annuler le dernier lancer</button><button className="darts-new-game" onClick={beginGame}>↻ Recommencer</button></div>
      </section>}
    </div>
  </main>;
}

export default function App() {
  const path = window.location.pathname;
  const unlocked = isChromaUnlocked();
  if (path.startsWith("/nostal-pick") || path.startsWith("/pokemon-radar") || path.startsWith("/chroma-scene") || path.startsWith("/chroma")) {
    if (!unlocked) return <ChromaAccess/>;
    if (path.startsWith("/nostal-pick")) return <Suspense fallback={<div className="loading">OUVERTURE DU COFFRE…</div>}><NostalPick/></Suspense>;
    if (path.startsWith("/pokemon-radar")) return <Suspense fallback={<div className="loading">INITIALISATION DU RADAR…</div>}><PokemonRadar/></Suspense>;
    if (path.startsWith("/chroma-scene")) return <Suspense fallback={<div className="loading">PRÉPARATION DE LA SCÈNE…</div>}><ChromaScene/></Suspense>;
    return <Dashboard/>;
  }
  if (path.startsWith("/zoukerie/blindtest")) return <BlindtestPage/>;
  if (path.startsWith("/zoukerie/flechettes")) return <DartsPage/>;
  if (path.startsWith("/zoukerie")) return <ZoukerieHome/>;
  if (path === "/") return <ZoukerieHome/>;
  return <ZoukerieHome/>;
}
