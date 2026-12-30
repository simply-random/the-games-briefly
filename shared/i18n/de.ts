import type { Messages } from './en';

export const messages: Messages = {
  // Brand & Hub
  'app.title': 'The Games, Briefly',
  'hub.subtitle': 'Nur eine schnelle Runde · {count} Offline-Spiele · Gemeinsame Statistiken & Einstellungen',
  'hub.statsSummary': ' · {wins} Siege / {played} gespielt',
  'hub.footer': '© 2026 simply-random. Alle Rechte vorbehalten.',
  'hub.group.puzzle': 'Rätsel — Zahlen & Raster',
  'hub.group.card': 'Karten & Solitär — Klassische Decks',
  'hub.group.arcade': 'Arcade — Reflexe & Flow',
  'hub.group.tabletop': 'Brettspiele — Strategie gegen KI oder zu zweit',
  'hub.group.logic': 'Kurze Logik — Wörter & Gedächtnis',
  'hub.stat.bestTime': 'Bestzeit {time} · {wins} Siege',
  'hub.stat.wins': '{wins} Siege',
  'hub.stat.winsStreak': '{wins} Siege · Serie {streak}',
  'hub.stat.bestScore': 'Rekord {score}',
  'hub.stat.played': '{played} gespielt',
  'hub.searchPlaceholder': 'Spiele suchen…',
  'hub.searchClear': 'Suche löschen',
  'hub.filter.all': 'Alle',
  'hub.filter.favorites': 'Favoriten',
  'hub.filter.puzzle': 'Rätsel',
  'hub.filter.card': 'Karten',
  'hub.filter.arcade': 'Arcade',
  'hub.filter.tabletop': 'Brettspiele',
  'hub.filter.logic': 'Logik',
  'hub.view.compact': 'Kompaktansicht',
  'hub.view.detailed': 'Detailansicht',
  'hub.random': 'Zufall',
  'hub.randomTitle': 'Zufälliges Spiel starten',
  'hub.recent': 'Zuletzt gespielt',
  'hub.favoriteAdd': 'Zu Favoriten hinzufügen',
  'hub.favoriteRemove': 'Aus Favoriten entfernen',
  'hub.empty': 'Keine Spiele passen zum Filter.',
  'hub.emptyFavorites': 'Noch keine Favoriten — tippe ★ bei einem Spiel an, um es anzuheften.',
  'hub.resetFilters': 'Alle Spiele anzeigen',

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
  'pill.Bankroll': 'Guthaben',
  'pill.Bet': 'Einsatz',
  'pill.Runs': 'Sequenzen',
  'pill.Par': 'Par',
  'pill.Pegs': 'Stifte',
  'pill.Optimal': 'Optimal',
  'pill.Wave': 'Welle',
  'pill.Walls': 'Wände',
  'pill.Ships': 'Schiffe',
  'pill.Rolls': 'Würfe',
  'pill.Flooded': 'Geflutet',
  'pill.Powered': 'Versorgt',
  'pill.Hand': 'Hand',
  'pill.Dealer': 'Dealer',
  'pill.Sente': 'Sente',
  'pill.Gote': 'Gote',
  'pill.Foundations': 'Ablagen',
  'pill.Free': 'Frei',
  'pill.Stock': 'Vorrat',

  // 44 Games: Name, Badge, Tagline & Instructions (help)
  'game.2048.name': '2048',
  'game.2048.badge': 'Schiebepuzzle',
  'game.2048.tagline': 'Verschiebe und kombiniere gleiche Kacheln auf einem 4×4- oder 5×5-Feld bis 2048 – oder weit darüber hinaus.',
  'game.2048.help':
    'Nutze die Pfeiltasten, WASD oder Wischgesten, um alle Kacheln über das Brett zu schieben.\nTreffen zwei Kacheln mit derselben Zahl aufeinander, verschmelzen sie zu ihrer Summe.\nErreiche die Zielkachel (Standard: 2048) für den Sieg oder spiele im Endlosmodus weiter.\nMit Rückgängig gehst du einen Zug zurück; Rastergröße und Ziel lassen sich in den Einstellungen ändern.',

  'game.minesweeper.name': 'Minesweeper',
  'game.minesweeper.badge': 'Klassisches Raster',
  'game.minesweeper.tagline': 'Decke sichere Felder auf, markiere versteckte Minen und räume das Feld so schnell wie möglich.',
  'game.minesweeper.help':
    'Klicke oder tippe auf ein Feld, um es aufzudecken – dein erster Zug ist immer sicher.\nZahlen zeigen an, wie viele Minen in den 8 angrenzenden Feldern liegen.\nSetze per Rechtsklick (oder im Flaggen-Modus) Flaggen auf vermutete Minen.\nKlicke auf eine aufgedeckte Zahl mit passender Flaggenzahl drumherum, um die übrigen Nachbarfelder sofort aufzudecken.',

  'game.sudoku.name': 'Sudoku',
  'game.sudoku.badge': 'Zahlenlogik',
  'game.sudoku.tagline': 'Frisch generierte 9×9-Logikrätsel mit Bleistiftnotizen, Konflikthervorhebung und Hinweisen.',
  'game.sudoku.help':
    'Fülle jede Zeile, Spalte und jeden 3×3-Block ohne Wiederholung mit den Ziffern 1 bis 9.\nWähle ein Feld und tippe eine Ziffer an oder drücke 1–9 auf der Tastatur (Rücktaste zum Löschen).\nSchalte den Notiz-Modus ein, um mögliche Kandidaten im Feld vorzumerken.\nNutze Hinweis, wenn du feststeckst, oder passe Schwierigkeit und Konflikthervorhebung in den Einstellungen an.',

  'game.nonogram.name': 'Nonogramm',
  'game.nonogram.badge': 'Picross-Raster',
  'game.nonogram.tagline': 'Nutze die Zahlenhinweise in Zeilen und Spalten, um das verborgene Pixelbild auszumalen.',
  'game.nonogram.help':
    'Jede Zahl gibt die Länge eines zusammenhängenden Blocks ausgemalter Felder in dieser Zeile oder Spalte an.\nZwischen zwei Blöcken liegt mindestens ein leeres Feld.\nTippe zum Ausmalen oder wechsle in den ×-Modus (bzw. Rechtsklick), um sicher leere Felder auszuschließen.\nMale alle erforderlichen Felder aus, um das verborgene Pixelbild aufzudecken.',

  'game.snake.name': 'Snake',
  'game.snake.badge': 'Retro-Arcade',
  'game.snake.tagline': 'Steuere die Neonschlange, sammle leuchtende Äpfel und wachse, ohne Wände oder dich selbst zu treffen.',
  'game.snake.help':
    'Steuere die Schlange mit den Pfeiltasten, WASD, Wischgesten oder dem Steuerkreuz auf dem Bildschirm.\nFriss leuchtende Äpfel, um Punkte zu sammeln und länger zu werden.\nVermeide Zusammenstöße mit deinem eigenen Schwanz – und mit den Wänden, sofern kein Randdurchgang aktiv ist.\nGeschwindigkeit, Rastergröße und Wandverhalten lassen sich in den Einstellungen anpassen.',

  'game.blocks.name': 'Blöcke',
  'game.blocks.badge': 'Fallende Steine',
  'game.blocks.tagline': 'Drehe, platziere und staple fallende Tetrominos, um Reihen abzubauen und Kombo-Boni zu sammeln.',
  'game.blocks.help':
    'Bewege Steine mit Links/Rechts oder A/D, drehe mit Hoch/W, beschleunige mit Runter/S und lasse mit der Leertaste sofort fallen.\nFülle komplette waagerechte Reihen, um sie abzubauen und Kombo-Boni zu erhalten.\nMehrere Reihen gleichzeitig bringen höhere Punkte und erhöhen das Spieltempo.\nGeistervorschau und Startlevel kannst du in den Einstellungen umschalten.',

  'game.breakout.name': 'Breakout',
  'game.breakout.badge': 'Brick Breaker',
  'game.breakout.tagline': 'Lenke den Ball mit dem Schläger ab, zertrümmere mehrreihige Steinmauern und steige im Level auf.',
  'game.breakout.help':
    'Bewege den Schläger mit der Maus, per Touch-Ziehen oder mit den Pfeiltasten Links/Rechts.\nLasse den Ball abprallen, um alle Steine zu zerstören; gepanzerte Steine brauchen mehrere Treffer.\nTrifft der Ball nahe am Rand des Schlägers auf, prallt er in einem steileren Winkel ab.\nRäume die gesamte Mauer ab, um ins nächste Level zu gelangen, bevor dir die Leben ausgehen.',

  'game.connect4.name': 'Vier gewinnt',
  'game.connect4.badge': 'Tischspiel-KI',
  'game.connect4.tagline': 'Wirf Spielsteine in 7 Spalten und verbinde vier in einer Reihe, bevor dein Gegner es schafft.',
  'game.connect4.help':
    'Werft abwechselnd farbige Spielsteine in eine der 7 Spalten (per Klick oder Tasten 1–7).\nDie Steine fallen jeweils auf das unterste freie Feld der Spalte.\nBilde als Erster eine waagerechte, senkrechte oder diagonale Reihe aus vier eigenen Steinen.\nIn den Einstellungen kannst du zwischen KI-Stufen und dem 2-Spieler-Modus wechseln.',

  'game.reversi.name': 'Reversi',
  'game.reversi.badge': 'Strategie-KI',
  'game.reversi.tagline': 'Schließe gegnerische Steine ein und drehe sie um, um das 8×8-Brett zu beherrschen.',
  'game.reversi.help':
    'Setze einen Stein so, dass er einen oder mehrere gegnerische Steine in gerader Linie (waagerecht, senkrecht oder diagonal) einschließt.\nAlle eingeschlossenen gegnerischen Steine wechseln zu deiner Farbe.\nHast du keinen legalen Zug, wird automatisch gepasst.\nWer am Ende die meisten Steine auf dem Brett hat, gewinnt.',

  'game.checkers.name': 'Dame',
  'game.checkers.badge': 'Brettspiel-Klassiker',
  'game.checkers.tagline': 'Springe, verkette Mehrfachschläge und kröne Damen auf dem klassischen 8×8-Brett.',
  'game.checkers.help':
    'Ziehe deine Steine diagonal vorwärts auf dunkle Felder.\nÜberspringe einen angrenzenden gegnerischen Stein auf ein freies Feld, um ihn zu schlagen; Schläge und Mehrfachsprünge sind Pflicht.\nErreichst du die gegnerische Grundreihe, wird der Stein zur Dame gekrönt und darf vorwärts wie rückwärts ziehen und springen.\nSchlage alle gegnerischen Steine oder blockiere jeden Zug, um zu gewinnen.',

  'game.mancala.name': 'Mancala',
  'game.mancala.badge': 'Mulden & Steine',
  'game.mancala.tagline': 'Verteile Steine in den Kalah-Mulden, um Extrazüge zu erhalten und gegnerische Steine zu fangen.',
  'game.mancala.help':
    'Wähle eine deiner 6 Mulden, um ihre Steine gegen den Uhrzeigersinn einzeln zu verteilen (die gegnerische Gewinnmulde wird übersprungen).\nLandet dein letzter Stein in deiner eigenen Gewinnmulde, bekommst du einen Extrazug.\nLandet dein letzter Stein in einer leeren eigenen Mulde, fängst du ihn zusammen mit allen Steinen der gegenüberliegenden Mulde.\nSobald eine Seite leer ist, gehen die übrigen Steine an ihren Besitzer; die meisten Steine in der Gewinnmulde siegen.',

  'game.dotsboxes.name': 'Käsekästchen',
  'game.dotsboxes.badge': 'Gebietsraster',
  'game.dotsboxes.tagline': 'Ziehe Linien, schließe Kästchen für Bonuszüge und überliste deinen Rivalen in Ketten-Endspielen.',
  'game.dotsboxes.help':
    'Tippe auf ein freies Liniensegment zwischen zwei benachbarten Punkten, um es zu beanspruchen.\nSchließt du die vierte Seite eines 1×1-Kästchens, gehört es dir und du bist sofort noch einmal am Zug.\nAchte auf lange Ketten – manchmal lohnt es sich, zwei Kästchen zu opfern, um eine größere Kette zu erobern.\nWer am Ende die meisten Kästchen besitzt, gewinnt.',

  'game.gomoku.name': 'Gomoku',
  'game.gomoku.badge': 'Fünf in einer Reihe',
  'game.gomoku.tagline': 'Setze Steine auf das Holzgitter und bilde als Erster eine Reihe aus fünf Steinen.',
  'game.gomoku.help':
    'Schwarz beginnt; setzt abwechselnd Steine auf freie Schnittpunkte des Gitters.\nBaue offene Dreier- und Viererreihen auf und blockiere gleichzeitig die Drohungen deines Gegners.\nWer zuerst eine ununterbrochene Reihe aus fünf oder mehr Steinen waagerecht, senkrecht oder diagonal bildet, gewinnt.\nWähle in den Einstellungen zwischen 13×13, 15×15 oder dem 2-Spieler-Modus.',

  'game.uttt.name': 'Ultimate Tic-Tac-Toe',
  'game.uttt.badge': 'Meta-Strategie',
  'game.uttt.tagline': 'Gewinne lokale 3×3-Felder für das Meta-Brett – jeder Zug bestimmt das nächste Feld deines Gegners.',
  'game.uttt.help':
    'Das Spielfeld ist ein 3×3-Meta-Raster aus neun lokalen 3×3-Tic-Tac-Toe-Brettern.\nDas Feld, in dem du spielst, schickt deinen Gegner auf das entsprechende lokale Brett.\nIst dieses Zielbrett bereits gewonnen oder voll, darf dein Gegner auf einem beliebigen offenen Brett spielen.\nGewinne drei lokale Bretter in einer Reihe auf dem Meta-Raster, um die Partie zu gewinnen.',

  'game.chess.name': 'Schach',
  'game.chess.badge': 'Vollregeln-KI',
  'game.chess.tagline': 'Das zeitlose 8×8-Strategieduell mit allen Regeln: Rochade, En passant und Bauernumwandlung.',
  'game.chess.help':
    'Klicke eine Figur an, um ihre legalen Züge zu sehen, und klicke dann auf ein markiertes Zielfeld.\nEs gelten die vollständigen Schachregeln: Rochade, En passant, Bauernumwandlung, Schach, Schachmatt, Patt sowie 50-Züge- und Material-Remis.\nSchütze deinen König und setze den gegnerischen König schachmatt.\nWähle deine Farbe, KI-Stärke oder den 2-Spieler-Modus in den Einstellungen.',

  'game.hex.name': 'Hex',
  'game.hex.badge': 'Verbindungsspiel',
  'game.hex.tagline': 'Verbinde deine gegenüberliegenden farbigen Ränder über das Hexfeld – Unentschieden sind unmöglich.',
  'game.hex.help':
    'Setzt abwechselnd farbige Steine auf freie Sechsecke.\nVerbinde deine beiden gegenüberliegenden farbigen Ränder mit einer ununterbrochenen Steinkette, um zu gewinnen.\nMit aktiver Kuchenregel darf der zweite Spieler im 2. Zug die Seiten tauschen, um den Anzugsvorteil auszugleichen.\nHex kann niemals unentschieden enden – eine Seite schafft garantiert die Verbindung.',

  'game.go.name': 'Go',
  'game.go.badge': '9×9 – 19×19',
  'game.go.tagline': 'Umschließe Gebiet und fange Steine auf einem 9×9-, 13×13- oder vollen 19×19-Desktop-Brett.',
  'game.go.help':
    'Schwarz beginnt; setze Steine auf Schnittpunkte, um leeres Gebiet zu umzingeln und gegnerische Gruppen zu fangen.\nEine Steingruppe ohne freie angrenzende Schnittpunkte (Freiheiten) wird gefangen und vom Brett genommen.\nSelbstmordzüge und unmittelbare Brettwiederholung (Ko) sind verboten.\nPasse, wenn keine sinnvollen Züge mehr bleiben; zwei aufeinanderfolgende Pässe beenden das Spiel und werten Gebiet + Steine (chinesische Regeln, Komi 6,5).',

  'game.morris.name': 'Mühle',
  'game.morris.badge': 'Antiker Klassiker',
  'game.morris.tagline': 'Bilde Dreierreihen, um gegnerische Steine in der Setz-, Zug- und Sprungphase zu schlagen.',
  'game.morris.help':
    'Phase 1 (Setzen): Setzt abwechselnd eure 9 Steine auf freie Schnittpunkte.\nPhase 2 (Ziehen): Verschiebe Steine entlang der Linien auf benachbarte freie Punkte. Mit nur noch 3 Steinen darfst du (sofern aktiviert) auf jeden freien Punkt springen.\nBildest du eine Mühle (3 in einer Reihe), entfernst du einen gegnerischen Stein außerhalb einer Mühle (außer alle stehen in Mühlen).\nReduziere deinen Gegner auf 2 Steine oder blockiere alle seine Züge, um zu gewinnen.',

  'game.backgammon.name': 'Backgammon',
  'game.backgammon.badge': 'Würfel & Rennen',
  'game.backgammon.tagline': 'Würfle, schlage einzelne Steine, baue Blockaden und würfle alle 15 Steine zuerst heraus.',
  'game.backgammon.help':
    'Wirf zwei Würfel und ziehe deine Steine in Richtung Heimfeld; ein Pasch gibt vier Züge.\nLandest du auf einem einzelnen gegnerischen Stein (Blot), wandert er auf die Bar und muss zuerst wieder eingesetzt werden.\nAuf Zungen mit zwei oder mehr gegnerischen Steinen darfst du nicht landen.\nSobald alle 15 Steine im Heimfeld sind, würfelst du sie heraus – wer zuerst alle 15 abräumt, gewinnt.',

  'game.hnefatafl.name': 'Hnefatafl',
  'game.hnefatafl.badge': 'Wikingerschach',
  'game.hnefatafl.tagline': 'Asymmetrisches Wikingerschach – geleite den König in eine Ecke oder umzingle und fange ihn.',
  'game.hnefatafl.help':
    'Alle Figuren ziehen beliebig weit orthogonal über freie Felder (wie ein Turm im Schach); nur der König darf Thron und Eckfelder betreten.\nNormale Figuren werden geschlagen, indem man sie zwischen zwei eigenen Figuren (oder einer Figur und einer feindlichen Ecke / dem leeren Thron) einklemmt.\nDie Verteidiger gewinnen, wenn der König eines der vier Eckfelder erreicht.\nDie Angreifer gewinnen, wenn sie den König auf allen 4 Seiten (oder 3 Seiten plus Thron/Rand) umzingeln.',

  'game.wordplay.name': 'Wortspiel',
  'game.wordplay.badge': 'Täglich & Frei',
  'game.wordplay.tagline': 'Errate das geheime 5-Buchstaben-Wort in 6 Versuchen mit farbigem Buchstaben-Feedback.',
  'game.wordplay.help':
    'Gib ein gültiges 5-Buchstaben-Wort ein und drücke Enter – du hast 6 Versuche.\nGrün bedeutet: richtiger Buchstabe an der richtigen Stelle; Gelb: im Wort, aber an anderer Stelle; Grau: nicht im Wort enthalten.\nSpiele das Tageswort oder wechsle in den Einstellungen zu unbegrenztem Freien Spiel.\nAktiviere den Schweren Modus, damit alle aufgedeckten Hinweise in den Folgeversuchen genutzt werden müssen.',

  'game.memory.name': 'Memory',
  'game.memory.badge': 'Gedächtnisspiel',
  'game.memory.tagline': 'Decke Karten auf, finde passende Paare mit Kombo-Multiplikatoren und möglichst wenigen Zügen.',
  'game.memory.help':
    'Tippe zwei verdeckte Karten an, um sie umzudrehen.\nPassende Paare bleiben offen liegen und erhöhen deinen Kombo-Multiplikator.\nUnterschiedliche Karten drehen sich nach einem kurzen Blick wieder um.\nFinde alle Paare in möglichst wenigen Zügen und in Bestzeit.',

  // 22 New Games
  'game.klondike.name': 'Klondike Solitär',
  'game.klondike.badge': 'Klassisches Deck',
  'game.klondike.tagline': 'Baue vier farbreine Ablagen von Ass bis König mit 1er- oder 3er-Ziehregel auf.',
  'game.klondike.help':
    'Staple Karten in den 7 Auslagespalten absteigend mit wechselnden Farben (Rot auf Schwarz).\nLege Asse oben auf die 4 Ablagen und baue jede Farbe von Ass bis König auf.\nTippe auf den Vorratsstapel, um 1 oder 3 Karten zu ziehen (in den Einstellungen wählbar), und lege Könige auf leere Spalten.\nTippe eine Karte zum Auswählen & Verschieben an oder nutze Auto-Fertigstellen, sobald alle verdeckten Karten aufgedeckt sind.',

  'game.freecell.name': 'FreeCell',
  'game.freecell.badge': 'Offenes Solitär',
  'game.freecell.tagline': 'Alle 52 Karten liegen offen – nutze vier Freizellen strategisch, um jede Farbe zu sortieren.',
  'game.freecell.help':
    'Alle 52 Karten liegen offen in 8 Spalten aus; baue die 4 Ablagen farbrein von Ass bis König auf.\nStaple Karten in der Auslage absteigend mit wechselnden Farben.\nNutze die 4 Freizellen als Zwischenablage für einzelne Karten; freie Zellen und Spalten erlauben das Verschieben längerer sortierter Stapel.\nMit guter Planung ist fast jede Austeilung lösbar.',

  'game.spider.name': 'Spider Solitär',
  'game.spider.badge': '1–4 Farben',
  'game.spider.tagline': 'Bilde acht vollständige farbreine Sequenzen von König bis Ass über zehn Spalten.',
  'game.spider.help':
    'Baue absteigende Reihen in den 10 Spalten auf; jede Karte darf auf dem nächsthöheren Wert liegen, aber nur farbreine Sequenzen lassen sich gemeinsam verschieben.\nEine komplette Reihe von König bis Ass derselben Farbe wird automatisch abgeräumt.\nTippe auf den Vorrat, um auf jede Spalte eine neue Karte auszuteilen (leere Spalten zuerst füllen).\nWähle in den Einstellungen zwischen 1, 2 oder 4 Farben.',

  'game.blackjack.name': 'Blackjack',
  'game.blackjack.badge': 'Casino 21',
  'game.blackjack.tagline': 'Schlage den Dealer bis 21 mit Ziehen, Halten, Verdoppeln, Teilen und Guthaben-Tracking.',
  'game.blackjack.help':
    'Setze deinen Einsatz und drücke Geben, um zwei Karten gegen die offene Karte des Dealers zu erhalten.\nZahlenkarten zählen ihren Nennwert, Bildkarten zählen 10 und Asse 1 oder 11.\nZiehen nimmt eine weitere Karte, Halten beendet deinen Zug, Verdoppeln verdoppelt den Einsatz für eine letzte Karte, und Teilen trennt gleiche Paare.\nSchlage den Dealer, ohne 21 zu überschreiten; ein natürlicher Blackjack zahlt 3:2.',

  'game.mahjong.name': 'Mahjong Solitär',
  'game.mahjong.badge': 'Stein-Paare',
  'game.mahjong.tagline': 'Räume geschichtete Steinpyramiden ab, indem du freie passende Spielsteine paarst.',
  'game.mahjong.help':
    'Wähle zwei identische freie Steine aus, um sie vom Brett zu entfernen.\nEin Stein ist frei, wenn kein Stein auf ihm liegt und mindestens seine linke oder rechte Seite offen ist.\nJahreszeiten passen zu jeder Jahreszeit und Blumen zu jeder Blume.\nNutze Hinweis oder Mischen, wenn du feststeckst, und wechsle in den Einstellungen zwischen Schildkröte, Pyramide und Arena.',

  'game.mastermind.name': 'Mastermind',
  'game.mastermind.badge': 'Codeknacker',
  'game.mastermind.tagline': 'Knacke den verborgenen Farbcode mithilfe exakter und versetzter Hinweisstifte.',
  'game.mastermind.help':
    'Wähle Farben aus der Palette (oder drücke die Tasten 1–8), um eine Reihe zu füllen, und bestätige mit Prüfen.\nJeder schwarze Stift steht für eine richtige Farbe an der richtigen Position; jeder weiße Stift für eine richtige Farbe an falscher Position.\nErschließe den geheimen Code, bevor dir die Versuche ausgehen.\nCodelänge, Farbanzahl und Duplikatregeln lassen sich in den Einstellungen anpassen.',

  'game.fifteen.name': '15-Puzzle',
  'game.fifteen.badge': 'Schiebekacheln',
  'game.fifteen.tagline': 'Schiebe nummerierte Kacheln auf garantiert lösbaren 3×3-, 4×4- oder 5×5-Brettern in die richtige Reihenfolge.',
  'game.fifteen.help':
    'Klicke auf eine Kachel in derselben Zeile oder Spalte wie das leere Feld, um sie zu verschieben (oder nutze Pfeiltasten / WASD).\nOrdne alle Kacheln aufsteigend von oben links an, sodass das leere Feld unten rechts liegt.\nJede Mischung ist mathematisch garantiert lösbar.\nProbiere 3×3-, 4×4- oder 5×5-Felder in den Einstellungen aus und schlage deine Bestzeit.',

  'game.lightsout.name': 'Lights Out',
  'game.lightsout.badge': 'Schalt-Raster',
  'game.lightsout.tagline': 'Schalte alle leuchtenden Felder aus – jeder Tipp kippt auch die direkten Nachbarn um.',
  'game.lightsout.help':
    'Tippe ein Feld an, um sein Licht sowie das seiner vier orthogonalen Nachbarn (oben, unten, links, rechts) umzuschalten.\nSchalte jedes einzelne Licht aus, um das Rätsel zu lösen.\nJedes generierte Brett ist garantiert lösbar – versuche, die Par-Zugzahl zu erreichen oder zu unterbieten.\nNutze Hinweis für einen Tipp oder wechsle in den Einstellungen zwischen 4×4-, 5×5- und 6×6-Rastern.',

  'game.kenken.name': 'KenKen',
  'game.kenken.badge': 'Calcudoku',
  'game.kenken.tagline': 'Fülle das Raster mit eindeutigen Zeilen- und Spaltenziffern, die jeden Rechenkäfig erfüllen.',
  'game.kenken.help':
    'Fülle jede Zeile und Spalte ohne Wiederholung mit den Ziffern 1 bis N.\nJeder dick umrandete Käfig zeigt eine Zielzahl und einen Operator (+, −, ×, ÷), die seine Ziffern ergeben müssen.\nInnerhalb eines Käfigs dürfen sich Ziffern wiederholen, solange sie nicht in derselben Zeile oder Spalte doppelt vorkommen.\nNutze Notizen für Kandidaten, Hinweis bei Bedarf und wähle 4×4, 5×5 oder 6×6 in den Einstellungen.',

  'game.floodit.name': 'Flood-It',
  'game.floodit.badge': 'Farbflut',
  'game.floodit.tagline': 'Vereine das gesamte Raster von oben links innerhalb des Zuglimits zu einer einzigen Farbe.',
  'game.floodit.help':
    'Dein gefluteter Bereich beginnt in der oberen linken Ecke.\nWähle ein Farbfeld (oder tippe eine Kachel dieser Farbe an), um deinen Bereich umzufärben und angrenzende gleiche Kacheln aufzunehmen.\nFärbe das gesamte Brett in einer Farbe ein, bevor deine Züge aufgebraucht sind.\nWähle 10×10-, 14×14- oder 18×18-Felder in den Einstellungen.',

  'game.pegsolitaire.name': 'Solitär (Steckspiel)',
  'game.pegsolitaire.badge': 'Sprungpuzzle',
  'game.pegsolitaire.tagline': 'Überspringe benachbarte Stifte orthogonal, bis nur noch ein einziger Stift übrig bleibt.',
  'game.pegsolitaire.help':
    'Wähle einen Stift und springe orthogonal über einen benachbarten Stift in ein leeres Loch zwei Felder weiter.\nDer übersprungene Stift wird vom Brett entfernt.\nSpringe weiter, bis nur noch ein Stift übrig ist – landet er genau im Mittelloch, ist es ein perfekter Sieg!\nWechsle in den Einstellungen zwischen dem englischen (33 Löcher) und dem europäischen Brett (37 Löcher).',

  'game.pipes.name': 'Pipes',
  'game.pipes.badge': 'Netwalk-Raster',
  'game.pipes.tagline': 'Drehe Rohrstücke, um jeden Knoten von der zentralen Quelle ohne Lecks mit Strom zu versorgen.',
  'game.pipes.help':
    'Klicke oder tippe ein Feld an, um es um 90° im Uhrzeigersinn zu drehen; Rechtsklick sperrt ein Feld.\nVerbundene Rohre leuchten direkt von der zentralen Stromquelle aus auf.\nDrehe die Felder so lange, bis jedes einzelne Rohr ohne offene Enden versorgt ist.\nWähle 5×5-, 7×7- oder 9×9-Raster in den Einstellungen.',

  'game.hanoi.name': 'Türme von Hanoi',
  'game.hanoi.badge': 'Logik-Klassiker',
  'game.hanoi.tagline': 'Transportiere den gesamten Scheibenstapel in möglichst wenigen Zügen auf den rechten Stab.',
  'game.hanoi.help':
    'Tippe zuerst den Quellstab und dann den Zielstab an (oder drücke die Tasten 1, 2, 3), um die oberste Scheibe zu bewegen.\nDu darfst immer nur eine Scheibe gleichzeitig bewegen und niemals eine größere auf eine kleinere legen.\nBringe den gesamten Turm auf den ganz rechten Stab, um zu gewinnen.\nStrebe die optimale Zugzahl (2ⁿ − 1) an und passe die Scheibenanzahl (3–8) in den Einstellungen an.',

  'game.pong.name': 'Pong',
  'game.pong.badge': 'Arcade-Duell',
  'game.pong.tagline': 'Lenke den Ball an deinem Gegner vorbei – im Einzelspiel gegen KI oder lokal zu zweit.',
  'game.pong.help':
    'Bewege deinen Schläger mit W/S, den Pfeiltasten Hoch/Runter oder ziehe direkt auf dem Spielfeld.\nTriff den Ball nahe am Rand deines Schlägers für scharfe Winkel.\nDu punktest, sobald dein Gegner den Ball verfehlt.\nWechsle in den Einstellungen zwischen 1P vs. KI und 2P Lokal oder passe Tempo und Siegpunkte an.',

  'game.invaders.name': 'Space Invaders',
  'game.invaders.badge': 'Retro-Shooter',
  'game.invaders.tagline': 'Verteidige die Erde gegen anrückende Alien-Wellen, nutze Bunker als Deckung und schieße UFOs ab.',
  'game.invaders.help':
    'Bewege deine Laserkanone mit Links/Rechts (oder A/D) und feuere mit der Leertaste oder über die Touch-Steuerung.\nZerstöre alle Alien-Reihen, bevor sie deine Bunker erreichen; je weniger übrig sind, desto schneller marschieren sie.\nNutze die 4 zerstörbaren Schutzschilde als Deckung und triff Bonus-UFOs für Extrapunkte.\nRäume eine Welle ab, um weiterzukommen und einen neuen Highscore zu jagen.',

  'game.asteroids.name': 'Asteroids',
  'game.asteroids.badge': 'Vektor-Weltraum',
  'game.asteroids.tagline': 'Drehe dich, gib Schub und zerschieße zerfallende Asteroiden im endlosen Vektorraum.',
  'game.asteroids.help':
    'Drehe dein Schiff mit Links/Rechts (A/D), gib Schub mit Hoch (W), feuere mit der Leertaste und springe mit H in den Hyperraum.\nGroße Asteroiden zerfallen in mittlere und kleine Brocken, bevor sie verschwinden.\nSchiff und Schüsse tauchen nahtlos am gegenüberliegenden Bildschirmrand wieder auf.\nZerstöre alle Asteroiden für die nächste Welle, ohne alle 3 Leben zu verlieren.',

  'game.simon.name': 'Simon Says',
  'game.simon.badge': 'Ton-Gedächtnis',
  'game.simon.tagline': 'Beobachte und höre die wachsende Licht- und Tonfolge und wiederhole sie fehlerfrei.',
  'game.simon.help':
    'Drücke Start und achte darauf, in welcher Reihenfolge die farbigen Felder mit Tönen aufleuchten.\nWiederhole genau diese Folge durch Antippen der Felder oder mit den Tasten 1–4 (bzw. Q/W/A/S).\nJede Runde fügt der Folge einen weiteren Schritt hinzu.\nIn den Einstellungen kannst du schnelles Tempo oder den Strengen Modus (Neustart bei jedem Fehler) aktivieren.',

  'game.yahtzee.name': 'Kniffel',
  'game.yahtzee.badge': 'Würfelblock',
  'game.yahtzee.tagline': 'Wirf fünf Würfel, behalte passende und fülle alle 13 Kategorien für eine Bestpunktzahl.',
  'game.yahtzee.help':
    'Würfle bis zu 3-mal pro Zug; tippe zwischen den Würfen auf Würfel, um sie zu halten oder wieder freizugeben.\nWähle eine freie Kategorie auf dem Spielblock, um deine Punkte einzutragen (die Live-Vorschau zeigt jede Option).\nAb 63 Punkten im oberen Bereich gibt es 35 Bonuspunkte; weitere Kniffel bringen +100 Bonuspunkte.\nSpiele allein auf Highscore oder zu zweit am selben Gerät in den Einstellungen.',

  'game.battleship.name': 'Schiffe versenken',
  'game.battleship.badge': 'Seetaktik',
  'game.battleship.tagline': 'Platziere deine 5-Schiffe-Flotte auf einem 10×10-Feld und versenke die feindliche Armada zuerst.',
  'game.battleship.help':
    'Platziere deine 5 Schiffe manuell auf deinem Feld (klicken zum Setzen, H/V drehen) oder klicke auf Auto-Platzieren.\nStarte das Gefecht und klicke auf Felder in den feindlichen Gewässern, um Salven abzufeuern.\nRot markiert einen Treffer, Weiß einen Fehlschuss; versenke alle 5 feindlichen Schiffe vor dem Gegner.\nPasse die KI-Schwierigkeit (Leicht, Mittel, Schwer) in den Einstellungen an.',

  'game.quoridor.name': 'Quoridor',
  'game.quoridor.badge': 'Labyrinth-Rennen',
  'game.quoridor.tagline': 'Renne mit deiner Figur zum gegenüberliegenden Rand und baue Wände, um deinen Gegner umzuleiten.',
  'game.quoridor.help':
    'In deinem Zug bewegst du entweder deine Figur 1 Feld orthogonal (und überspringst dabei eine angrenzende Gegnerfigur) ODER setzt eine Wand.\nDu hast 10 Wände; wechsle zwischen Bewegen, Waagerechter Wand und Senkrechter Wand.\nWände dürfen niemals den Weg eines Spielers zur Zielreihe vollständig blockieren.\nWer zuerst ein beliebiges Feld am gegenüberliegenden Rand erreicht, gewinnt.',

  'game.xiangqi.name': 'Xiangqi',
  'game.xiangqi.badge': 'Chinesisches Schach',
  'game.xiangqi.tagline': 'Klassisches 9×10-Chinesisches Schach mit Fluss, Palästen, Kanonen und Fliegendem General.',
  'game.xiangqi.help':
    'Rot beginnt; Figuren stehen auf den Gitterschnittpunkten. General und Berater bleiben im 3×3-Palast, und die Generäle dürfen sich nie ungedeckt gegenüberstehen.\nElefanten ziehen 2 Punkte diagonal (blockiert bei besetztem Mittelpunkt) und überqueren den Fluss nicht; Pferde ziehen in L-Form, sofern nicht blockiert.\nKanonen ziehen wie Wagen, müssen zum Schlagen aber genau eine Figur überspringen; Soldaten dürfen nach dem Fluss auch seitwärts ziehen.\nSetze den gegnerischen General schachmatt oder patt, um zu gewinnen. Englische Beschriftungen gibt es in den Einstellungen.',

  'game.shogi.name': 'Shogi',
  'game.shogi.badge': 'Japanisches Schach',
  'game.shogi.tagline': 'Vollständiges 9×9-Japanisches Schach mit Figurenbeförderung und Wiedereinsetzen geschlagener Figuren.',
  'game.shogi.help':
    'Sente (unten) beginnt; die spitzen Figuren zeigen in ihre Zugrichtung.\nZiehst du in die letzten 3 Reihen des Gegners hinein, darin entlang oder heraus, lassen sich die meisten Figuren für stärkere Züge befördern.\nGeschlagene gegnerische Figuren wandern auf deine Hand (Komadai) und können in deinem Zug fast überall wieder eingesetzt werden (keine zwei unbeförderten Bauern auf derselben Linie).\nSetze den gegnerischen König schachmatt, um zu gewinnen. Englische Beschriftungen gibt es in den Einstellungen.',

  // 44 Games: Hub Card Highlights (3 bullets separated by \n)
  'game.2048.highlights':
    '4×4- & 5×5-Gitter · Freie Zielkachel\nPfeiltasten, WASD & Wischgesten\n1-Zug-Rückgängig & Endlosmodus',
  'game.minesweeper.highlights':
    '9×9-, 12×12- & 16×16-Spielfelder\nErster Klick ist immer sicher\nTippen für Flaggen & Akkordklick',
  'game.sudoku.highlights':
    'Generator für Leicht, Mittel & Schwer\nAuto-Notizen löschen & Konfliktanzeige\nTastatur- & Touch-Ziffernblock',
  'game.nonogram.highlights':
    'Generierte 5×5-, 8×8- & 10×10-Gitter\nFertige Reihen automatisch abkreuzen\nFüllen-/Markieren-Modus + Fehlerprüfung',
  'game.snake.highlights':
    'Stufen Entspannt, Normal & Schnell\nWände oder Durchgang · 3 Feldgrößen\nWischen, Steuerkreuz & Tastatur',
  'game.blocks.highlights':
    'Optionale Geistvorschau & Warteschlange\nFrei wählbares Startlevel (1–8)\nHard Drop, Wall Kicks & Touch-Leiste',
  'game.breakout.highlights':
    'Balltempo, Schlägerbreite & Leben wählbar\nFlüssiges 60-fps-Canvas + Panzersteine\nZiehen, Maus- & Tastatursteuerung',
  'game.connect4.highlights':
    'Minimax-KI (Leicht, Mittel & Schwer)\n2-Spieler lokal + Zug zurücknehmen\nSpalten klicken/tippen oder 1–7 drücken',
  'game.reversi.highlights':
    'Positions-KI (Leicht / Mittel / Schwer)\n2-Spieler lokal + Zughinweise\nAutomatisches Passen & Eckenstrategie',
  'game.checkers.highlights':
    'Mehrfach-Schlagzwang & Damenumwandlung\nAlpha-Beta-KI (Leicht, Mittel & Schwer)\n2-Spieler lokal + Zug zurücknehmen',
  'game.mancala.highlights':
    '3, 4 oder 5 Steine pro Mulde\nFreizüge & Schlagen gegenüber\nMinimax-KI + 2-Spieler lokal',
  'game.dotsboxes.highlights':
    '4×4-, 5×5- & 6×6-Kästchengitter\nKettenstarke KI + 2-Spieler-Modus\nPräzise Touch-Trefferzonen & Bonuszüge',
  'game.gomoku.highlights':
    '13×13- & 15×15-Bretter mit Sternpunkten\nBedrohungs-KI + 2-Spieler-Modus\nMarkierte Gewinnreihe & Rückgängig',
  'game.uttt.highlights':
    'Aktives Zielbrett wird hervorgehoben\nAlpha-Beta-KI + 2-Spieler-Modus\nFlotte 2-Minuten-Taktikduelle',
  'game.chess.highlights':
    'Weiß oder Schwarz gegen KI oder 2P\nRochade, En passant & Umwandlungswahl\nSchachwarnung, geschlagene Figuren & Undo',
  'game.hex.highlights':
    '7×7-, 9×9- & 11×11-Rauten-Hexgitter\nOptionale Kuchenregel (Zug-2-Tausch)\nKürzester-Pfad-KI + Siegespfad-Anzeige',
  'game.go.highlights':
    '9×9, 13×13 & volles 19×19 am Desktop\nSchlagen, Ko-Regel & chinesische Wertung\nVorschau-Stein, Passen & Rückgängig',
  'game.morris.highlights':
    'Konzentrisches 24-Punkte-SVG-Brett\nSetz-, Schiebe- & optionale Sprungphase\nMühle-Schlagregeln + KI & 2-Spieler',
  'game.backgammon.highlights':
    'Volles 24-Punkte-Brett, Bar & Auswürfeln\nLive-Pip-Zähler & markierte Zielfelder\nMehrzug-Heuristik-KI + 2-Spieler',
  'game.hnefatafl.highlights':
    '7×7-Brandubh- & 9×9-Tablut-Bretter\nVerteidiger oder Angreifer gegen KI\nEinklammern & Flucht in die Ecken',
  'game.wordplay.highlights':
    'Tageswort + unbegrenztes Freies Spiel\nSchwerer Modus & Kontrastfarben\nZählt Siegesserien & gelöste Wörter',
  'game.memory.highlights':
    '4×4 Entspannt & 6×4 Herausforderung\nAnpassbare Karten-Einblendzeit\nSerien-Kombo-Punkte & Stoppuhr',
  'game.klondike.highlights':
    '1-Karten- & 3-Karten-Ziehmodus\nTippen zum Ziehen, Undo & Auto-Abschluss\nZugzähler & Bestzeit-Tracking',
  'game.freecell.highlights':
    'Supermove für Mehrkarten-Stapel\nSicheres Auto-Ablegen & Rückgängig\nAlle 52 Karten ab Zug 1 sichtbar',
  'game.spider.highlights':
    '1-Farben-, 2-Farben- & 4-Farben-Modus\nAuto-Abbau von K→A-Folgen einer Farbe\nVoller Undo-Verlauf & Punktezählung',
  'game.blackjack.highlights':
    '6-Deck-Schuh · Natural zahlt 3:2\nHit, Stand, Double Down & Split\nJetons setzen & Gratis-Nachladen',
  'game.mahjong.highlights':
    'Layouts Schildkröte, Pyramide & Arena\nGarantiert lösbare Partien + Hinweis\nAuto-Sackgassen-Erkennung & Mischen',
  'game.fifteen.highlights':
    'Lösbare 3×3-, 4×4- & 5×5-Mischungen\nMehrkachel-Verschiebung + Pfeiltasten\nZugzähler & Bestzeit-Timer',
  'game.lightsout.highlights':
    'Lösbare 4×4-, 5×5- & 6×6-Bretter\nExaktes Par-Ziel & Live-Hinweis\nBrett zurücksetzen oder neues Rätsel',
  'game.kenken.highlights':
    '4×4-, 5×5- & 6×6-Käfig-Generator\nBleistiftnotizen, Konflikt- & Käfigprüfung\nTastatureingabe, Hinweis & Timer',
  'game.floodit.highlights':
    '10×10-, 14×14- & 18×18-Farbgitter\nFarbfelder oder Kacheln tippen + Undo\nLive-Füllstand in % & Zuglimit',
  'game.pegsolitaire.highlights':
    'Englisches (33) & Europäisches (37) Brett\nMarkierte Sprungziele & Auto-Sprung\nVoller Undo-Verlauf & Sieg in der Mitte',
  'game.pipes.highlights':
    '5×5-, 7×7- & 9×9-Spannbaum-Gitter\nLeuchtender Live-Stromfluss per BFS\nRechtsklick zum Fixieren gelöster Teile',
  'game.mastermind.highlights':
    '4er- oder 5er-Codes · 6 oder 8 Farben\nDuplikate umschaltbar & Ziffern-Labels\nFarbpalette + Tastatur 1–8',
  'game.hanoi.highlights':
    '3 bis 8 Scheiben · Optimalziel 2ⁿ−1\nStäbe tippen oder Tasten 1, 2, 3\nVoller Undo-Verlauf & klare Farben',
  'game.pong.highlights':
    '1P gegen KI (3 Stufen) & 2P lokal\nAbprallwinkel-Spin & wählbares Tempo\nTastatur + Touch-/Maus-Ziehen',
  'game.invaders.highlights':
    'Animierte 5×11-Pixel-Alienwellen\n4 zerstörbare Schilde & Bonus-UFOs\nSteigendes Tempo + Touch-Steuerung',
  'game.asteroids.highlights':
    '360°-Schub, Trägheit & Randdurchgang\nGroße → Mittlere → Kleine Brocken\nHyperraum-Sprung + Mobil-Tasten',
  'game.simon.highlights':
    'Synthetisierte Web-Audio-Klangfelder\nNormal & Schnell + Strikter Modus\nFelder tippen oder 1–4 / Q-W-A-S',
  'game.yahtzee.highlights':
    'Voller 13-Kategorien-Block + Boni\nLive-Vorschau möglicher Punkte\nSolo-Highscore oder 2P lokal',
  'game.battleship.highlights':
    'Manuell drehen/setzen oder Auto-Setzen\nJagd-&-Ziel-Paritäts-KI (3 Stufen)\nDesktop nebeneinander & Mobil-Tabs',
  'game.quoridor.highlights':
    '9×9-Brett · 10 Wände pro Spieler\nBFS-Pfadschutzprüfung & Überspringen\nKürzester-Pfad-KI + 2P lokal & Undo',
  'game.xiangqi.highlights':
    'Volle Regeln: Fluss, Paläste & Kanonen\nTraditionelle Hanzi + Englisch umschaltbar\nAlpha-Beta-KI (3 Stufen) & 2P lokal',
  'game.shogi.highlights':
    'Beförderungen & Komadai-Wiedereinsatz\nNifu- & Mattregeln + Kanji/EN\nAlpha-Beta-KI (3 Stufen) & 2P lokal',

  // Extra HUD Pills
  'pill.Grid': 'Gitter',
  'pill.Hints': 'Hinweise',

  // Sound Volume
  'shell.soundOff': 'Aus',
  'shell.soundSoft': 'Leise',
  'shell.soundNormal': 'Normal',

  // Daily Challenges
  'daily.hubTitle': 'Heutige Aufgaben',
  'daily.streakBadge': '{count}-Tage-Serie',
  'daily.done': 'Abgeschlossen',
  'daily.play': 'Tagesaufgabe',
  'daily.activeBanner': 'Tagesaufgabe · {date}',
  'daily.completedBanner': 'Tagesaufgabe gelöst · {date}',

  // Stats & Backup
  'stats.button': 'Statistik',
  'stats.openTitle': 'Statistik & Backup',
  'stats.modalTitle': 'Statistik & Sicherung',
  'stats.played': 'Gespielt',
  'stats.wins': 'Siege',
  'stats.winRate': 'Siegquote',
  'stats.bestStreak': 'Beste Serie',
  'stats.dailyStreak': 'Tagesserie',
  'stats.gamesTried': 'Spiele getestet',
  'stats.perGame': 'Nach Spiel',
  'stats.empty': 'Spiele eine Runde, um deine Statistik zu erfassen.',
  'stats.backupTitle': 'Sichern & Wiederherstellen',
  'stats.backupDesc': 'Exportiere Statistiken, Tagesserien, Favoriten und Einstellungen als JSON-Datei oder stelle ein Backup wieder her.',
  'stats.export': 'JSON exportieren',
  'stats.import': 'JSON importieren',
  'stats.reset': 'Zurücksetzen',
  'stats.confirmReset': 'Reset bestätigen',
  'stats.exportDone': 'Backup-JSON heruntergeladen.',
  'stats.importDone': '{games} Spielstände und {days} Tagesaufgaben wiederhergestellt.',
  'stats.importError': 'Ungültige Backup-Datei. Bitte eine gültige JSON-Datei wählen.',
  'stats.resetDone': 'Alle Statistiken und Tagesserien gelöscht.',

  // Common In-Game Controls & Actions
  'ui.undo': 'Zurück',
  'ui.hint': 'Hinweis',
  'ui.notes': 'Notizen',
  'ui.notesOn': 'Notizen an',
  'ui.notesOff': 'Notizen aus',
  'ui.erase': 'Löschen',
  'ui.clear': 'Leeren',
  'ui.reset': 'Zurücksetzen',
  'ui.restart': 'Neu starten',
  'ui.newGame': 'Neues Spiel',
  'ui.newDeal': 'Neu geben',
  'ui.playAgain': 'Nochmal spielen',
  'ui.keepPlaying': 'Weiterspielen',
  'ui.continue': 'Weiter',
  'ui.start': 'Start',
  'ui.startGame': 'Spiel starten',
  'ui.pause': 'Pause',
  'ui.resume': 'Fortsetzen',
  'ui.pass': 'Passen',
  'ui.resign': 'Aufgeben',
  'ui.deal': 'Geben',
  'ui.hit': 'Karte',
  'ui.stand': 'Halten',
  'ui.double': 'Verdoppeln',
  'ui.split': 'Teilen',
  'ui.roll': 'Würfeln',
  'ui.rollDice': 'Würfeln',
  'ui.autoComplete': 'Auto-Abschluss',
  'ui.rotate': 'Drehen',
  'ui.shuffle': 'Mischen',
  'ui.check': 'Prüfen',
  'ui.submit': 'Eingeben',
  'ui.fire': 'Feuern',
  'ui.ready': 'Bereit',
  'ui.flag': 'Flagge',
  'ui.flagMode': 'Flaggenmodus',
  'ui.reveal': 'Aufdecken',
  'ui.fill': 'Füllen',
  'ui.mark': 'Markieren',
  'ui.move': 'Ziehen',
  'ui.wall': 'Wand',
  'ui.placeWall': 'Wand setzen',
  'ui.promote': 'Befördern',
  'ui.skip': 'Überspringen',
  'ui.next': 'Weiter',
  'ui.nextRound': 'Nächste Runde',
  'ui.back': 'Zurück',
  'ui.confirm': 'Bestätigen',
  'ui.cancel': 'Abbrechen',
  'ui.on': 'An',
  'ui.off': 'Aus',
  'ui.daily': 'Täglich',
  'ui.freePlay': 'Freies Spiel',
  'ui.random': 'Zufall',
  'ui.autoPlace': 'Auto-Setzen',
  'ui.drop': 'Fallen',
  'ui.hold': 'Halten',
  'ui.left': 'Links',
  'ui.right': 'Rechts',
  'ui.up': 'Hoch',
  'ui.down': 'Runter',
  'ui.bet': 'Einsatz',
  'ui.allIn': 'All-in',
  'ui.clearBet': 'Einsatz löschen',
  'ui.rebet': 'Erneut setzen',
  'ui.score': 'Werten',
  'ui.watch': 'Zuschauen…',
  'ui.repeat': 'Du bist dran — wiederholen!',

  // Common In-Game Settings & Modes
  'ui.difficulty': 'Schwierigkeit',
  'ui.easy': 'Leicht',
  'ui.medium': 'Mittel',
  'ui.hard': 'Schwer',
  'ui.mode': 'Modus',
  'ui.vsAi': 'gegen KI',
  'ui.twoPlayers': '2 Spieler',
  'ui.passAndPlay': 'Abwechselnd',
  'ui.gridSize': 'Gittergröße',
  'ui.boardSize': 'Brettgröße',
  'ui.targetTile': 'Zielkachel',
  'ui.speed': 'Tempo',
  'ui.slow': 'Langsam',
  'ui.normal': 'Normal',
  'ui.fast': 'Schnell',
  'ui.drawMode': 'Ziehmodus',
  'ui.draw1': '1 ziehen',
  'ui.draw3': '3 ziehen',
  'ui.suits': 'Farben',
  'ui.suit1': '1 Farbe',
  'ui.suit2': '2 Farben',
  'ui.suit4': '4 Farben',
  'ui.showHints': 'Hinweise zeigen',
  'ui.showLegalMoves': 'Gültige Züge zeigen',
  'ui.showConflicts': 'Konflikte markieren',
  'ui.highlightMatching': 'Gleiche Ziffern markieren',
  'ui.autoClearNotes': 'Notizen automatisch leeren',
  'ui.autoCross': 'Fertige Reihen abhaken',
  'ui.showMistakes': 'Fehler markieren',
  'ui.chordClick': 'Akkord-Aufdecken bei Zahlen',
  'ui.ghostPiece': 'Geistvorschau',
  'ui.wrapWalls': 'Randdurchgang',
  'ui.hardMode': 'Schwerer Modus',
  'ui.playAs': 'Spielen als',
  'ui.firstPlayer': 'Startspieler',
  'ui.dealerHitsSoft17': 'Dealer zieht bei Soft 17',
  'ui.allowDuplicates': 'Doppelte Farben erlauben',
  'ui.discs': 'Scheiben',
  'ui.layout': 'Layout',
  'ui.startingLevel': 'Startlevel',
  'ui.komi': 'Komi',
  'ui.sound': 'Ton',

  // Sides / Colors / Roles
  'ui.white': 'Weiß',
  'ui.black': 'Schwarz',
  'ui.red': 'Rot',
  'ui.blue': 'Blau',
  'ui.yellow': 'Gelb',
  'ui.green': 'Grün',
  'ui.orange': 'Orange',
  'ui.dark': 'Dunkel',
  'ui.light': 'Hell',
  'ui.you': 'Du',
  'ui.ai': 'KI',
  'ui.player1': 'Spieler 1',
  'ui.player2': 'Spieler 2',
  'ui.dealer': 'Dealer',
  'ui.sente': 'Sente',
  'ui.gote': 'Gote',
  'ui.defenders': 'Verteidiger',
  'ui.attackers': 'Angreifer',

  // Status & Win/Loss Banners
  'ui.youWin': 'Gewonnen!',
  'ui.youLost': 'Verloren',
  'ui.victory': 'Sieg!',
  'ui.defeat': 'Niederlage',
  'ui.gameOver': 'Game Over',
  'ui.draw': 'Unentschieden!',
  'ui.stalemate': 'Patt!',
  'ui.push': 'Push — Gleichstand',
  'ui.blackjack': 'Blackjack!',
  'ui.bust': 'Überkauft!',
  'ui.inCheck': 'Schach!',
  'ui.checkmate': 'Schachmatt!',
  'ui.yourTurn': 'Du bist am Zug',
  'ui.aiThinking': 'KI denkt nach…',
  'ui.aiWins': 'KI gewinnt!',
  'ui.winnerWins': '{winner} gewinnt!',
  'ui.turnOf': '{player} ist am Zug',
  'ui.puzzleSolved': 'Rätsel gelöst!',
  'ui.levelComplete': 'Level geschafft!',
  'ui.newBest': 'Neuer Rekord!',
  'ui.paused': 'Pausiert',
  'ui.tapToStart': 'Tippen oder Leertaste zum Start',
  'ui.readyToPlay': 'Bereit zum Spielen',
  'ui.noMovesLeft': 'Keine Züge mehr',
  'ui.solvedIn': 'Gelöst in {time}',
  'ui.finalScore': 'Punkte: {score}',
  'ui.movesCount': '{moves} Züge',
  'ui.choosePromotion': 'Umwandlung wählen',
  'ui.promoteQuestion': 'Figur befördern?',
  'ui.yes': 'Ja',
  'ui.no': 'Nein',
  'ui.placeShips': 'Platziere deine Schiffe',
  'ui.battlePhase': 'Auf feindliche Gewässer feuern',
  'ui.hitResult': 'Treffer!',
  'ui.missResult': 'Daneben',
  'ui.sunkShip': 'Versenkt!',
  'ui.enterLetters': '5 Buchstaben eingeben',
  'ui.wordWas': 'Das Wort war {word}',
};
