import type { Messages } from './en';

export const messages: Messages = {
  // Brand & Hub
  'app.title': 'The Games, Briefly',
  'hub.subtitle': 'Juste une partie rapide · {count} jeux hors ligne · Stats et réglages partagés',
  'hub.statsSummary': ' · {wins} victoires / {played} jouées',
  'hub.footer': '© 2026 simply-random · The Games, Briefly · Suite de jeux PWA 100 % côté client',
  'hub.group.puzzle': 'Casse-têtes — Chiffres & Grilles',
  'hub.group.arcade': 'Arcade — Réflexes & Rythme',
  'hub.group.tabletop': 'Jeux de plateau — Stratégie contre IA ou 2J',
  'hub.group.logic': 'Logique rapide — Mots & Mémoire',
  'hub.stat.bestTime': 'Record {time} · {wins} victoires',
  'hub.stat.wins': '{wins} victoires',
  'hub.stat.winsStreak': '{wins} victoires · Série {streak}',
  'hub.stat.bestScore': 'Record {score}',
  'hub.stat.played': '{played} jouées',

  // Theme & Language
  'theme': 'Thème',
  'theme.auto': 'Auto',
  'theme.light': 'Clair',
  'theme.dark': 'Sombre',
  'language': 'Langue',
  'language.auto': 'Auto',

  // GameShell & Modal
  'shell.allGames': 'Tous les jeux',
  'shell.mute': 'Couper le son',
  'shell.unmute': 'Activer le son',
  'shell.settings': 'Paramètres',
  'shell.howToPlay': 'Règles du jeu',
  'shell.newGame': 'Nouvelle partie',
  'shell.helpTitle': 'Comment jouer à {title}',
  'shell.settingsTitle': 'Paramètres de {title}',
  'shell.gameOptions': 'Options de jeu',
  'shell.appearanceFeedback': 'Apparence et retours',
  'shell.soundEffects': 'Effets sonores',
  'shell.haptics': 'Vibrations haptiques (mobile)',
  'shell.highContrast': 'Couleurs à contraste élevé',
  'modal.close': 'Fermer',
  'modal.gotIt': 'Compris',

  // Common HUD Pill Labels
  'pill.Score': 'Score',
  'pill.Best': 'Record',
  'pill.Wins': 'Victoires',
  'pill.Time': 'Temps',
  'pill.Moves': 'Coups',
  'pill.Level': 'Niveau',
  'pill.Lines': 'Lignes',
  'pill.Lives': 'Vies',
  'pill.Mines': 'Mines',
  'pill.Flags': 'Drapeaux',
  'pill.Streak': 'Série',
  'pill.Solved': 'Résolus',
  'pill.Pairs': 'Paires',
  'pill.Mistakes': 'Erreurs',
  'pill.Dark': 'Foncé',
  'pill.Light': 'Clair',
  'pill.Black': 'Noir',
  'pill.White': 'Blanc',
  'pill.Red': 'Rouge',
  'pill.Yellow': 'Jaune',
  'pill.Blue': 'Bleu',
  'pill.Orange': 'Orange',
  'pill.You': 'Vous',
  'pill.AI': 'IA',
  'pill.P1': 'J1',
  'pill.P2': 'J2',
  'pill.Turn': 'Tour',
  'pill.Captures': 'Captures',
  'pill.Pips': 'Points',
  'pill.Defenders': 'Défenseurs',
  'pill.Attackers': 'Attaquants',
  'pill.Stones': 'Pierres',
  'pill.Boxes': 'Cases',
  'pill.Left': 'Restants',
  'pill.Target': 'Cible',
  'pill.Phase': 'Phase',
  'pill.Board': 'Plateau',
  'pill.Mode': 'Mode',
  'pill.Round': 'Manche',

  // 22 Games: Name, Badge, Tagline
  'game.2048.name': '2048',
  'game.2048.badge': 'Puzzle Glissant',
  'game.2048.tagline': 'Faites glisser et fusionnez les tuiles identiques sur une grille 4×4 ou 5×5 pour atteindre 2048 — ou bien plus.',

  'game.minesweeper.name': 'Démineur',
  'game.minesweeper.badge': 'Grille Classique',
  'game.minesweeper.tagline': 'Dévoilez les cases sûres, marquez les mines cachées et nettoyez le terrain le plus vite possible.',

  'game.sudoku.name': 'Sudoku',
  'game.sudoku.badge': 'Logique Numérique',
  'game.sudoku.tagline': 'Grilles de logique 9×9 fraîchement générées avec notes au crayon, alertes de conflits et indices.',

  'game.nonogram.name': 'Nonogramme',
  'game.nonogram.badge': 'Grille Picross',
  'game.nonogram.tagline': 'Utilisez les indices chiffrés des lignes et colonnes pour révéler le dessin en pixels caché.',

  'game.snake.name': 'Snake',
  'game.snake.badge': 'Arcade Rétro',
  'game.snake.tagline': 'Guidez le serpent néon, mangez des pommes lumineuses et grandissez sans heurter les murs ni vous-même.',

  'game.blocks.name': 'Blocs',
  'game.blocks.badge': 'Blocs qui Tombent',
  'game.blocks.tagline': 'Pivotez, laissez tomber et empilez les tétrominos pour effacer des lignes et enchaîner les combos.',

  'game.breakout.name': 'Breakout',
  'game.breakout.badge': 'Casse-briques',
  'game.breakout.tagline': 'Renvoyez la balle avec votre raquette, brisez des murs de briques et passez au niveau supérieur.',

  'game.connect4.name': 'Puissance 4',
  'game.connect4.badge': 'Plateau IA',
  'game.connect4.tagline': 'Glissez des jetons dans 7 colonnes et alignez-en quatre avant votre adversaire.',

  'game.reversi.name': 'Reversi',
  'game.reversi.badge': 'Stratégie IA',
  'game.reversi.tagline': 'Encadrez et retournez les pions adverses pour dominer le plateau 8×8.',

  'game.checkers.name': 'Dames',
  'game.checkers.badge': 'Plateau Classique',
  'game.checkers.tagline': 'Sautez, enchaînez les prises multiples et couronnez des dames sur le plateau classique 8×8.',

  'game.mancala.name': 'Mancala',
  'game.mancala.badge': 'Trous & Pierres',
  'game.mancala.tagline': 'Semez des pierres dans les cases du Kalah pour gagner des tours gratuits et capturer les pierres adverses.',

  'game.dotsboxes.name': 'Pipopipette',
  'game.dotsboxes.badge': 'Grille de Territoire',
  'game.dotsboxes.tagline': 'Tracez des segments, fermez des carrés pour rejouer et piégez votre rival dans les fins de partie en chaîne.',

  'game.gomoku.name': 'Gomoku',
  'game.gomoku.badge': 'Cinq à la Suite',
  'game.gomoku.tagline': 'Posez vos pierres sur le quadrillage en bois et soyez le premier à en aligner cinq.',

  'game.uttt.name': 'Morpion Ultime',
  'game.uttt.badge': 'Méta-stratégie',
  'game.uttt.tagline': 'Remportez des grilles 3×3 locales pour conquérir la méta-grille — chaque coup impose la prochaine grille adverse.',

  'game.chess.name': 'Échecs',
  'game.chess.badge': 'IA Règles Complètes',
  'game.chess.tagline': 'Le duel stratégique intemporel en 8×8 avec toutes les règles : roque, prise en passant et promotion.',

  'game.hex.name': 'Hex',
  'game.hex.badge': 'Connexion',
  'game.hex.tagline': 'Reliez vos deux bords opposés de même couleur sur une grille hexagonale — aucun match nul possible.',

  'game.go.name': 'Go',
  'game.go.badge': '9×9 – 19×19',
  'game.go.tagline': 'Encerclez des territoires et capturez des pierres sur un goban 9×9, 13×13 ou complet 19×19 sur ordinateur.',

  'game.morris.name': 'Moulin',
  'game.morris.badge': 'Classique Antique',
  'game.morris.tagline': 'Formez des moulins de trois pierres pour capturer celles du rival lors des phases de pose, déplacement et saut.',

  'game.backgammon.name': 'Backgammon',
  'game.backgammon.badge': 'Dés & Course',
  'game.backgammon.tagline': 'Lancez les dés, frappez les pions isolés, bâtissez des barrages et sortez vos 15 dames en premier.',

  'game.hnefatafl.name': 'Hnefatafl',
  'game.hnefatafl.badge': 'Échecs Vikings',
  'game.hnefatafl.tagline': 'Échecs vikings asymétriques : escortez le Roi vers un coin refuge ou encerclez-le pour le capturer.',

  'game.wordplay.name': 'Jeu de Mots',
  'game.wordplay.badge': 'Quotidien & Libre',
  'game.wordplay.tagline': 'Devinez le mot secret de 5 lettres en 6 essais grâce aux indices colorés lettre par lettre.',

  'game.memory.name': 'Mémoire',
  'game.memory.badge': 'Mémoire Visuelle',
  'game.memory.tagline': 'Retournez les cartes pour trouver les paires avec des multiplicateurs de combo en un minimum de coups.',
};
