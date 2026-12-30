import type { Messages } from './en';

export const messages: Messages = {
  // Brand & Hub
  'app.title': 'The Games, Briefly',
  'hub.subtitle': 'Nur eine schnelle Runde · {count} Offline-Spiele · Gemeinsame Statistiken & Einstellungen',
  'hub.statsSummary': ' · {wins} Siege / {played} gespielt',
  'hub.footer': '© 2026 simply-random · The Games, Briefly · 100 % clientseitige PWA-Spielesammlung',
  'hub.group.puzzle': 'Rätsel — Zahlen & Raster',
  'hub.group.arcade': 'Arcade — Reflexe & Flow',
  'hub.group.tabletop': 'Brettspiele — Strategie gegen KI oder zu zweit',
  'hub.group.logic': 'Kurze Logik — Wörter & Gedächtnis',
  'hub.stat.bestTime': 'Bestzeit {time} · {wins} Siege',
  'hub.stat.wins': '{wins} Siege',
  'hub.stat.winsStreak': '{wins} Siege · Serie {streak}',
  'hub.stat.bestScore': 'Rekord {score}',
  'hub.stat.played': '{played} gespielt',

  // Theme & Language
  'theme': 'Design',
  'theme.auto': 'Auto',
  'theme.light': 'Hell',
  'theme.dark': 'Dunkel',
  'language': 'Sprache',
  'language.auto': 'Auto',

  // GameShell & Modal
  'shell.allGames': 'Alle Spiele',
  'shell.mute': 'Ton aus',
  'shell.unmute': 'Ton an',
  'shell.settings': 'Einstellungen',
  'shell.howToPlay': 'Spielregeln',
  'shell.newGame': 'Neues Spiel',
  'shell.helpTitle': 'So spielt man {title}',
  'shell.settingsTitle': '{title} – Einstellungen',
  'shell.gameOptions': 'Spieloptionen',
  'shell.appearanceFeedback': 'Darstellung & Feedback',
  'shell.soundEffects': 'Soundeffekte',
  'shell.haptics': 'Haptische Vibration (Mobil)',
  'shell.highContrast': 'Hoher Kontrast',
  'modal.close': 'Schließen',
  'modal.gotIt': 'Verstanden',

  // Common HUD Pill Labels
  'pill.Score': 'Punkte',
  'pill.Best': 'Rekord',
  'pill.Wins': 'Siege',
  'pill.Time': 'Zeit',
  'pill.Moves': 'Züge',
  'pill.Level': 'Level',
  'pill.Lines': 'Reihen',
  'pill.Lives': 'Leben',
  'pill.Mines': 'Minen',
  'pill.Flags': 'Flaggen',
  'pill.Streak': 'Serie',
  'pill.Solved': 'Gelöst',
  'pill.Pairs': 'Paare',
  'pill.Mistakes': 'Fehler',
  'pill.Dark': 'Dunkel',
  'pill.Light': 'Hell',
  'pill.Black': 'Schwarz',
  'pill.White': 'Weiß',
  'pill.Red': 'Rot',
  'pill.Yellow': 'Gelb',
  'pill.Blue': 'Blau',
  'pill.Orange': 'Orange',
  'pill.You': 'Du',
  'pill.AI': 'KI',
  'pill.P1': 'S1',
  'pill.P2': 'S2',
  'pill.Turn': 'Am Zug',
  'pill.Captures': 'Geschlagen',
  'pill.Pips': 'Augen',
  'pill.Defenders': 'Verteidiger',
  'pill.Attackers': 'Angreifer',
  'pill.Stones': 'Steine',
  'pill.Boxes': 'Kästchen',
  'pill.Left': 'Übrig',
  'pill.Target': 'Ziel',
  'pill.Phase': 'Phase',
  'pill.Board': 'Brett',
  'pill.Mode': 'Modus',
  'pill.Round': 'Runde',

  // 22 Games: Name, Badge, Tagline
  'game.2048.name': '2048',
  'game.2048.badge': 'Schiebepuzzle',
  'game.2048.tagline': 'Verschiebe und kombiniere gleiche Kacheln auf einem 4×4- oder 5×5-Feld bis 2048 – oder weit darüber hinaus.',

  'game.minesweeper.name': 'Minesweeper',
  'game.minesweeper.badge': 'Klassisches Raster',
  'game.minesweeper.tagline': 'Decke sichere Felder auf, markiere versteckte Minen und räume das Feld so schnell wie möglich.',

  'game.sudoku.name': 'Sudoku',
  'game.sudoku.badge': 'Zahlenlogik',
  'game.sudoku.tagline': 'Frisch generierte 9×9-Logikrätsel mit Bleistiftnotizen, Konflikthervorhebung und Hinweisen.',

  'game.nonogram.name': 'Nonogramm',
  'game.nonogram.badge': 'Picross-Raster',
  'game.nonogram.tagline': 'Nutze die Zahlenhinweise in Zeilen und Spalten, um das verborgene Pixelbild auszumalen.',

  'game.snake.name': 'Snake',
  'game.snake.badge': 'Retro-Arcade',
  'game.snake.tagline': 'Steuere die Neonschlange, sammle leuchtende Äpfel und wachse, ohne Wände oder dich selbst zu treffen.',

  'game.blocks.name': 'Blöcke',
  'game.blocks.badge': 'Fallende Steine',
  'game.blocks.tagline': 'Drehe, platziere und staple fallende Tetrominos, um Reihen abzubauen und Kombo-Boni zu sammeln.',

  'game.breakout.name': 'Breakout',
  'game.breakout.badge': 'Brick Breaker',
  'game.breakout.tagline': 'Lenke den Ball mit dem Schläger ab, zertrümmere mehrreihige Steinmauern und steige im Level auf.',

  'game.connect4.name': 'Vier gewinnt',
  'game.connect4.badge': 'Tischspiel-KI',
  'game.connect4.tagline': 'Wirf Spielsteine in 7 Spalten und verbinde vier in einer Reihe, bevor dein Gegner es schafft.',

  'game.reversi.name': 'Reversi',
  'game.reversi.badge': 'Strategie-KI',
  'game.reversi.tagline': 'Schließe gegnerische Steine ein und drehe sie um, um das 8×8-Brett zu beherrschen.',

  'game.checkers.name': 'Dame',
  'game.checkers.badge': 'Brettspiel-Klassiker',
  'game.checkers.tagline': 'Springe, verkette Mehrfachschläge und kröne Damen auf dem klassischen 8×8-Brett.',

  'game.mancala.name': 'Mancala',
  'game.mancala.badge': 'Mulden & Steine',
  'game.mancala.tagline': 'Verteile Steine in den Kalah-Mulden, um Extrazüge zu erhalten und gegnerische Steine zu fangen.',

  'game.dotsboxes.name': 'Käsekästchen',
  'game.dotsboxes.badge': 'Gebietsraster',
  'game.dotsboxes.tagline': 'Ziehe Linien, schließe Kästchen für Bonuszüge und überliste deinen Rivalen in Ketten-Endspielen.',

  'game.gomoku.name': 'Gomoku',
  'game.gomoku.badge': 'Fünf in einer Reihe',
  'game.gomoku.tagline': 'Setze Steine auf das Holzgitter und bilde als Erster eine Reihe aus fünf Steinen.',

  'game.uttt.name': 'Ultimate Tic-Tac-Toe',
  'game.uttt.badge': 'Meta-Strategie',
  'game.uttt.tagline': 'Gewinne lokale 3×3-Felder für das Meta-Brett – jeder Zug bestimmt das nächste Feld deines Gegners.',

  'game.chess.name': 'Schach',
  'game.chess.badge': 'Vollregeln-KI',
  'game.chess.tagline': 'Das zeitlose 8×8-Strategieduell mit allen Regeln: Rochade, En passant und Bauernumwandlung.',

  'game.hex.name': 'Hex',
  'game.hex.badge': 'Verbindungsspiel',
  'game.hex.tagline': 'Verbinde deine gegenüberliegenden farbigen Ränder über das Hexfeld – Unentschieden sind unmöglich.',

  'game.go.name': 'Go',
  'game.go.badge': '9×9 – 19×19',
  'game.go.tagline': 'Umschließe Gebiet und fange Steine auf einem 9×9-, 13×13- oder vollen 19×19-Desktop-Brett.',

  'game.morris.name': 'Mühle',
  'game.morris.badge': 'Antiker Klassiker',
  'game.morris.tagline': 'Bilde Dreierreihen, um gegnerische Steine in der Setz-, Zug- und Sprungphase zu schlagen.',

  'game.backgammon.name': 'Backgammon',
  'game.backgammon.badge': 'Würfel & Rennen',
  'game.backgammon.tagline': 'Würfle, schlage einzelne Steine, baue Blockaden und würfle alle 15 Steine zuerst heraus.',

  'game.hnefatafl.name': 'Hnefatafl',
  'game.hnefatafl.badge': 'Wikingerschach',
  'game.hnefatafl.tagline': 'Asymmetrisches Wikingerschach – geleite den König in eine Ecke oder umzingle und fange ihn.',

  'game.wordplay.name': 'Wortspiel',
  'game.wordplay.badge': 'Täglich & Frei',
  'game.wordplay.tagline': 'Errate das geheime 5-Buchstaben-Wort in 6 Versuchen mit farbigem Buchstaben-Feedback.',

  'game.memory.name': 'Memory',
  'game.memory.badge': 'Gedächtnisspiel',
  'game.memory.tagline': 'Decke Karten auf, finde passende Paare mit Kombo-Multiplikatoren und möglichst wenigen Zügen.',
};
