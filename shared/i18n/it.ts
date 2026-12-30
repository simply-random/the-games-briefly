import type { Messages } from './en';

export const messages: Messages = {
  // Brand & Hub
  'app.title': 'The Games, Briefly',
  'hub.subtitle': 'Solo una partita veloce · {count} giochi offline · Statistiche e impostazioni condivise',
  'hub.statsSummary': ' · {wins} vittorie / {played} giocate',
  'hub.footer': '© 2026 simply-random · The Games, Briefly · Raccolta di giochi PWA 100% lato client',
  'hub.group.puzzle': 'Rompicapi — Numeri e Griglie',
  'hub.group.arcade': 'Arcade — Riflessi e Ritmo',
  'hub.group.tabletop': 'Giochi da Tavolo — Strategia contro IA o 2G',
  'hub.group.logic': 'Logica Veloce — Parole e Memoria',
  'hub.stat.bestTime': 'Miglior {time} · {wins} vittorie',
  'hub.stat.wins': '{wins} vittorie',
  'hub.stat.winsStreak': '{wins} vittorie · Serie {streak}',
  'hub.stat.bestScore': 'Record {score}',
  'hub.stat.played': '{played} giocate',

  // Theme & Language
  'theme': 'Tema',
  'theme.auto': 'Auto',
  'theme.light': 'Chiaro',
  'theme.dark': 'Scuro',
  'language': 'Lingua',
  'language.auto': 'Auto',

  // GameShell & Modal
  'shell.allGames': 'Tutti i giochi',
  'shell.mute': 'Disattiva audio',
  'shell.unmute': 'Attiva audio',
  'shell.settings': 'Impostazioni',
  'shell.howToPlay': 'Come si gioca',
  'shell.newGame': 'Nuova partita',
  'shell.helpTitle': 'Come si gioca a {title}',
  'shell.settingsTitle': 'Impostazioni di {title}',
  'shell.gameOptions': 'Opzioni di gioco',
  'shell.appearanceFeedback': 'Aspetto e feedback',
  'shell.soundEffects': 'Effetti sonori',
  'shell.haptics': 'Vibrazione aptica (mobile)',
  'shell.highContrast': 'Colori ad alto contrasto',
  'modal.close': 'Chiudi',
  'modal.gotIt': 'Capito',

  // Common HUD Pill Labels
  'pill.Score': 'Punti',
  'pill.Best': 'Record',
  'pill.Wins': 'Vittorie',
  'pill.Time': 'Tempo',
  'pill.Moves': 'Mosse',
  'pill.Level': 'Livello',
  'pill.Lines': 'Righe',
  'pill.Lives': 'Vite',
  'pill.Mines': 'Mine',
  'pill.Flags': 'Bandiere',
  'pill.Streak': 'Serie',
  'pill.Solved': 'Risolti',
  'pill.Pairs': 'Coppie',
  'pill.Mistakes': 'Errori',
  'pill.Dark': 'Scuro',
  'pill.Light': 'Chiaro',
  'pill.Black': 'Nero',
  'pill.White': 'Bianco',
  'pill.Red': 'Rosso',
  'pill.Yellow': 'Giallo',
  'pill.Blue': 'Blu',
  'pill.Orange': 'Arancione',
  'pill.You': 'Tu',
  'pill.AI': 'IA',
  'pill.P1': 'G1',
  'pill.P2': 'G2',
  'pill.Turn': 'Turno',
  'pill.Captures': 'Catture',
  'pill.Pips': 'Punti',
  'pill.Defenders': 'Difensori',
  'pill.Attackers': 'Attaccanti',
  'pill.Stones': 'Pietre',
  'pill.Boxes': 'Caselle',
  'pill.Left': 'Rimasti',
  'pill.Target': 'Obiettivo',
  'pill.Phase': 'Fase',
  'pill.Board': 'Tavola',
  'pill.Mode': 'Modalità',
  'pill.Round': 'Round',

  // 22 Games: Name, Badge, Tagline
  'game.2048.name': '2048',
  'game.2048.badge': 'Puzzle Scorrevole',
  'game.2048.tagline': 'Fai scorrere e unisci tessere uguali su una griglia 4×4 o 5×5 per raggiungere 2048 — o andare ben oltre.',

  'game.minesweeper.name': 'Campo Minato',
  'game.minesweeper.badge': 'Griglia Classica',
  'game.minesweeper.tagline': 'Scopri le caselle sicure, segnala le mine nascoste e libera il campo il più velocemente possibile.',

  'game.sudoku.name': 'Sudoku',
  'game.sudoku.badge': 'Logica Numerica',
  'game.sudoku.tagline': 'Schemi logici 9×9 sempre nuovi con appunti a matita, evidenziazione dei conflitti e suggerimenti.',

  'game.nonogram.name': 'Nonogramma',
  'game.nonogram.badge': 'Griglia Picross',
  'game.nonogram.tagline': 'Usa gli indizi numerici di righe e colonne per svelare il disegno in pixel nascosto.',

  'game.snake.name': 'Snake',
  'game.snake.badge': 'Arcade Retrò',
  'game.snake.tagline': 'Guida il serpente al neon, mangia mele luminose e cresci senza urtare i muri o te stesso.',

  'game.blocks.name': 'Blocchi',
  'game.blocks.badge': 'Blocchi in Caduta',
  'game.blocks.tagline': 'Ruota, lascia cadere e impila i tetramini per completare righe e accumulare bonus combo.',

  'game.breakout.name': 'Breakout',
  'game.breakout.badge': 'Spaccamattoni',
  'game.breakout.tagline': 'Respingi la pallina con la racchetta, abbatti muri di mattoni su più file e sali di livello.',

  'game.connect4.name': 'Forza 4',
  'game.connect4.badge': 'Tavolo con IA',
  'game.connect4.tagline': 'Inserisci gettoni in 7 colonne e allineane quattro prima del tuo avversario.',

  'game.reversi.name': 'Reversi',
  'game.reversi.badge': 'Strategia IA',
  'game.reversi.tagline': 'Accerchia e capovolgi le pedine avversarie per dominare la scacchiera 8×8.',

  'game.checkers.name': 'Dama',
  'game.checkers.badge': 'Tavola Classica',
  'game.checkers.tagline': 'Salta, concatena catture multiple e promuovi dame sulla classica scacchiera 8×8.',

  'game.mancala.name': 'Mancala',
  'game.mancala.badge': 'Buche e Pietre',
  'game.mancala.tagline': 'Semina pietre nelle buche del Kalah per ottenere turni extra e catturare le pietre avversarie.',

  'game.dotsboxes.name': 'Punti e Caselle',
  'game.dotsboxes.badge': 'Griglia Territoriale',
  'game.dotsboxes.tagline': 'Traccia lati, chiudi caselle per turni bonus e supera il rivale nei finali a catena.',

  'game.gomoku.name': 'Gomoku',
  'game.gomoku.badge': 'Cinque in Fila',
  'game.gomoku.tagline': 'Posiziona pietre sulla griglia in legno e sfida il rivale ad allinearne cinque per primo.',

  'game.uttt.name': 'Tris Definitivo',
  'game.uttt.badge': 'Meta-strategia',
  'game.uttt.tagline': 'Vinci le griglie 3×3 locali per conquistare la meta-griglia: ogni mossa decide la prossima griglia avversaria.',

  'game.chess.name': 'Scacchi',
  'game.chess.badge': 'IA Regole Complete',
  'game.chess.tagline': 'L’intramontabile sfida strategica 8×8 con regole complete: arrocco, presa en passant e promozione.',

  'game.hex.name': 'Hex',
  'game.hex.badge': 'Connessione',
  'game.hex.tagline': 'Collega i tuoi bordi opposti dello stesso colore su una griglia esagonale: il pareggio è impossibile.',

  'game.go.name': 'Go',
  'game.go.badge': '9×9 – 19×19',
  'game.go.tagline': 'Circonda territorio e cattura pietre su tavole 9×9, 13×13 o sul formato completo 19×19 su desktop.',

  'game.morris.name': 'Mulino',
  'game.morris.badge': 'Classico Antico',
  'game.morris.tagline': 'Forma mulini di tre pietre in fila per catturare quelle rivali nelle fasi di posa, movimento e volo.',

  'game.backgammon.name': 'Backgammon',
  'game.backgammon.badge': 'Dadi e Corsa',
  'game.backgammon.tagline': 'Lancia i dadi, colpisci le pedine scoperte, crea blocchi e porta fuori tutte le 15 pedine per primo.',

  'game.hnefatafl.name': 'Hnefatafl',
  'game.hnefatafl.badge': 'Scacchi Vichinghi',
  'game.hnefatafl.tagline': 'Scacchi vichinghi asimmetrici: scorta il Re verso un angolo sicuro oppure circondalo per catturarlo.',

  'game.wordplay.name': 'Gioco di Parole',
  'game.wordplay.badge': 'Quotidiano e Libero',
  'game.wordplay.tagline': 'Indovina la parola segreta di 5 lettere in 6 tentativi con indizi a colori per ogni lettera.',

  'game.memory.name': 'Memory',
  'game.memory.badge': 'Memoria Visiva',
  'game.memory.tagline': 'Gira le carte per trovare le coppie con moltiplicatori combo e il minor numero di mosse.',
};
