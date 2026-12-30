import type { Messages } from './en';

export const messages: Messages = {
  // Brand & Hub
  'app.title': 'The Games, Briefly',
  'hub.subtitle': 'Juste une partie rapide · {count} jeux hors ligne · Stats et réglages partagés',
  'hub.statsSummary': ' · {wins} victoires / {played} jouées',
  'hub.footer': '© 2026 simply-random. Tous droits réservés.',
  'hub.group.puzzle': 'Casse-têtes — Chiffres & Grilles',
  'hub.group.card': 'Cartes & Solitaire — Jeux classiques',
  'hub.group.arcade': 'Arcade — Réflexes & Rythme',
  'hub.group.tabletop': 'Jeux de plateau — Stratégie contre IA ou 2J',
  'hub.group.logic': 'Logique rapide — Mots & Mémoire',
  'hub.stat.bestTime': 'Record {time} · {wins} victoires',
  'hub.stat.wins': '{wins} victoires',
  'hub.stat.winsStreak': '{wins} victoires · Série {streak}',
  'hub.stat.bestScore': 'Record {score}',
  'hub.stat.played': '{played} jouées',
  'hub.searchPlaceholder': 'Rechercher un jeu…',
  'hub.searchClear': 'Effacer la recherche',
  'hub.filter.all': 'Tous',
  'hub.filter.favorites': 'Favoris',
  'hub.filter.puzzle': 'Puzzles',
  'hub.filter.card': 'Cartes',
  'hub.filter.arcade': 'Arcade',
  'hub.filter.tabletop': 'Plateau',
  'hub.filter.logic': 'Logique',
  'hub.view.compact': 'Vue compacte',
  'hub.view.detailed': 'Vue détaillée',
  'hub.random': 'Aléatoire',
  'hub.randomTitle': 'Lancer un jeu au hasard',
  'hub.recent': 'Joués récemment',
  'hub.favoriteAdd': 'Épingler aux favoris',
  'hub.favoriteRemove': 'Retirer des favoris',
  'hub.empty': 'Aucun jeu ne correspond à votre filtre.',
  'hub.emptyFavorites': 'Aucun favori pour l’instant — appuyez sur ★ sur un jeu pour l’épingler ici.',
  'hub.resetFilters': 'Afficher tous les jeux',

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
  'pill.Bankroll': 'Solde',
  'pill.Bet': 'Mise',
  'pill.Runs': 'Suites',
  'pill.Par': 'Par',
  'pill.Pegs': 'Billes',
  'pill.Optimal': 'Optimal',
  'pill.Wave': 'Vague',
  'pill.Walls': 'Murs',
  'pill.Ships': 'Navires',
  'pill.Rolls': 'Lancers',
  'pill.Flooded': 'Inondé',
  'pill.Powered': 'Alimenté',
  'pill.Hand': 'Main',
  'pill.Dealer': 'Croupier',
  'pill.Sente': 'Sente',
  'pill.Gote': 'Gote',
  'pill.Foundations': 'Fondations',
  'pill.Free': 'Libre',
  'pill.Stock': 'Pioche',

  // 44 Games: Name, Badge, Tagline & Instructions (help)
  'game.2048.name': '2048',
  'game.2048.badge': 'Puzzle Glissant',
  'game.2048.tagline': 'Faites glisser et fusionnez les tuiles identiques sur une grille 4×4 ou 5×5 pour atteindre 2048 — ou bien plus.',
  'game.2048.help':
    'Utilisez les flèches, WASD ou un glissement tactile pour déplacer toutes les tuiles sur le plateau.\nLorsque deux tuiles de même valeur se rencontrent, elles fusionnent en leur somme.\nAtteignez la tuile cible (2048 par défaut) pour gagner, ou continuez en mode infini.\nUtilisez Annuler pour revenir d’un coup en arrière, ou modifiez la taille de grille et la cible dans les Paramètres.',

  'game.minesweeper.name': 'Démineur',
  'game.minesweeper.badge': 'Grille Classique',
  'game.minesweeper.tagline': 'Dévoilez les cases sûres, marquez les mines cachées et nettoyez le terrain le plus vite possible.',
  'game.minesweeper.help':
    'Cliquez ou touchez une case pour la révéler ; votre premier coup est toujours sûr.\nLes chiffres indiquent combien de mines touchent cette case dans les 8 directions.\nFaites un clic droit (ou activez le mode Drapeau) pour marquer les mines suspectées.\nCliquez sur un chiffre révélé entouré du bon nombre de drapeaux pour dévoiler instantanément les cases voisines restantes.',

  'game.sudoku.name': 'Sudoku',
  'game.sudoku.badge': 'Logique Numérique',
  'game.sudoku.tagline': 'Grilles de logique 9×9 fraîchement générées avec notes au crayon, alertes de conflits et indices.',
  'game.sudoku.help':
    'Remplissez chaque ligne, colonne et bloc 3×3 avec les chiffres de 1 à 9 sans répétition.\nSélectionnez une case et touchez un chiffre ou tapez 1–9 au clavier (Retour arrière pour effacer).\nActivez le mode Notes pour noter les chiffres candidats dans une case.\nUtilisez Indice en cas de blocage, ou réglez la difficulté et la mise en évidence des conflits dans les Paramètres.',

  'game.nonogram.name': 'Nonogramme',
  'game.nonogram.badge': 'Grille Picross',
  'game.nonogram.tagline': 'Utilisez les indices chiffrés des lignes et colonnes pour révéler le dessin en pixels caché.',
  'game.nonogram.help':
    'Chaque chiffre indique la longueur d’une séquence consécutive de cases noircies dans cette ligne ou colonne.\nLes séquences sont séparées par au moins une case vide.\nTouchez pour remplir des cases, ou passez en mode Marquer × (ou clic droit) pour exclure les cases vides.\nNoircissez toutes les cases requises pour révéler l’image cachée.',

  'game.snake.name': 'Snake',
  'game.snake.badge': 'Arcade Rétro',
  'game.snake.tagline': 'Guidez le serpent néon, mangez des pommes lumineuses et grandissez sans heurter les murs ni vous-même.',
  'game.snake.help':
    'Dirigez le serpent avec les flèches, WASD, les gestes tactiles ou la croix directionnelle à l’écran.\nMangez les pommes lumineuses pour marquer des points et grandir.\nÉvitez de heurter votre propre queue — et les murs, sauf si la traversée des bords est activée.\nPersonnalisez la vitesse, la taille de la grille et le comportement des murs dans les Paramètres.',

  'game.blocks.name': 'Blocs',
  'game.blocks.badge': 'Blocs qui Tombent',
  'game.blocks.tagline': 'Pivotez, laissez tomber et empilez les tétrominos pour effacer des lignes et enchaîner les combos.',
  'game.blocks.help':
    'Déplacez les pièces à gauche/droite avec les flèches ou A/D, pivotez avec Haut/W, descendez vite avec Bas/S et posez instantanément avec Espace.\nComplétez des lignes horizontales entières pour les effacer et gagner des bonus de combo.\nEffacer plusieurs lignes d’un coup rapporte plus de points et accélère le niveau.\nActivez l’aperçu fantôme et choisissez le niveau de départ dans les Paramètres.',

  'game.breakout.name': 'Breakout',
  'game.breakout.badge': 'Casse-briques',
  'game.breakout.tagline': 'Renvoyez la balle avec votre raquette, brisez des murs de briques et passez au niveau supérieur.',
  'game.breakout.help':
    'Déplacez la raquette à la souris, au doigt ou avec les flèches Gauche/Droite.\nFaites rebondir la balle pour briser toutes les briques ; les briques blindées exigent plusieurs impacts.\nFrapper près des bords de la raquette renvoie la balle selon un angle plus aigu.\nDétruisez tout le mur pour passer au niveau suivant avant de perdre toutes vos vies.',

  'game.connect4.name': 'Puissance 4',
  'game.connect4.badge': 'Plateau IA',
  'game.connect4.tagline': 'Glissez des jetons dans 7 colonnes et alignez-en quatre avant votre adversaire.',
  'game.connect4.help':
    'Jouez à tour de rôle en déposant un jeton coloré dans l’une des 7 colonnes (clic ou touches 1–7).\nChaque jeton tombe dans la case libre la plus basse de sa colonne.\nSoyez le premier à aligner quatre de vos jetons à l’horizontale, à la verticale ou en diagonale.\nChangez le niveau de l’IA ou passez en mode 2 joueurs sur le même écran dans les Paramètres.',

  'game.reversi.name': 'Reversi',
  'game.reversi.badge': 'Stratégie IA',
  'game.reversi.tagline': 'Encadrez et retournez les pions adverses pour dominer le plateau 8×8.',
  'game.reversi.help':
    'Posez un pion de façon à encadrer un ou plusieurs pions adverses en ligne droite (horizontale, verticale ou diagonale).\nTous les pions adverses encadrés se retournent à votre couleur.\nSi vous n’avez aucun coup légal, votre tour passe automatiquement.\nLe joueur ayant le plus de pions lorsque le plateau est plein ou bloqué remporte la partie.',

  'game.checkers.name': 'Dames',
  'game.checkers.badge': 'Plateau Classique',
  'game.checkers.tagline': 'Sautez, enchaînez les prises multiples et couronnez des dames sur le plateau classique 8×8.',
  'game.checkers.help':
    'Déplacez vos pions en diagonale vers l’avant sur les cases foncées.\nSautez par-dessus un pion adverse adjacent vers une case libre pour le capturer ; les prises et rafles multiples sont obligatoires.\nAtteignez la rangée adverse pour promouvoir un pion en Dame, capable d’avancer et de reculer.\nCapturez tous les pions adverses ou privez-les de tout coup légal pour gagner.',

  'game.mancala.name': 'Mancala',
  'game.mancala.badge': 'Trous & Pierres',
  'game.mancala.tagline': 'Semez des pierres dans les cases du Kalah pour gagner des tours gratuits et capturer les pierres adverses.',
  'game.mancala.help':
    'Choisissez l’un de vos 6 trous pour semer ses pierres dans le sens antihoraire, une par trou (en sautant le grenier adverse).\nSi votre dernière pierre tombe dans votre propre grenier, vous rejouez immédiatement.\nSi votre dernière pierre tombe dans un trou vide de votre camp, vous la capturez avec toutes celles du trou d’en face.\nQuand un camp est vide, les pierres restantes vont à leur propriétaire ; le plus grand total dans le grenier gagne.',

  'game.dotsboxes.name': 'Pipopipette',
  'game.dotsboxes.badge': 'Grille de Territoire',
  'game.dotsboxes.tagline': 'Tracez des segments, fermez des carrés pour rejouer et piégez votre rival dans les fins de partie en chaîne.',
  'game.dotsboxes.help':
    'Touchez n’importe quel segment libre entre deux points adjacents pour le tracer.\nFermer le quatrième côté d’un carré 1×1 vous attribue cette case et un tour bonus immédiat.\nMéfiez-vous des longues chaînes : sacrifier deux cases permet parfois de récupérer une chaîne bien plus grande.\nLe joueur qui possède le plus de cases une fois tous les traits tracés remporte la partie.',

  'game.gomoku.name': 'Gomoku',
  'game.gomoku.badge': 'Cinq à la Suite',
  'game.gomoku.tagline': 'Posez vos pierres sur le quadrillage en bois et soyez le premier à en aligner cinq.',
  'game.gomoku.help':
    'Noir joue en premier ; posez vos pierres à tour de rôle sur les intersections libres.\nConstruisez des alignements ouverts de trois ou quatre pierres tout en bloquant les menaces adverses.\nLe premier joueur à aligner cinq pierres ou plus sans interruption (horizontalement, verticalement ou en diagonale) gagne.\nChoisissez un plateau 13×13 ou 15×15, ou le mode 2 joueurs dans les Paramètres.',

  'game.uttt.name': 'Morpion Ultime',
  'game.uttt.badge': 'Méta-stratégie',
  'game.uttt.tagline': 'Remportez des grilles 3×3 locales pour conquérir la méta-grille — chaque coup impose la prochaine grille adverse.',
  'game.uttt.help':
    'Le plateau est une méta-grille 3×3 composée de neuf grilles locales de Morpion 3×3.\nLa case où vous jouez envoie votre adversaire dans la grille locale correspondante.\nSi cette grille cible est déjà gagnée ou pleine, votre adversaire peut jouer dans n’importe quelle grille ouverte.\nRemportez trois grilles locales alignées sur la méta-grille pour gagner le match.',

  'game.chess.name': 'Échecs',
  'game.chess.badge': 'IA Règles Complètes',
  'game.chess.tagline': 'Le duel stratégique intemporel en 8×8 avec toutes les règles : roque, prise en passant et promotion.',
  'game.chess.help':
    'Cliquez sur une pièce pour afficher ses coups légaux, puis cliquez sur une case surlignée pour la déplacer.\nToutes les règles s’appliquent : roque, prise en passant, promotion du pion, échec, échec et mat, pat et nulles (50 coups / matériel insuffisant).\nProtégez votre Roi et mettez le Roi adverse échec et mat pour gagner.\nChoisissez votre camp, la force de l’IA ou le mode 2 joueurs dans les Paramètres.',

  'game.hex.name': 'Hex',
  'game.hex.badge': 'Connexion',
  'game.hex.tagline': 'Reliez vos deux bords opposés de même couleur sur une grille hexagonale — aucun match nul possible.',
  'game.hex.help':
    'Posez à tour de rôle des pierres colorées sur des hexagones vides.\nReliez vos deux bords opposés de votre couleur par une chaîne continue de pierres pour gagner.\nAvec la règle du gâteau activée, le second joueur peut échanger les camps au 2e tour pour équilibrer l’avantage du premier coup.\nUne partie de Hex ne peut jamais se terminer par un match nul.',

  'game.go.name': 'Go',
  'game.go.badge': '9×9 – 19×19',
  'game.go.tagline': 'Encerclez des territoires et capturez des pierres sur un goban 9×9, 13×13 ou complet 19×19 sur ordinateur.',
  'game.go.help':
    'Noir commence ; posez des pierres sur les intersections pour entourer du territoire libre et capturer les groupes adverses.\nUn groupe sans aucune intersection libre adjacente (liberté) est capturé et retiré du plateau.\nLe suicide et la répétition immédiate de position (Ko) sont interdits.\nPassez quand il n’y a plus de coup utile ; deux passes consécutives terminent la partie et comptent territoire + pierres (règles chinoises, Komi 6,5).',

  'game.morris.name': 'Moulin',
  'game.morris.badge': 'Classique Antique',
  'game.morris.tagline': 'Formez des moulins de trois pierres pour capturer celles du rival lors des phases de pose, déplacement et saut.',
  'game.morris.help':
    'Phase 1 (Pose) : placez à tour de rôle vos 9 pierres sur les intersections libres.\nPhase 2 (Déplacement) : faites glisser une pierre le long d’une ligne vers un point voisin libre. Avec 3 pierres restantes, vous pouvez sauter où vous voulez (si activé).\nFormer un Moulin (3 pierres alignées) permet de retirer une pierre adverse hors moulin (sauf si toutes sont dans des moulins).\nRéduisez l’adversaire à 2 pierres ou bloquez tous ses coups pour gagner.',

  'game.backgammon.name': 'Backgammon',
  'game.backgammon.badge': 'Dés & Course',
  'game.backgammon.tagline': 'Lancez les dés, frappez les pions isolés, bâtissez des barrages et sortez vos 15 dames en premier.',
  'game.backgammon.help':
    'Lancez deux dés et déplacez vos dames vers votre jan intérieur ; un double donne quatre déplacements.\nAtterrir sur une dame adverse isolée l’envoie sur la barre ; les dames sur la barre doivent rentrer en premier.\nVous ne pouvez pas vous poser sur une flèche tenue par deux dames adverses ou plus.\nUne fois vos 15 dames dans votre jan intérieur, sortez-les — le premier à toutes les sortir gagne.',

  'game.hnefatafl.name': 'Hnefatafl',
  'game.hnefatafl.badge': 'Échecs Vikings',
  'game.hnefatafl.tagline': 'Échecs vikings asymétriques : escortez le Roi vers un coin refuge ou encerclez-le pour le capturer.',
  'game.hnefatafl.help':
    'Toutes les pièces se déplacent orthogonalement d’autant de cases libres que souhaité (comme une tour aux échecs) ; seul le Roi peut s’arrêter sur le trône central ou les coins.\nCapturez les pièces ordinaires en les prenant en tenaille entre deux des vôtres (ou une pièce et un coin/trône vide hostile).\nLes Défenseurs gagnent en amenant le Roi sur l’une des quatre cases de coin.\nLes Attaquants gagnent en encerclant le Roi sur ses 4 côtés (ou 3 côtés plus le trône ou un bord).',

  'game.wordplay.name': 'Jeu de Mots',
  'game.wordplay.badge': 'Quotidien & Libre',
  'game.wordplay.tagline': 'Devinez le mot secret de 5 lettres en 6 essais grâce aux indices colorés lettre par lettre.',
  'game.wordplay.help':
    'Saisissez un mot valide de 5 lettres puis appuyez sur Entrée — vous avez 6 essais.\nVert : lettre bien placée ; jaune : présente ailleurs dans le mot ; gris : absente du mot.\nJouez au Mot du Jour ou passez en Jeu Libre illimité dans les Paramètres.\nActivez le Mode Difficile pour imposer la réutilisation de tous les indices révélés.',

  'game.memory.name': 'Mémoire',
  'game.memory.badge': 'Mémoire Visuelle',
  'game.memory.tagline': 'Retournez les cartes pour trouver les paires avec des multiplicateurs de combo en un minimum de coups.',
  'game.memory.help':
    'Touchez deux cartes face cachée pour les retourner.\nLes paires identiques restent visibles et augmentent votre multiplicateur de combo.\nLes cartes différentes se retournent après un bref aperçu.\nTrouvez toutes les paires en un minimum de coups et de temps.',

  // 22 New Games
  'game.klondike.name': 'Solitaire Klondike',
  'game.klondike.badge': 'Jeu Classique',
  'game.klondike.tagline': 'Bâtissez quatre fondations de l’As au Roi par couleur, en pioche de 1 ou 3 cartes.',
  'game.klondike.help':
    'Empilez les cartes sur les 7 colonnes du tableau en ordre décroissant et en alternant les couleurs (rouge sur noir).\nMontez les As sur les 4 fondations et complétez chaque couleur de l’As au Roi.\nTouchez la pioche pour tirer 1 ou 3 cartes (réglable dans les Paramètres) et placez les Rois sur les colonnes vides.\nTouchez une carte pour la sélectionner et la déplacer, ou utilisez la fin automatique une fois toutes les cartes révélées.',

  'game.freecell.name': 'FreeCell',
  'game.freecell.badge': 'Solitaire Ouvert',
  'game.freecell.tagline': 'Toutes les 52 cartes face visible — exploitez quatre cellules libres pour trier chaque couleur.',
  'game.freecell.help':
    'Les 52 cartes sont distribuées face visible en 8 colonnes ; construisez les 4 fondations de l’As au Roi par couleur.\nEmpilez les cartes du tableau en ordre décroissant et en alternant les couleurs.\nUtilisez les 4 cellules libres comme emplacements temporaires d’une carte ; les cellules et colonnes vides permettent de déplacer de plus grandes suites.\nPresque chaque donne est résoluble avec de la méthode.',

  'game.spider.name': 'Spider Solitaire',
  'game.spider.badge': '1–4 Couleurs',
  'game.spider.tagline': 'Formez huit suites complètes du Roi à l’As d’une même couleur sur dix colonnes.',
  'game.spider.help':
    'Construisez des suites décroissantes sur les 10 colonnes ; toute carte peut se poser sur le rang supérieur, mais seules les suites d’une même couleur se déplacent ensemble.\nUne suite complète du Roi à l’As de la même couleur est automatiquement retirée.\nTouchez la pioche pour distribuer une nouvelle carte sur chaque colonne (remplissez d’abord les colonnes vides).\nChoisissez la difficulté 1, 2 ou 4 couleurs dans les Paramètres.',

  'game.blackjack.name': 'Blackjack',
  'game.blackjack.badge': 'Casino 21',
  'game.blackjack.tagline': 'Battez le croupier à 21 avec Tirer, Rester, Doubler, Séparer et suivi de solde.',
  'game.blackjack.help':
    'Placez une mise et appuyez sur Distribuer pour recevoir deux cartes face à la carte visible du croupier.\nLes cartes numérotées valent leur chiffre, les figures valent 10 et les As valent 1 ou 11.\nTirer ajoute une carte, Rester conserve votre main, Doubler double votre mise pour une dernière carte et Séparer divise une paire.\nBattez le croupier sans dépasser 21 ; un Blackjack naturel paie 3 pour 2.',

  'game.mahjong.name': 'Mahjong Solitaire',
  'game.mahjong.badge': 'Paires de Tuiles',
  'game.mahjong.tagline': 'Videz des pyramides de tuiles superposées en associant les tuiles libres identiques.',
  'game.mahjong.help':
    'Sélectionnez deux tuiles libres identiques pour les retirer du plateau.\nUne tuile est libre si aucune tuile ne repose dessus et si au moins son côté gauche ou droit est dégagé.\nLes Saisons s’associent entre elles, tout comme les Fleurs entre elles.\nUtilisez Indice ou Mélanger en cas de blocage, et changez entre Tortue, Pyramide et Arène dans les Paramètres.',

  'game.mastermind.name': 'Mastermind',
  'game.mastermind.badge': 'Décodeur',
  'game.mastermind.tagline': 'Percez le code couleur secret grâce aux pions d’indices bien et mal placés.',
  'game.mastermind.help':
    'Choisissez des couleurs dans la palette (ou appuyez sur 1–8) pour remplir une rangée, puis validez.\nChaque pion noir plein indique une bonne couleur à la bonne place ; chaque pion blanc indique une bonne couleur mal placée.\nDéduisez le code exact avant d’épuiser vos essais.\nRéglez la longueur du code, le nombre de couleurs et les doublons dans les Paramètres.',

  'game.fifteen.name': 'Taquin',
  'game.fifteen.badge': 'Tuiles Glissantes',
  'game.fifteen.tagline': 'Faites glisser les tuiles numérotées dans l’ordre sur des grilles 3×3, 4×4 ou 5×5 toujours résolubles.',
  'game.fifteen.help':
    'Cliquez sur une tuile dans la même ligne ou colonne que la case vide pour la faire glisser (ou utilisez les flèches / WASD).\nRangez toutes les tuiles par ordre croissant depuis le haut gauche avec la case vide en bas à droite.\nChaque mélange est mathématiquement garanti résoluble.\nEssayez les grilles 3×3, 4×4 ou 5×5 dans les Paramètres et battez votre meilleur temps.',

  'game.lightsout.name': 'Lights Out',
  'game.lightsout.badge': 'Grille d’Interrupteurs',
  'game.lightsout.tagline': 'Éteignez chaque case lumineuse alors que chaque appui inverse aussi ses voisines.',
  'game.lightsout.help':
    'Touchez une case pour inverser sa lumière ainsi que celle de ses voisines orthogonales (haut, bas, gauche, droite).\nÉteignez absolument toutes les lumières pour résoudre le casse-tête.\nChaque grille générée est garantie résoluble — essayez d’égaler ou de battre le Par.\nUtilisez Indice pour un coup de pouce, ou choisissez une grille 4×4, 5×5 ou 6×6 dans les Paramètres.',

  'game.kenken.name': 'KenKen',
  'game.kenken.badge': 'Calcudoku',
  'game.kenken.tagline': 'Remplissez la grille de chiffres uniques par ligne et colonne en respectant chaque cage arithmétique.',
  'game.kenken.help':
    'Remplissez chaque ligne et chaque colonne avec les chiffres de 1 à N sans répétition.\nChaque cage encadrée indique un résultat cible et un opérateur (+, −, ×, ÷) que ses chiffres doivent former.\nUn chiffre peut se répéter dans une cage tant qu’il n’apparaît pas deux fois sur la même ligne ou colonne.\nUtilisez le mode Notes pour les candidats, Indice si besoin, et choisissez 4×4, 5×5 ou 6×6 dans les Paramètres.',

  'game.floodit.name': 'Flood-It',
  'game.floodit.badge': 'Inondation',
  'game.floodit.tagline': 'Unifiez toute la grille en une seule couleur depuis le coin supérieur gauche dans la limite de coups.',
  'game.floodit.help':
    'Votre zone inondée démarre dans le coin supérieur gauche.\nChoisissez une couleur (ou touchez une case de cette couleur) pour changer votre zone et absorber les cases adjacentes identiques.\nRecouvrez tout le plateau d’une seule couleur avant de manquer de coups.\nChoisissez des grilles 10×10, 14×14 ou 18×18 dans les Paramètres.',

  'game.pegsolitaire.name': 'Solitaire (Billes)',
  'game.pegsolitaire.badge': 'Puzzle de Sauts',
  'game.pegsolitaire.tagline': 'Faites sauter les billes orthogonalement par-dessus leurs voisines jusqu’à n’en laisser qu’une.',
  'game.pegsolitaire.help':
    'Sélectionnez une bille et sautez orthogonalement par-dessus une bille adjacente vers un trou vide deux cases plus loin.\nLa bille sautée est retirée du plateau.\nContinuez jusqu’à ce qu’il ne reste qu’une seule bille — finir au trou central est une victoire parfaite !\nAlternez entre le plateau anglais (33 trous) et européen (37 trous) dans les Paramètres.',

  'game.pipes.name': 'Pipes',
  'game.pipes.badge': 'Réseau de Tuyaux',
  'game.pipes.tagline': 'Faites pivoter les tuyaux pour alimenter chaque nœud depuis la source centrale sans fuite.',
  'game.pipes.help':
    'Cliquez ou touchez une case pour la faire pivoter de 90° dans le sens horaire ; clic droit pour la verrouiller.\nLes tuyaux connectés s’illuminent en direct depuis la source d’énergie centrale.\nPivotez les tuiles jusqu’à ce que chaque tuyau du plateau soit alimenté sans extrémité ouverte.\nChoisissez une grille 5×5, 7×7 ou 9×9 dans les Paramètres.',

  'game.hanoi.name': 'Tours de Hanoï',
  'game.hanoi.badge': 'Logique Classique',
  'game.hanoi.tagline': 'Déplacez toute la pile de disques vers le piquet de droite en un minimum de coups.',
  'game.hanoi.help':
    'Touchez un piquet source puis un piquet de destination (ou appuyez sur 1, 2, 3) pour déplacer le disque du dessus.\nVous ne pouvez déplacer qu’un disque à la fois et jamais poser un grand disque sur un plus petit.\nTransférez toute la tour sur le piquet le plus à droite pour gagner.\nVisez le nombre de coups optimal (2ⁿ − 1) et réglez le nombre de disques (3–8) dans les Paramètres.',

  'game.pong.name': 'Pong',
  'game.pong.badge': 'Duel Arcade',
  'game.pong.tagline': 'Renvoyez la balle hors de portée de votre rival en 1J contre IA ou à 2 joueurs en local.',
  'game.pong.help':
    'Déplacez votre raquette avec W/S, les flèches Haut/Bas ou en glissant directement sur l’écran.\nFrappez la balle près des bords de la raquette pour donner des angles tranchants.\nMarquez un point dès que votre adversaire manque la balle.\nAlternez entre 1J contre IA et 2J Local, ou ajustez la vitesse et le score gagnant dans les Paramètres.',

  'game.invaders.name': 'Space Invaders',
  'game.invaders.badge': 'Tir Rétro',
  'game.invaders.tagline': 'Défendez la Terre contre les vagues extraterrestres, abritez-vous derrière les bunkers et visez les OVNIs.',
  'game.invaders.help':
    'Déplacez votre canon laser avec Gauche/Droite (ou A/D) et tirez avec Espace, ou utilisez les commandes tactiles.\nDétruisez toutes les rangées d’aliens avant qu’ils n’atteignent vos bunkers ; plus ils sont rares, plus ils accélèrent.\nAbritez-vous derrière les 4 boucliers destructibles et abattez les OVNIs bonus pour plus de points.\nNettoyez une vague pour avancer et viser un nouveau record.',

  'game.asteroids.name': 'Asteroids',
  'game.asteroids.badge': 'Espace Vectoriel',
  'game.asteroids.tagline': 'Pivotez, accélérez et pulvérisez des astéroïdes qui se fragmentent dans un espace sans bord.',
  'game.asteroids.help':
    'Pivotez avec Gauche/Droite (A/D), accélérez avec Haut (W), tirez avec Espace et utilisez l’hyperespace avec H.\nLes gros astéroïdes se divisent en moyens puis en petits rochers avant de disparaître.\nVotre vaisseau et vos tirs traversent les bords de l’écran sans interruption.\nDétruisez tous les astéroïdes pour passer à la vague suivante sans perdre vos 3 vies.',

  'game.simon.name': 'Simon',
  'game.simon.badge': 'Mémoire Sonore',
  'game.simon.tagline': 'Observez et écoutez la séquence lumineuse et musicale qui s’allonge, puis reproduisez-la sans faute.',
  'game.simon.help':
    'Appuyez sur Démarrer et regardez les touches colorées s’illuminer en musique.\nReproduisez exactement la séquence en touchant les pavés ou avec les touches 1–4 (ou Q/W/A/S).\nChaque manche ajoute une nouvelle étape à la séquence.\nActivez la vitesse Rapide ou le Mode Strict (redémarrage à la moindre erreur) dans les Paramètres.',

  'game.yahtzee.name': 'Yahtzee',
  'game.yahtzee.badge': 'Feuille de Dés',
  'game.yahtzee.tagline': 'Lancez cinq dés, gardez les bons et remplissez les 13 catégories pour un score record.',
  'game.yahtzee.help':
    'Lancez jusqu’à 3 fois par tour ; touchez un dé entre deux lancers pour le conserver ou le relâcher.\nChoisissez une catégorie libre sur la feuille pour valider vos points (l’aperçu affiche chaque option).\nAtteignez 63+ dans la section supérieure pour un bonus de 35 points ; chaque Yahtzee supplémentaire vaut +100 points.\nJouez en Solo pour le record ou à 2 joueurs sur le même écran dans les Paramètres.',

  'game.battleship.name': 'Bataille Navale',
  'game.battleship.badge': 'Tactique Navale',
  'game.battleship.tagline': 'Déployez votre flotte de 5 navires sur une grille 10×10 et coulez l’armada ennemie en premier.',
  'game.battleship.help':
    'Placez vos 5 navires manuellement sur votre grille (cliquez pour poser, pivotez H/V) ou cliquez sur Placement auto.\nLancez la bataille puis cliquez sur les cases des eaux ennemies pour tirer vos salves.\nRouge signale un touché, blanc un coup dans l’eau ; coulez les 5 navires adverses avant qu’il ne coule les vôtres.\nRéglez la difficulté de l’IA (Facile, Moyen, Difficile) dans les Paramètres.',

  'game.quoridor.name': 'Quoridor',
  'game.quoridor.badge': 'Course Labyrinthe',
  'game.quoridor.tagline': 'Amenez votre pion sur le bord opposé tout en posant des murs pour détourner votre adversaire.',
  'game.quoridor.help':
    'À votre tour, déplacez votre pion d’une case orthogonalement (en sautant par-dessus un adversaire adjacent) OU posez un mur.\nVous disposez de 10 murs ; alternez entre Déplacer, Mur horizontal et Mur vertical.\nLes murs ne peuvent jamais bloquer complètement l’accès d’un joueur à sa ligne d’arrivée.\nLe premier pion à atteindre une case du bord opposé remporte la partie.',

  'game.xiangqi.name': 'Xiangqi',
  'game.xiangqi.badge': 'Échecs Chinois',
  'game.xiangqi.tagline': 'Échecs chinois classiques en 9×10 avec la Rivière, les Palais, les Canons et le Général volant.',
  'game.xiangqi.help':
    'Rouge joue en premier ; les pièces se placent sur les intersections. Général et Conseillers restent dans le Palais 3×3, et les Généraux ne peuvent jamais se faire face sans obstacle.\nLes Éléphants avancent de 2 points en diagonale (bloqués si le centre est occupé) sans traverser la Rivière ; les Cavaliers sautent en L s’ils ne sont pas entravés.\nLes Canons se déplacent comme les Chars mais doivent sauter exactement une pièce pour capturer ; les Soldats gagnent le déplacement latéral après la Rivière.\nMettez le Général adverse mat ou pat pour gagner. Les libellés en anglais sont réglables dans les Paramètres.',

  'game.shogi.name': 'Shogi',
  'game.shogi.badge': 'Échecs Japonais',
  'game.shogi.tagline': 'Échecs japonais complets en 9×9 avec promotions de pièces et parachutage des pièces capturées.',
  'game.shogi.help':
    'Sente (en bas) commence ; la pointe des pièces indique leur sens d’avancée.\nEntrer, se déplacer ou sortir des 3 dernières rangées adverses permet de promouvoir la plupart des pièces.\nLes pièces ennemies capturées rejoignent votre Main (Komadai) et peuvent être parachutées sur presque toute case libre à votre tour (pas deux pions non promus sur la même colonne).\nMettez le Roi adverse échec et mat pour gagner. Les libellés en anglais sont réglables dans les Paramètres.',

  // 44 Games: Hub Card Highlights (3 bullets separated by \n)
  'game.2048.highlights':
    'Grilles 4×4 & 5×5 · Tuile cible réglable\nFlèches clavier, WASD & glissement tactile\nAnnulation 1 coup & mode infini',
  'game.minesweeper.highlights':
    'Plateaux 9×9, 12×12 & 16×16\nPremier clic toujours sûr\nDrapeau au toucher & clic simultané',
  'game.sudoku.highlights':
    'Générateur Facile, Moyen & Difficile\nEffacement auto des notes & conflits\nPavé numérique clavier & tactile',
  'game.nonogram.highlights':
    'Grilles générées 5×5, 8×8 & 10×10\nLignes terminées barrées automatiquement\nMode Remplir / Marquer × + vérification',
  'game.snake.highlights':
    'Vitesses Détente, Normale & Rapide\nMurs ou traversée · 3 tailles de grille\nGlissement, croix directionnelle & clavier',
  'game.blocks.highlights':
    'Aperçu fantôme & file suivante en option\nNiveau de départ personnalisé (1–8)\nChute directe, wall kicks & barre tactile',
  'game.breakout.highlights':
    'Vitesse, raquette & vies personnalisables\nCanvas fluide 60 fps + briques blindées\nGlissement, souris & clavier',
  'game.connect4.highlights':
    'IA minimax Facile, Moyen & Difficile\nMode 2 joueurs local + annuler le coup\nClic/toucher colonne ou touches 1–7',
  'game.reversi.highlights':
    'IA positionnelle (Facile / Moyen / Difficile)\nMode 2 joueurs local + coups suggérés\nPasse automatique & stratégie de coins',
  'game.checkers.highlights':
    'Rafles obligatoires & passage en dame\nIA alpha-bêta Facile, Moyen & Difficile\nMode 2 joueurs local + annuler le coup',
  'game.mancala.highlights':
    '3, 4 ou 5 graines par trou\nTours gratuits & captures opposées\nIA minimax + mode 2 joueurs local',
  'game.dotsboxes.highlights':
    'Grilles de 4×4, 5×5 & 6×6 cases\nIA experte en chaînes + mode 2 joueurs\nZones tactiles précises & tours bonus',
  'game.gomoku.highlights':
    'Plateaux 13×13 & 15×15 avec hoshis\nIA évaluant les menaces + mode 2 joueurs\nLigne gagnante surlignée & annulation',
  'game.uttt.highlights':
    'Mise en évidence de la grille active\nIA alpha-bêta + mode 2 joueurs\nDuels tactiques rapides en 2 minutes',
  'game.chess.highlights':
    'Jouez Blancs ou Noirs contre IA ou 2J\nRoque, en passant & choix de promotion\nAlertes d’échec, captures & annulation',
  'game.hex.highlights':
    'Grilles losanges 7×7, 9×9 & 11×11\nRègle du gâteau en option (échange tour 2)\nIA plus court chemin + chemin gagnant',
  'game.go.highlights':
    '9×9, 13×13 & grand 19×19 sur ordinateur\nCaptures, règle du Ko & score chinois\nPierre fantôme, passer & annuler',
  'game.morris.highlights':
    'Plateau SVG concentrique à 24 points\nPose, glissement & saut en option\nCaptures par moulin + IA & 2 joueurs',
  'game.backgammon.highlights':
    'Plateau complet 24 flèches, barre & sortie\nCompteur de pips & cibles surlignées\nIA heuristique multi-coups + 2 joueurs',
  'game.hnefatafl.highlights':
    'Plateaux Brandubh 7×7 & Tablut 9×9\nDéfenseurs ou Attaquants contre l’IA\nCaptures en tenaille & fuite aux coins',
  'game.wordplay.highlights':
    'Mot du jour + Jeu libre illimité\nMode Difficile & contraste élevé\nSuivi des séries & mots trouvés',
  'game.memory.highlights':
    'Grilles 4×4 Détente & 6×4 Défi\nDurée d’aperçu des cartes réglable\nScore combo en série & chronomètre',
  'game.klondike.highlights':
    'Modes pioche 1 carte & pioche 3 cartes\nDéplacement au toucher, annul. & auto-fin\nCompteur de coups & meilleur temps',
  'game.freecell.highlights':
    'Super-déplacement de piles multiples\nMontée auto sûre aux fondations & annul.\nLes 52 cartes visibles dès le tour 1',
  'game.spider.highlights':
    'Difficultés 1, 2 & 4 couleurs\nRetrait auto des suites Roi→As unies\nHistorique d’annulation complet & score',
  'game.blackjack.highlights':
    'Sabot de 6 jeux · Blackjack payé 3:2\nTirer, Rester, Doubler & Séparer\nMises en jetons & recharge gratuite',
  'game.mahjong.highlights':
    'Dispositions Tortue, Pyramide & Arène\nDonnes garanties solubles + Indice\nDétection de blocage & Mélange',
  'game.fifteen.highlights':
    'Mélanges solubles 3×3, 4×4 & 5×5\nGlissement multi-tuiles + flèches clavier\nCompteur de coups & meilleur temps',
  'game.lightsout.highlights':
    'Plateaux solubles 4×4, 5×5 & 6×6\nObjectif Par exact & Indice en direct\nRéinitialiser ou lancer un nouveau défi',
  'game.kenken.highlights':
    'Générateur de cages 4×4, 5×5 & 6×6\nNotes crayon, détection conflits & cages\nSaisie clavier, Indice & chronomètre',
  'game.floodit.highlights':
    'Grilles couleur 10×10, 14×14 & 18×18\nPalette ou cases au toucher + Annuler\n% inondé en direct & budget de coups',
  'game.pegsolitaire.highlights':
    'Plateaux Anglais (33) & Européen (37)\nCibles de saut surlignées & saut auto\nAnnulation complète & victoire au centre',
  'game.pipes.highlights':
    'Grilles arbre couvrant 5×5, 7×7 & 9×9\nFlux lumineux en temps réel par BFS\nClic droit pour verrouiller les tuiles',
  'game.mastermind.highlights':
    'Codes de 4 ou 5 pions · 6 ou 8 couleurs\nDoublons en option & libellés chiffrés\nPalette au clic + touches clavier 1–8',
  'game.hanoi.highlights':
    '3 à 8 disques · Suivi optimal 2ⁿ−1\nTouchez les tiges ou touches 1, 2, 3\nAnnulation complète & couleurs nettes',
  'game.pong.highlights':
    '1J contre IA (3 niveaux) & 2J local\nEffets d’angle & vitesse personnalisable\nClavier + glissement tactile/souris',
  'game.invaders.highlights':
    'Vagues d’aliens pixelisés animés 5×11\n4 boucliers destructibles & OVNI bonus\nRythme croissant + contrôles tactiles',
  'game.asteroids.highlights':
    'Poussée 360°, inertie & traversée d’écran\nDivision Grand → Moyen → Petit rocher\nHyperespace + boutons mobiles',
  'game.simon.highlights':
    'Touches musicales synthétisées Web Audio\nVitesses Normale & Rapide + Mode Strict\nToucher ou clavier 1–4 / Q-W-A-S',
  'game.yahtzee.highlights':
    'Feuille complète 13 catégories + bonus\nAperçu en direct des points possibles\nMeilleur score solo ou 2J local',
  'game.battleship.highlights':
    'Pose/rotation manuelle ou Placement auto\nIA chasse-et-cible à parité (3 niveaux)\nCôte à côte desktop & onglets mobiles',
  'game.quoridor.highlights':
    'Plateau 9×9 · 10 murs par joueur\nValidation de chemin BFS & sauts\nIA plus court chemin + 2J local & Annuler',
  'game.xiangqi.highlights':
    'Règles complètes : Rivière, Palais & Canons\nHanzi traditionnels + option anglais\nIA alpha-bêta (3 niveaux) & 2J local',
  'game.shogi.highlights':
    'Promotions & parachutages du Komadai\nRègles Nifu & mat + Kanji/EN\nIA alpha-bêta (3 niveaux) & 2J local',

  // Extra HUD Pills
  'pill.Grid': 'Grille',
  'pill.Hints': 'Indices',

  // Sound Volume
  'shell.soundOff': 'Désactivé',
  'shell.soundSoft': 'Doux',
  'shell.soundNormal': 'Normal',

  // Daily Challenges
  'daily.hubTitle': 'Défis du jour',
  'daily.streakBadge': 'Série de {count} j',
  'daily.done': 'Terminé',
  'daily.play': 'Défi du jour',
  'daily.activeBanner': 'Défi du jour · {date}',
  'daily.completedBanner': 'Défi du jour réussi · {date}',

  // Stats & Backup
  'stats.button': 'Stats',
  'stats.openTitle': 'Stats & Sauvegarde',
  'stats.modalTitle': 'Stats & Sauvegarde',
  'stats.played': 'Jouées',
  'stats.wins': 'Victoires',
  'stats.winRate': 'Taux',
  'stats.bestStreak': 'Meilleure série',
  'stats.dailyStreak': 'Série du jour',
  'stats.gamesTried': 'Jeux essayés',
  'stats.perGame': 'Détail par jeu',
  'stats.empty': 'Jouez à n’importe quel jeu pour suivre vos statistiques.',
  'stats.backupTitle': 'Sauvegarde & Restauration',
  'stats.backupDesc': 'Exportez vos stats, séries quotidiennes, favoris et réglages en JSON, ou restaurez une sauvegarde.',
  'stats.export': 'Exporter JSON',
  'stats.import': 'Importer JSON',
  'stats.reset': 'Réinitialiser',
  'stats.confirmReset': 'Confirmer',
  'stats.exportDone': 'Sauvegarde JSON téléchargée.',
  'stats.importDone': '{games} bilans de jeux et {days} jours de défis restaurés.',
  'stats.importError': 'Fichier invalide. Veuillez choisir une sauvegarde JSON valide.',
  'stats.resetDone': 'Toutes les stats et séries ont été effacées.',

  // Common In-Game Controls & Actions
  'ui.undo': 'Annuler',
  'ui.hint': 'Indice',
  'ui.notes': 'Notes',
  'ui.notesOn': 'Notes act.',
  'ui.notesOff': 'Notes dés.',
  'ui.erase': 'Effacer',
  'ui.clear': 'Vider',
  'ui.reset': 'Réinit.',
  'ui.restart': 'Recommencer',
  'ui.newGame': 'Nouvelle partie',
  'ui.newDeal': 'Nouvelle donne',
  'ui.playAgain': 'Rejouer',
  'ui.keepPlaying': 'Continuer',
  'ui.continue': 'Continuer',
  'ui.start': 'Démarrer',
  'ui.startGame': 'Lancer',
  'ui.pause': 'Pause',
  'ui.resume': 'Reprendre',
  'ui.pass': 'Passer',
  'ui.resign': 'Abandonner',
  'ui.deal': 'Distribuer',
  'ui.hit': 'Tirer',
  'ui.stand': 'Rester',
  'ui.double': 'Doubler',
  'ui.split': 'Séparer',
  'ui.roll': 'Lancer',
  'ui.rollDice': 'Lancer les dés',
  'ui.autoComplete': 'Fin auto',
  'ui.rotate': 'Pivoter',
  'ui.shuffle': 'Mélanger',
  'ui.check': 'Vérifier',
  'ui.submit': 'Valider',
  'ui.fire': 'Tirer',
  'ui.ready': 'Prêt',
  'ui.flag': 'Drapeau',
  'ui.flagMode': 'Mode drapeau',
  'ui.reveal': 'Révéler',
  'ui.fill': 'Remplir',
  'ui.mark': 'Marquer',
  'ui.move': 'Déplacer',
  'ui.wall': 'Mur',
  'ui.placeWall': 'Poser un mur',
  'ui.promote': 'Promouvoir',
  'ui.skip': 'Passer',
  'ui.next': 'Suivant',
  'ui.nextRound': 'Manche suivante',
  'ui.back': 'Retour',
  'ui.confirm': 'Confirmer',
  'ui.cancel': 'Annuler',
  'ui.on': 'Oui',
  'ui.off': 'Non',
  'ui.daily': 'Du jour',
  'ui.freePlay': 'Jeu libre',
  'ui.random': 'Aléatoire',
  'ui.autoPlace': 'Placement auto',
  'ui.drop': 'Lâcher',
  'ui.hold': 'Réserve',
  'ui.left': 'Gauche',
  'ui.right': 'Droite',
  'ui.up': 'Haut',
  'ui.down': 'Bas',
  'ui.bet': 'Miser',
  'ui.allIn': 'Tapis',
  'ui.clearBet': 'Effacer mise',
  'ui.rebet': 'Remiser',
  'ui.score': 'Noter',
  'ui.watch': 'Observez…',
  'ui.repeat': 'À vous — répétez !',

  // Common In-Game Settings & Modes
  'ui.difficulty': 'Difficulté',
  'ui.easy': 'Facile',
  'ui.medium': 'Moyen',
  'ui.hard': 'Difficile',
  'ui.mode': 'Mode',
  'ui.vsAi': 'contre IA',
  'ui.twoPlayers': '2 joueurs',
  'ui.passAndPlay': 'Chacun son tour',
  'ui.gridSize': 'Taille de grille',
  'ui.boardSize': 'Taille du plateau',
  'ui.targetTile': 'Tuile cible',
  'ui.speed': 'Vitesse',
  'ui.slow': 'Lent',
  'ui.normal': 'Normal',
  'ui.fast': 'Rapide',
  'ui.drawMode': 'Mode de pioche',
  'ui.draw1': 'Pioche 1',
  'ui.draw3': 'Pioche 3',
  'ui.suits': 'Couleurs',
  'ui.suit1': '1 couleur',
  'ui.suit2': '2 couleurs',
  'ui.suit4': '4 couleurs',
  'ui.showHints': 'Afficher les indices',
  'ui.showLegalMoves': 'Afficher les coups légaux',
  'ui.showConflicts': 'Surligner les conflits',
  'ui.highlightMatching': 'Surligner les chiffres identiques',
  'ui.autoClearNotes': 'Effacer auto les notes',
  'ui.autoCross': 'Barrer auto les lignes finies',
  'ui.showMistakes': 'Surligner les erreurs',
  'ui.chordClick': 'Révélation rapide sur chiffres',
  'ui.ghostPiece': 'Aperçu fantôme',
  'ui.wrapWalls': 'Traverser les bords',
  'ui.hardMode': 'Mode difficile',
  'ui.playAs': 'Jouer en tant que',
  'ui.firstPlayer': 'Premier joueur',
  'ui.dealerHitsSoft17': 'Croupier tire à 17 souple',
  'ui.allowDuplicates': 'Autoriser les doublons',
  'ui.discs': 'Disques',
  'ui.layout': 'Disposition',
  'ui.startingLevel': 'Niveau de départ',
  'ui.komi': 'Komi',
  'ui.sound': 'Son',

  // Sides / Colors / Roles
  'ui.white': 'Blanc',
  'ui.black': 'Noir',
  'ui.red': 'Rouge',
  'ui.blue': 'Bleu',
  'ui.yellow': 'Jaune',
  'ui.green': 'Vert',
  'ui.orange': 'Orange',
  'ui.dark': 'Foncé',
  'ui.light': 'Clair',
  'ui.you': 'Vous',
  'ui.ai': 'IA',
  'ui.player1': 'Joueur 1',
  'ui.player2': 'Joueur 2',
  'ui.dealer': 'Croupier',
  'ui.sente': 'Sente',
  'ui.gote': 'Gote',
  'ui.defenders': 'Défenseurs',
  'ui.attackers': 'Attaquants',

  // Status & Win/Loss Banners
  'ui.youWin': 'Victoire !',
  'ui.youLost': 'Défaite',
  'ui.victory': 'Victoire !',
  'ui.defeat': 'Défaite',
  'ui.gameOver': 'Partie terminée',
  'ui.draw': 'Match nul !',
  'ui.stalemate': 'Pat !',
  'ui.push': 'Égalité',
  'ui.blackjack': 'Blackjack !',
  'ui.bust': 'Sauté !',
  'ui.inCheck': 'Échec !',
  'ui.checkmate': 'Échec et mat !',
  'ui.yourTurn': 'À votre tour',
  'ui.aiThinking': 'L’IA réfléchit…',
  'ui.aiWins': 'L’IA gagne !',
  'ui.winnerWins': '{winner} gagne !',
  'ui.turnOf': 'Tour de {player}',
  'ui.puzzleSolved': 'Casse-tête résolu !',
  'ui.levelComplete': 'Niveau terminé !',
  'ui.newBest': 'Nouveau record !',
  'ui.paused': 'En pause',
  'ui.tapToStart': 'Touchez ou Espace pour démarrer',
  'ui.readyToPlay': 'Prêt à jouer',
  'ui.noMovesLeft': 'Plus aucun coup',
  'ui.solvedIn': 'Résolu en {time}',
  'ui.finalScore': 'Score : {score}',
  'ui.movesCount': '{moves} coups',
  'ui.choosePromotion': 'Choisir une promotion',
  'ui.promoteQuestion': 'Promouvoir la pièce ?',
  'ui.yes': 'Oui',
  'ui.no': 'Non',
  'ui.placeShips': 'Placez vos navires',
  'ui.battlePhase': 'Tirez sur les eaux ennemies',
  'ui.hitResult': 'Touché !',
  'ui.missResult': 'À l’eau',
  'ui.sunkShip': 'Coulé !',
  'ui.enterLetters': 'Entrez 5 lettres',
  'ui.wordWas': 'Le mot était {word}',
};
