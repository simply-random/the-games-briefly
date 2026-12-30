import type { Messages } from './en';

export const messages: Messages = {
  // Brand & Hub
  'app.title': 'The Games, Briefly',
  'hub.subtitle': 'Solo una partita veloce · {count} giochi offline · Statistiche e impostazioni condivise',
  'hub.statsSummary': ' · {wins} vittorie / {played} giocate',
  'hub.footer': '© 2026 simply-random. Tutti i diritti riservati.',
  'hub.group.puzzle': 'Rompicapi — Numeri e Griglie',
  'hub.group.card': 'Carte e Solitari — Mazzi Classici',
  'hub.group.arcade': 'Arcade — Riflessi e Ritmo',
  'hub.group.tabletop': 'Giochi da Tavolo — Strategia contro IA o 2G',
  'hub.group.logic': 'Logica Veloce — Parole e Memoria',
  'hub.stat.bestTime': 'Miglior {time} · {wins} vittorie',
  'hub.stat.wins': '{wins} vittorie',
  'hub.stat.winsStreak': '{wins} vittorie · Serie {streak}',
  'hub.stat.bestScore': 'Record {score}',
  'hub.stat.played': '{played} giocate',
  'hub.searchPlaceholder': 'Cerca giochi…',
  'hub.searchClear': 'Cancella ricerca',
  'hub.filter.all': 'Tutti',
  'hub.filter.favorites': 'Preferiti',
  'hub.filter.puzzle': 'Puzzle',
  'hub.filter.card': 'Carte',
  'hub.filter.arcade': 'Arcade',
  'hub.filter.tabletop': 'Tavolo',
  'hub.filter.logic': 'Logica',
  'hub.view.compact': 'Vista compatta',
  'hub.view.detailed': 'Vista dettagliata',
  'hub.random': 'Casuale',
  'hub.randomTitle': 'Avvia un gioco casuale',
  'hub.recent': 'Giocati di recente',
  'hub.favoriteAdd': 'Aggiungi ai preferiti',
  'hub.favoriteRemove': 'Rimuovi dai preferiti',
  'hub.empty': 'Nessun gioco corrisponde al filtro.',
  'hub.emptyFavorites': 'Nessun preferito — tocca ★ su qualsiasi gioco per fissarlo qui.',
  'hub.resetFilters': 'Mostra tutti i giochi',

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
  'pill.Bankroll': 'Saldo',
  'pill.Bet': 'Puntata',
  'pill.Runs': 'Scale',
  'pill.Par': 'Par',
  'pill.Pegs': 'Pioli',
  'pill.Optimal': 'Ottimale',
  'pill.Wave': 'Ondata',
  'pill.Walls': 'Muri',
  'pill.Ships': 'Navi',
  'pill.Rolls': 'Lanci',
  'pill.Flooded': 'Allagato',
  'pill.Powered': 'Alimentati',
  'pill.Hand': 'Mano',
  'pill.Dealer': 'Banco',
  'pill.Sente': 'Sente',
  'pill.Gote': 'Gote',
  'pill.Foundations': 'Basi',
  'pill.Free': 'Libere',
  'pill.Stock': 'Mazzo',

  // 44 Games: Name, Badge, Tagline & Instructions (help)
  'game.2048.name': '2048',
  'game.2048.badge': 'Puzzle Scorrevole',
  'game.2048.tagline': 'Fai scorrere e unisci tessere uguali su una griglia 4×4 o 5×5 per raggiungere 2048 — o andare ben oltre.',
  'game.2048.help':
    'Usa le frecce, i tasti WASD o scorri con il dito per spostare tutte le tessere sulla griglia.\nQuando due tessere con lo stesso numero si scontrano, si fondono nella loro somma.\nRaggiungi la tessera obiettivo (2048 predefinita) per vincere, oppure continua in modalità infinita.\nUsa Annulla per tornare indietro di una mossa, o cambia dimensione della griglia e obiettivo in Impostazioni.',

  'game.minesweeper.name': 'Campo Minato',
  'game.minesweeper.badge': 'Griglia Classica',
  'game.minesweeper.tagline': 'Scopri le caselle sicure, segnala le mine nascoste e libera il campo il più velocemente possibile.',
  'game.minesweeper.help':
    'Clicca o tocca una casella per scoprirla; la tua prima mossa è sempre sicura.\nI numeri indicano quante mine toccano quella casella nelle 8 direzioni.\nFai clic destro (o attiva la modalità Bandiera) per segnalare le mine sospette.\nClicca su un numero già scoperto con lo stesso numero di bandiere adiacenti per rivelare subito le caselle vicine rimaste.',

  'game.sudoku.name': 'Sudoku',
  'game.sudoku.badge': 'Logica Numerica',
  'game.sudoku.tagline': 'Schemi logici 9×9 sempre nuovi con appunti a matita, evidenziazione dei conflitti e suggerimenti.',
  'game.sudoku.help':
    'Riempi ogni riga, colonna e riquadro 3×3 con le cifre da 1 a 9 senza ripetizioni.\nSeleziona una casella e tocca una cifra oppure premi 1–9 sulla tastiera (Backspace per cancellare).\nAttiva la modalità Note per annotare i numeri candidati in una casella.\nUsa Suggerimento se ti blocchi, oppure regola difficoltà ed evidenziazione dei conflitti in Impostazioni.',

  'game.nonogram.name': 'Nonogramma',
  'game.nonogram.badge': 'Griglia Picross',
  'game.nonogram.tagline': 'Usa gli indizi numerici di righe e colonne per svelare il disegno in pixel nascosto.',
  'game.nonogram.help':
    'Ogni indizio numerico indica la lunghezza di un gruppo consecutivo di caselle annerite in quella riga o colonna.\nI gruppi sono separati da almeno una casella vuota.\nTocca per riempire le caselle, oppure passa alla modalità Segna × (o clic destro) per escludere le caselle vuote.\nRiempi tutte le caselle richieste per rivelare l’immagine nascosta.',

  'game.snake.name': 'Snake',
  'game.snake.badge': 'Arcade Retrò',
  'game.snake.tagline': 'Guida il serpente al neon, mangia mele luminose e cresci senza urtare i muri o te stesso.',
  'game.snake.help':
    'Guida il serpente con le frecce, WASD, gesti di scorrimento o il D-pad su schermo.\nMangia le mele luminose per fare punti e allungarti.\nEvita di scontrarti con la tua stessa coda — e con i muri, a meno che non sia attiva la modalità senza bordi.\nPersonalizza velocità, dimensione della griglia e comportamento dei muri in Impostazioni.',

  'game.blocks.name': 'Blocchi',
  'game.blocks.badge': 'Blocchi in Caduta',
  'game.blocks.tagline': 'Ruota, lascia cadere e impila i tetramini per completare righe e accumulare bonus combo.',
  'game.blocks.help':
    'Sposta i pezzi a sinistra/destra con le frecce o A/D, ruota con Su/W, scendi lentamente con Giù/S e fai cadere subito con Spazio.\nCompleta intere righe orizzontali per eliminarle e ottenere bonus combo.\nEliminare più righe contemporaneamente assegna più punti e aumenta la velocità del livello.\nAttiva o disattiva l’anteprima fantasma e scegli il livello iniziale in Impostazioni.',

  'game.breakout.name': 'Breakout',
  'game.breakout.badge': 'Spaccamattoni',
  'game.breakout.tagline': 'Respingi la pallina con la racchetta, abbatti muri di mattoni su più file e sali di livello.',
  'game.breakout.help':
    'Muovi la racchetta con il mouse, trascinando con il dito o con le frecce Sinistra/Destra.\nFai rimbalzare la pallina per distruggere tutti i mattoni; quelli corazzati richiedono più colpi.\nColpire vicino ai bordi della racchetta devia la pallina con angolazioni più nette.\nAbbatti tutto il muro per passare al livello successivo prima di perdere tutte le vite.',

  'game.connect4.name': 'Forza 4',
  'game.connect4.badge': 'Tavolo con IA',
  'game.connect4.tagline': 'Inserisci gettoni in 7 colonne e allineane quattro prima del tuo avversario.',
  'game.connect4.help':
    'A turno, lascia cadere i gettoni colorati in una qualsiasi delle 7 colonne (clicca o premi i tasti 1–7).\nI gettoni cadono fino allo spazio libero più basso della colonna.\nAllinea per primo quattro dei tuoi gettoni in orizzontale, verticale o diagonale.\nScegli la difficoltà dell’IA o la modalità 2 giocatori in Impostazioni.',

  'game.reversi.name': 'Reversi',
  'game.reversi.badge': 'Strategia IA',
  'game.reversi.tagline': 'Accerchia e capovolgi le pedine avversarie per dominare la scacchiera 8×8.',
  'game.reversi.help':
    'Posiziona una pedina in modo da chiudere una o più pedine avversarie in linea retta (orizzontale, verticale o diagonale).\nTutte le pedine avversarie racchiuse si capovolgono nel tuo colore.\nSe non hai mosse legali, il turno passa automaticamente.\nVince chi ha più pedine quando la scacchiera è piena o nessuno può più muovere.',

  'game.checkers.name': 'Dama',
  'game.checkers.badge': 'Tavola Classica',
  'game.checkers.tagline': 'Salta, concatena catture multiple e promuovi dame sulla classica scacchiera 8×8.',
  'game.checkers.help':
    'Muovi le pedine in diagonale in avanti sulle caselle scure.\nSalta una pedina avversaria adiacente verso una casella vuota per catturarla; catture e prese multiple sono obbligatorie.\nRaggiungi il bordo opposto per promuovere una Dama, che può muoversi e saltare sia avanti che indietro.\nCattura tutte le pedine avversarie o lasciale senza mosse legali per vincere.',

  'game.mancala.name': 'Mancala',
  'game.mancala.badge': 'Buche e Pietre',
  'game.mancala.tagline': 'Semina pietre nelle buche del Kalah per ottenere turni extra e catturare le pietre avversarie.',
  'game.mancala.help':
    'Scegli una delle tue 6 buche per seminare le sue pietre in senso antiorario, una per buca (saltando il granaio avversario).\nSe l’ultima pietra cade nel tuo granaio, ottieni un turno extra gratuito.\nSe l’ultima pietra cade in una tua buca vuota, catturi quella pietra più tutte quelle nella buca opposta.\nQuando le buche di un lato si svuotano, le pietre rimaste vanno al proprietario; vince chi ha più pietre nel granaio.',

  'game.dotsboxes.name': 'Punti e Caselle',
  'game.dotsboxes.badge': 'Griglia Territoriale',
  'game.dotsboxes.tagline': 'Traccia lati, chiudi caselle per turni bonus e supera il rivale nei finali a catena.',
  'game.dotsboxes.help':
    'Tocca un segmento libero tra due punti adiacenti per tracciarlo.\nCompletare il quarto lato di una casella 1×1 te la assegna e ti concede subito un turno bonus.\nFai attenzione alle catene lunghe: a volte sacrificare due caselle permette di conquistarne una catena più grande.\nVince chi conquista più caselle una volta tracciati tutti i lati.',

  'game.gomoku.name': 'Gomoku',
  'game.gomoku.badge': 'Cinque in Fila',
  'game.gomoku.tagline': 'Posiziona pietre sulla griglia in legno e sfida il rivale ad allinearne cinque per primo.',
  'game.gomoku.help':
    'Il Nero gioca per primo; posizionate a turno le pietre su qualsiasi intersezione vuota.\nCostruisci file aperte da tre e da quattro bloccando le minacce avversarie.\nVince il primo giocatore che forma una linea continua di cinque o più pietre in orizzontale, verticale o diagonale.\nScegli tra tavole 13×13 e 15×15 o modalità 2 giocatori in Impostazioni.',

  'game.uttt.name': 'Tris Definitivo',
  'game.uttt.badge': 'Meta-strategia',
  'game.uttt.tagline': 'Vinci le griglie 3×3 locali per conquistare la meta-griglia: ogni mossa decide la prossima griglia avversaria.',
  'game.uttt.help':
    'La tavola è una meta-griglia 3×3 composta da nove griglie locali di Tris.\nLa casella in cui giochi manda il tuo avversario nella griglia locale corrispondente.\nSe quella griglia è già vinta o piena, l’avversario può giocare in qualsiasi griglia locale aperta.\nVinci tre griglie locali in fila sulla meta-griglia per vincere la partita.',

  'game.chess.name': 'Scacchi',
  'game.chess.badge': 'IA Regole Complete',
  'game.chess.tagline': 'L’intramontabile sfida strategica 8×8 con regole complete: arrocco, presa en passant e promozione.',
  'game.chess.help':
    'Clicca su un pezzo per vedere le mosse legali, poi clicca su una casella evidenziata per muoverlo.\nValgono tutte le regole: arrocco, presa en passant, promozione del pedone, scacco, scacco matto, stallo e patta per 50 mosse o materiale insufficiente.\nProteggi il tuo Re e dai scacco matto al Re avversario per vincere.\nScegli il colore, la forza dell’IA o la modalità 2 giocatori in Impostazioni.',

  'game.hex.name': 'Hex',
  'game.hex.badge': 'Connessione',
  'game.hex.tagline': 'Collega i tuoi bordi opposti dello stesso colore su una griglia esagonale: il pareggio è impossibile.',
  'game.hex.help':
    'Posizionate a turno pietre colorate sugli esagoni vuoti.\nCollega i tuoi due bordi opposti dello stesso colore con una catena continua di pietre per vincere.\nCon la regola della torta attiva, il secondo giocatore può scambiare colore al turno 2 per bilanciare il vantaggio della prima mossa.\nHex non può mai finire in pareggio: uno dei due giocatori riuscirà sempre a connettere.',

  'game.go.name': 'Go',
  'game.go.badge': '9×9 – 19×19',
  'game.go.tagline': 'Circonda territorio e cattura pietre su tavole 9×9, 13×13 o sul formato completo 19×19 su desktop.',
  'game.go.help':
    'Il Nero gioca per primo; posiziona pietre sulle intersezioni per circondare territorio vuoto e catturare gruppi avversari.\nUn gruppo di pietre senza intersezioni vuote adiacenti (libertà) viene catturato e rimosso.\nLe mosse suicide e la ripetizione immediata della posizione (Ko) sono vietate.\nPassa quando non restano mosse utili; due passi consecutivi terminano la partita e calcolano territorio + pietre (regole cinesi, Komi 6.5).',

  'game.morris.name': 'Mulino',
  'game.morris.badge': 'Classico Antico',
  'game.morris.tagline': 'Forma mulini di tre pietre in fila per catturare quelle rivali nelle fasi di posa, movimento e volo.',
  'game.morris.help':
    'Fase 1 (Posa): posizionate a turno le vostre 9 pietre sulle intersezioni vuote.\nFase 2 (Movimento): sposta le pietre lungo le linee verso punti vuoti adiacenti. Con 3 pietre rimaste puoi volare in qualsiasi punto vuoto (se attivo).\nFormare un Mulino (3 in fila) permette di rimuovere una pietra avversaria non inclusa in un mulino (a meno che tutte non lo siano).\nRiduci l’avversario a 2 pietre o blocca tutte le sue mosse per vincere.',

  'game.backgammon.name': 'Backgammon',
  'game.backgammon.badge': 'Dadi e Corsa',
  'game.backgammon.tagline': 'Lancia i dadi, colpisci le pedine scoperte, crea blocchi e porta fuori tutte le 15 pedine per primo.',
  'game.backgammon.help':
    'Lancia due dadi e sposta le pedine verso la tua casa; i doppi concedono quattro mosse.\nAtterrare su una singola pedina avversaria scoperta la manda sulla barra; le pedine sulla barra devono rientrare per prime.\nNon puoi fermarti su punte occupate da due o più pedine avversarie.\nQuando tutte le 15 pedine sono nella tua casa, portale fuori: vince chi le esce tutte per primo.',

  'game.hnefatafl.name': 'Hnefatafl',
  'game.hnefatafl.badge': 'Scacchi Vichinghi',
  'game.hnefatafl.tagline': 'Scacchi vichinghi asimmetrici: scorta il Re verso un angolo sicuro oppure circondalo per catturarlo.',
  'game.hnefatafl.help':
    'Tutti i pezzi si muovono ortogonalmente di quante caselle vuote vogliono (come una torre negli scacchi); solo il Re può fermarsi sul trono centrale o sugli angoli.\nCattura i pezzi normali stringendoli tra due dei tuoi (o tra un pezzo e un angolo ostile o il trono vuoto).\nI difensori vincono portando il Re su uno qualsiasi dei quattro angoli.\nGli attaccanti vincono circondando il Re su tutti e 4 i lati (o su 3 lati più il trono o un bordo).',

  'game.wordplay.name': 'Gioco di Parole',
  'game.wordplay.badge': 'Quotidiano e Libero',
  'game.wordplay.tagline': 'Indovina la parola segreta di 5 lettere in 6 tentativi con indizi a colori per ogni lettera.',
  'game.wordplay.help':
    'Digita una parola valida di 5 lettere e premi Invio: hai 6 tentativi.\nVerde significa che la lettera è al posto giusto; giallo che è nella parola in un’altra posizione; grigio che non è presente.\nGioca la Parola del Giorno o passa alla modalità Libera illimitata in Impostazioni.\nAttiva la Modalità Difficile per obbligare l’uso di tutti gli indizi già scoperti nei tentativi successivi.',

  'game.memory.name': 'Memory',
  'game.memory.badge': 'Memoria Visiva',
  'game.memory.tagline': 'Gira le carte per trovare le coppie con moltiplicatori combo e il minor numero di mosse.',
  'game.memory.help':
    'Tocca due carte coperte qualsiasi per girarle.\nLe coppie uguali restano scoperte e aumentano il tuo moltiplicatore combo.\nLe carte diverse si rigirano dopo un breve istante.\nTrova tutte le coppie nel minor numero di mosse e nel minor tempo possibile.',

  // 22 New Games
  'game.klondike.name': 'Solitario Klondike',
  'game.klondike.badge': 'Mazzo Classico',
  'game.klondike.tagline': 'Costruisci quattro basi per seme dall’Asso al Re con regole Pesca 1 o Pesca 3.',
  'game.klondike.help':
    'Impila le carte nelle 7 colonne in ordine decrescente alternando i colori (rosso su nero).\nSposta gli Assi nelle 4 pile base e completa ogni seme dall’Asso al Re.\nTocca il mazzo per pescare 1 o 3 carte (configurabile in Impostazioni) e posiziona i Re nelle colonne vuote.\nTocca una carta per selezionarla e spostarla, oppure usa Completamento automatico una volta scoperte tutte le carte coperte.',

  'game.freecell.name': 'FreeCell',
  'game.freecell.badge': 'Solitario Aperto',
  'game.freecell.tagline': 'Tutte le 52 carte scoperte: usa con strategia quattro celle libere per ordinare ogni seme.',
  'game.freecell.help':
    'Tutte le 52 carte sono distribuite scoperte in 8 colonne; costruisci le 4 basi dall’Asso al Re per seme.\nImpila le carte sul tavolo in ordine decrescente alternando i colori.\nUsa le 4 celle libere come parcheggi temporanei per una singola carta; celle e colonne vuote permettono di spostare pile ordinate più grandi.\nQuasi ogni mano è risolvibile con una buona pianificazione.',

  'game.spider.name': 'Solitario Spider',
  'game.spider.badge': '1–4 Semi',
  'game.spider.tagline': 'Completa otto scale dal Re all’Asso dello stesso seme attraverso dieci colonne.',
  'game.spider.help':
    'Costruisci sequenze decrescenti sulle 10 colonne; qualsiasi carta può andare sul valore immediatamente superiore, ma solo le sequenze dello stesso seme si muovono insieme.\nCompletare un’intera scala dal Re all’Asso dello stesso seme la rimuove automaticamente.\nTocca il mazzo per distribuire una nuova carta su ogni colonna (riempi prima le colonne vuote).\nScegli la difficoltà a 1, 2 o 4 semi in Impostazioni.',

  'game.blackjack.name': 'Blackjack',
  'game.blackjack.badge': 'Casinò 21',
  'game.blackjack.tagline': 'Batti il banco avvicinandoti a 21 con Carta, Stai, Raddoppia, Dividi e gestione del saldo.',
  'game.blackjack.help':
    'Piazza una puntata e premi Distribuisci per ricevere due carte contro la carta scoperta del banco.\nLe carte numeriche valgono il loro valore, le figure valgono 10 e gli Assi valgono 1 o 11.\nScegli Carta per pescare, Stai per fermarti, Raddoppia per raddoppiare la puntata per un’ultima carta o Dividi con una coppia.\nBatti il banco senza superare 21; un Blackjack naturale paga 3:2.',

  'game.mahjong.name': 'Mahjong Solitario',
  'game.mahjong.badge': 'Abbina Tessere',
  'game.mahjong.tagline': 'Svuota piramidi di tessere abbinando coppie libere identiche in schemi classici.',
  'game.mahjong.help':
    'Seleziona due tessere libere identiche per rimuoverle dalla tavola.\nUna tessera è libera se non ha altre tessere sopra e almeno il lato sinistro o destro è libero.\nLe Stagioni si abbinano tra loro e i Fiori si abbinano con qualsiasi altro Fiore.\nUsa Suggerimento o Mescola se ti blocchi, e scegli tra gli schemi Tartaruga, Piramide e Arena in Impostazioni.',

  'game.mastermind.name': 'Mastermind',
  'game.mastermind.badge': 'Decifratore',
  'game.mastermind.tagline': 'Scopri il codice segreto a colori grazie ai pioli di posizione esatta ed errata.',
  'game.mastermind.help':
    'Scegli i colori dalla tavolozza (o premi i tasti 1–8) per riempire una riga, poi premi Invia.\nOgni piolo nero indica un colore giusto al posto giusto; ogni piolo bianco indica un colore giusto ma nel posto sbagliato.\nDeduci il codice segreto esatto prima di esaurire i tentativi.\nRegola lunghezza del codice, numero di colori e duplicati in Impostazioni.',

  'game.fifteen.name': 'Gioco del 15',
  'game.fifteen.badge': 'Tessere Scorrevoli',
  'game.fifteen.tagline': 'Fai scorrere le tessere numerate in ordine su griglie 3×3, 4×4 o 5×5 sempre risolvibili.',
  'game.fifteen.help':
    'Clicca su qualsiasi tessera nella stessa riga o colonna dello spazio vuoto per farla scorrere (o usa le frecce / WASD).\nOrdina tutte le tessere in ordine crescente da in alto a sinistra lasciando lo spazio vuoto in basso a destra.\nOgni mescolamento è matematicamente garantito risolvibile.\nProva griglie 3×3, 4×4 o 5×5 in Impostazioni e batti il tuo miglior tempo.',

  'game.lightsout.name': 'Lights Out',
  'game.lightsout.badge': 'Griglia Interruttori',
  'game.lightsout.tagline': 'Spegni tutte le caselle illuminate: ogni tocco inverte anche le caselle vicine.',
  'game.lightsout.help':
    'Tocca una casella per invertirne la luce insieme a quelle ortogonalmente adiacenti (su, giù, sinistra, destra).\nSpegni ogni singola luce per risolvere il rompicapo.\nOgni schema generato è garantito risolvibile: prova a eguagliare o battere il numero di mosse Par.\nUsa Suggerimento per un aiuto, o passa tra griglie 4×4, 5×5 e 6×6 in Impostazioni.',

  'game.kenken.name': 'KenKen',
  'game.kenken.badge': 'Calcudoku',
  'game.kenken.tagline': 'Riempi la griglia con cifre uniche per riga e colonna che soddisfino ogni gabbia aritmetica.',
  'game.kenken.help':
    'Riempi ogni riga e colonna con le cifre da 1 a N senza ripetizioni.\nOgni gabbia con bordo spesso mostra un numero obiettivo e un operatore (+, −, ×, ÷) che le sue cifre devono produrre.\nLe cifre possono ripetersi nella stessa gabbia purché non si ripetano nella stessa riga o colonna.\nUsa la modalità Note per i candidati, Suggerimento se ti blocchi, e scegli 4×4, 5×5 o 6×6 in Impostazioni.',

  'game.floodit.name': 'Flood-It',
  'game.floodit.badge': 'Inondazione Colore',
  'game.floodit.tagline': 'Unifica l’intera griglia in un solo colore partendo da in alto a sinistra entro il limite di mosse.',
  'game.floodit.help':
    'La tua area allagata parte dall’angolo in alto a sinistra.\nScegli un colore (o tocca una casella di quel colore) per tingere la tua area e assorbire le caselle adiacenti dello stesso colore.\nRiempi l’intera griglia con un unico colore prima di finire le mosse.\nScegli griglie 10×10, 14×14 o 18×18 in Impostazioni.',

  'game.pegsolitaire.name': 'Solitario con Pioli',
  'game.pegsolitaire.badge': 'Rompicapo a Salti',
  'game.pegsolitaire.tagline': 'Salta i pioli ortogonalmente sopra i vicini finché non ne resta uno solo.',
  'game.pegsolitaire.help':
    'Seleziona un piolo e salta ortogonalmente sopra un piolo adiacente in un foro vuoto a due spazi di distanza.\nIl piolo saltato viene rimosso dalla tavola.\nContinua a saltare finché non resta un solo piolo: finire con l’ultimo nel foro centrale è una vittoria perfetta!\nScegli tra tavola Inglese (33 fori) ed Europea (37 fori) in Impostazioni.',

  'game.pipes.name': 'Tubi',
  'game.pipes.badge': 'Rete di Tubi',
  'game.pipes.tagline': 'Ruota le tessere dei tubi per alimentare ogni nodo dalla sorgente centrale senza perdite.',
  'game.pipes.help':
    'Clicca o tocca una tessera per ruotarla di 90° in senso orario; fai clic destro per bloccarla in posizione.\nI tubi collegati si illuminano in tempo reale dalla sorgente centrale.\nRuota le tessere finché ogni singolo tubo sulla griglia non è alimentato senza estremità aperte.\nScegli griglie 5×5, 7×7 o 9×9 in Impostazioni.',

  'game.hanoi.name': 'Torri di Hanoi',
  'game.hanoi.badge': 'Logica Classica',
  'game.hanoi.tagline': 'Trasferisci l’intera pila di dischi sul piolo di destra nel minor numero di mosse possibile.',
  'game.hanoi.help':
    'Tocca un piolo di partenza e poi uno di destinazione (o premi i tasti 1, 2, 3) per spostare il disco in cima.\nPuoi muovere un solo disco alla volta e non puoi mai appoggiare un disco più grande sopra uno più piccolo.\nSposta l’intera torre sul piolo più a destra per vincere.\nPunta al numero ottimale di mosse (2ⁿ − 1) e regola il numero di dischi (3–8) in Impostazioni.',

  'game.pong.name': 'Pong',
  'game.pong.badge': 'Duello Arcade',
  'game.pong.tagline': 'Respingi la pallina oltre il rivale in sfide 1G contro IA o 2 giocatori in locale.',
  'game.pong.help':
    'Muovi la racchetta con W/S, le frecce Su/Giù o trascinando direttamente sul campo.\nColpisci la pallina vicino ai bordi della racchetta per dare angolazioni più decise ai tiri.\nSegni un punto quando l’avversario manca la pallina.\nPassa tra 1G contro IA e 2G locale, oppure regola velocità e punteggio finale in Impostazioni.',

  'game.invaders.name': 'Space Invaders',
  'game.invaders.badge': 'Sparatutto Retrò',
  'game.invaders.tagline': 'Difendi la Terra da ondate aliene in marcia, riparati dietro i bunker e colpisci gli UFO.',
  'game.invaders.help':
    'Muovi il cannone laser con le frecce Sinistra/Destra (o A/D) e spara con Spazio, oppure usa i controlli touch.\nDistruggi tutte le file di alieni prima che raggiungano i bunker; meno ne restano, più avanzano velocemente.\nRiparati dietro i 4 scudi distruttibili e abbatti gli UFO bonus per punti extra.\nElimina un’ondata per avanzare e inseguire un nuovo record.',

  'game.asteroids.name': 'Asteroids',
  'game.asteroids.badge': 'Spazio Vettoriale',
  'game.asteroids.tagline': 'Ruota, accelera e frantuma asteroidi spaziali in uno spazio vettoriale senza bordi.',
  'game.asteroids.help':
    'Ruota la nave con Sinistra/Destra (A/D), accelera con Su (W), spara i laser con Spazio e usa l’iperspazio con H.\nGli asteroidi grandi si spezzano in rocce medie e piccole prima di sparire.\nNave e colpi attraversano i bordi dello schermo riapparendo dal lato opposto.\nDistruggi tutti gli asteroidi per passare all’ondata successiva senza perdere tutte e 3 le vite.',

  'game.simon.name': 'Simon Says',
  'game.simon.badge': 'Memoria Sonora',
  'game.simon.tagline': 'Osserva e ascolta la sequenza crescente di luci e note e ripetila senza errori.',
  'game.simon.help':
    'Premi Inizia e osserva i pannelli colorati illuminarsi con i loro suoni musicali.\nRipeti la sequenza esatta toccando i pannelli o premendo i tasti 1–4 (o Q/W/A/S).\nOgni round aggiunge un nuovo passaggio alla sequenza.\nAttiva la velocità Rapida o la Modalità Rigorosa (ripartenza a ogni errore) in Impostazioni.',

  'game.yahtzee.name': 'Yahtzee',
  'game.yahtzee.badge': 'Scheda Dadi',
  'game.yahtzee.tagline': 'Lancia cinque dadi, tieni i migliori e completa tutte le 13 categorie per il punteggio massimo.',
  'game.yahtzee.help':
    'Lancia fino a 3 volte per turno; tocca qualsiasi dado tra un lancio e l’altro per tenerlo o liberarlo.\nScegli una categoria libera sulla scheda per confermare i punti (le anteprime mostrano ogni opzione).\nTotalizza 63+ nella sezione superiore per un bonus di 35 punti; gli Yahtzee extra valgono +100 punti.\nGioca in solitaria per il record o in modalità 2 giocatori in Impostazioni.',

  'game.battleship.name': 'Battaglia Navale',
  'game.battleship.badge': 'Tattica Navale',
  'game.battleship.tagline': 'Schiera la tua flotta di 5 navi su una griglia 10×10 e affonda per primo l’armata nemica.',
  'game.battleship.help':
    'Posiziona manualmente le tue 5 navi sulla griglia (clicca per piazzare e alterna Ruota O/V) oppure premi Posiziona auto.\nPremi Inizia battaglia, poi clicca sulle caselle di Acque nemiche per fare fuoco.\nIl rosso indica colpito, il bianco acqua; affonda tutte e 5 le navi nemiche prima che affondino le tue.\nRegola la difficoltà dell’IA (Facile, Media, Difficile) in Impostazioni.',

  'game.quoridor.name': 'Quoridor',
  'game.quoridor.badge': 'Corsa nel Labirinto',
  'game.quoridor.tagline': 'Porta la tua pedina al bordo opposto mentre piazzi muri per deviare l’avversario.',
  'game.quoridor.help':
    'Nel tuo turno puoi spostare la pedina di 1 casella ortogonalmente (saltando un avversario adiacente) OPPURE piazzare un muro.\nHai 10 muri; alterna tra i controlli Muovi, Muro orizzontale e Muro verticale.\nI muri non possono mai chiudere completamente il percorso di un giocatore verso la propria riga obiettivo.\nVince la prima pedina che raggiunge una qualsiasi casella del bordo opposto.',

  'game.xiangqi.name': 'Xiangqi',
  'game.xiangqi.badge': 'Scacchi Cinesi',
  'game.xiangqi.tagline': 'Classici scacchi cinesi 9×10 con il Fiume, i Palazzi, i Cannoni e il Generale Volante.',
  'game.xiangqi.help':
    'Il Rosso muove per primo; i pezzi stanno sulle intersezioni. Generale e Consiglieri restano nel Palazzo 3×3 e i Generali non possono mai fronteggiarsi senza pezzi in mezzo.\nGli Elefanti si muovono di 2 punti in diagonale (bloccati se il punto intermedio è occupato) e non attraversano il Fiume; i Cavalli si muovono a L salvo blocco.\nI Cannoni si muovono come Carri ma devono saltare esattamente un pezzo per catturare; i Soldati guadagnano il movimento laterale dopo aver attraversato il Fiume.\nDai scacco matto o stallo al Generale avversario per vincere. Attiva le etichette inglesi in Impostazioni.',

  'game.shogi.name': 'Shogi',
  'game.shogi.badge': 'Scacchi Giapponesi',
  'game.shogi.tagline': 'Scacchi giapponesi completi 9×9 con promozioni e cattura/reinserimento dei pezzi in mano.',
  'game.shogi.help':
    'Sente (in basso) muove per primo; i pezzi appuntiti indicano la direzione in cui avanzano.\nEntrare, muoversi dentro o uscire dalle ultime 3 traverse avversarie permette di promuovere gran parte dei pezzi potenziandone il movimento.\nI pezzi nemici catturati entrano nella tua Mano (Komadai) e possono essere rimessi in gioco su quasi qualsiasi casella vuota nel tuo turno (mai due pedoni non promossi sulla stessa colonna).\nDai scacco matto al Re avversario per vincere. Attiva le etichette inglesi in Impostazioni.',

  // 44 Games: Hub Card Highlights (3 bullets separated by \n)
  'game.2048.highlights':
    'Griglie 4×4 e 5×5 · Tessera obiettivo personalizzabile\nFrecce tastiera, WASD e swipe touch\nAnnulla 1 mossa e modalità infinita',
  'game.minesweeper.highlights':
    'Griglie 9×9, 12×12 e 16×16\nIl primo clic è sempre sicuro\nBandierine al tocco e apertura rapida',
  'game.sudoku.highlights':
    'Generatore Facile, Medio e Difficile\nPulizia auto note e avvisi conflitti\nTastiera e tastierino numerico touch',
  'game.nonogram.highlights':
    'Griglie generate 5×5, 8×8 e 10×10\nCrocette automatiche su righe complete\nModalità Riempi / Segna × e controllo errori',
  'game.snake.highlights':
    'Velocità Rilassata, Normale e Veloce\nMuri o bordi continui · 3 dimensioni\nSwipe, D-pad e controlli da tastiera',
  'game.blocks.highlights':
    'Anteprima fantasma opzionale e coda pezzi\nLivello iniziale personalizzabile (1–8)\nCaduta rapida, wall kick e barra touch',
  'game.breakout.highlights':
    'Velocità palla, racchetta e vite su misura\nCanvas fluido a 60 fps + mattoni corazzati\nControlli trascinamento, mouse e tastiera',
  'game.connect4.highlights':
    'IA minimax Facile, Media e Difficile\n2 giocatori locale + annulla mossa\nClic/tocco su colonne o tasti 1–7',
  'game.reversi.highlights':
    'IA posizionale (Facile / Media / Difficile)\nModalità 2 giocatori locale + suggerimenti\nPasso automatico e strategia d’angolo',
  'game.checkers.highlights':
    'Prese multiple obbligatorie e damatura\nIA alfa-beta Facile, Media e Difficile\nModalità 2 giocatori locale + annulla mossa',
  'game.mancala.highlights':
    '3, 4 o 5 pietre per buca\nTurni extra e catture dalla buca opposta\nIA minimax + 2 giocatori locale',
  'game.dotsboxes.highlights':
    'Griglie da 4×4, 5×5 e 6×6 caselle\nIA esperta di catene + 2 giocatori\nAree touch precise e turni bonus',
  'game.gomoku.highlights':
    'Tavole 13×13 e 15×15 con punti stella\nIA valutazione minacce + 2 giocatori\nEvidenziazione linea vincente e annulla',
  'game.uttt.highlights':
    'Evidenziazione della griglia attiva\nIA alfa-beta + modalità 2 giocatori\nDuelli tattici rapidi da 2 minuti',
  'game.chess.highlights':
    'Gioca con Bianco o Nero vs. IA o 2G\nArrocco, en passant e scelta promozione\nAvvisi scacco, pezzi catturati e annulla',
  'game.hex.highlights':
    'Griglie rombiche 7×7, 9×9 e 11×11\nRegola della torta opzionale (scambio al turno 2)\nIA percorso minimo + tracciato vincente',
  'game.go.highlights':
    '9×9, 13×13 e 19×19 completo su desktop\nCatture, regola Ko e punteggio cinese\nPietra fantasma, passa e annulla',
  'game.morris.highlights':
    'Tavoliere SVG concentrico a 24 punti\nPiazzamento, scorrimento e volo opzionale\nRegole del mulino + IA e 2 giocatori',
  'game.backgammon.highlights':
    'Tavola 24 punte, barra e bear-off\nConteggio pip dal vivo e mete evidenziate\nIA euristica multi-mossa + 2 giocatori',
  'game.hnefatafl.highlights':
    'Tavole Brandubh 7×7 e Tablut 9×9\nGioca Difensori o Attaccanti vs. IA\nCatture a tenaglia e fuga agli angoli',
  'game.wordplay.highlights':
    'Parola del giorno + Gioco libero infinito\nModalità Difficile e alto contrasto\nTraccia serie vincenti e parole risolte',
  'game.memory.highlights':
    'Griglie 4×4 Rilassata e 6×4 Sfida\nDurata scoperta carte personalizzabile\nPunteggio a serie e cronometro',
  'game.klondike.highlights':
    'Modalità Pesca 1 e Pesca 3 dal mazzo\nTocco per muovere, annulla e autocompleta\nContatore mosse e miglior tempo',
  'game.freecell.highlights':
    'Supermossa per pile di più carte\nSpostamento auto sicuro in casa e annulla\nTutte le 52 carte visibili dal turno 1',
  'game.spider.highlights':
    'Difficoltà 1, 2 e 4 semi\nRimozione auto scale K→A dello stesso seme\nCronologia annulla completa e punteggio',
  'game.blackjack.highlights':
    'Sabot da 6 mazzi · Blackjack pagato 3:2\nCarta, Stai, Raddoppia e Dividi\nPuntate a fiches e ricarica gratis',
  'game.mahjong.highlights':
    'Schemi Tartaruga, Piramide e Arena\nMani sempre risolvibili + Suggerimento\nRilevamento stallo auto e Mescola',
  'game.fifteen.highlights':
    'Mischia risolvibile 3×3, 4×4 e 5×5\nScorrimento multi-tessera + frecce\nContatore mosse e miglior tempo',
  'game.lightsout.highlights':
    'Griglie risolvibili 4×4, 5×5 e 6×6\nObiettivo Par esatto e Suggerimento live\nAzzera griglia o genera nuovo schema',
  'game.kenken.highlights':
    'Generatore di gabbie 4×4, 5×5 e 6×6\nAppunti, controllo conflitti e gabbie\nInput da tastiera, Suggerimento e timer',
  'game.floodit.highlights':
    'Griglie colore 10×10, 14×14 e 18×18\nTocca i colori o le celle + Annulla\n% inondata dal vivo e limite mosse',
  'game.pegsolitaire.highlights':
    'Tavole Inglese (33) ed Europea (37)\nSalti validi evidenziati e salto auto\nAnnulla completo e vittoria al centro',
  'game.pipes.highlights':
    'Griglie ad albero 5×5, 7×7 e 9×9\nFlusso energetico luminoso in tempo reale\nClic destro per bloccare tessere risolte',
  'game.mastermind.highlights':
    'Codici da 4 o 5 pioli · 6 o 8 colori\nOpzione duplicati ed etichette numeriche\nPalette touch + supporto tastiera 1–8',
  'game.hanoi.highlights':
    'Da 3 a 8 dischi · Obiettivo ottimo 2ⁿ−1\nTocca i pioli o premi i tasti 1, 2, 3\nAnnulla illimitato e colori nitidi',
  'game.pong.highlights':
    '1G vs. IA (3 livelli) e 2G locale\nEffetto angolare e velocità regolabile\nTastiera + trascinamento touch/mouse',
  'game.invaders.highlights':
    'Ondate 5×11 di alieni pixel animati\n4 scudi distruttibili e UFO bonus\nRitmo crescente + controlli touch',
  'game.asteroids.highlights':
    'Spinta a 360°, inerzia e bordi continui\nRocce divise: Grande → Media → Piccola\nIperspazio + pulsanti mobile',
  'game.simon.highlights':
    'Tasti musicali sintetizzati Web Audio\nVelocità Normale e Veloce + Rigorosa\nTocca i tasti o 1–4 / Q-W-A-S',
  'game.yahtzee.highlights':
    'Scheda completa 13 categorie + bonus\nAnteprima live dei punteggi possibili\nRecord in solitaria o 2G locale',
  'game.battleship.highlights':
    'Ruota/piazza manuale o Posiziona auto\nIA caccia-e-bersaglio (3 livelli)\nVista affiancata su PC e schede su mobile',
  'game.quoridor.highlights':
    'Scacchiera 9×9 · 10 muri a testa\nVerifica BFS percorsi liberi e salti\nIA percorso minimo + 2G locale e Annulla',
  'game.xiangqi.highlights':
    'Regole complete: Fiume, Palazzi e Cannoni\nCaratteri Hanzi + opzione in inglese\nIA alfa-beta (3 livelli) e 2G locale',
  'game.shogi.highlights':
    'Promozioni e reinserimenti da Komadai\nRegole Nifu e scacco matto + Kanji/EN\nIA alfa-beta (3 livelli) e 2G locale',

  // Extra HUD Pills
  'pill.Grid': 'Griglia',
  'pill.Hints': 'Aiuti',

  // Sound Volume
  'shell.soundOff': 'Spento',
  'shell.soundSoft': 'Basso',
  'shell.soundNormal': 'Normale',

  // Daily Challenges
  'daily.hubTitle': 'Sfide di oggi',
  'daily.streakBadge': 'Serie di {count} giorni',
  'daily.done': 'Completata',
  'daily.play': 'Gioca sfida',
  'daily.activeBanner': 'Sfida del giorno · {date}',
  'daily.completedBanner': 'Sfida del giorno completata · {date}',

  // Stats & Backup
  'stats.button': 'Statistiche',
  'stats.openTitle': 'Statistiche e backup',
  'stats.modalTitle': 'Statistiche e backup salvataggi',
  'stats.played': 'Giocate',
  'stats.wins': 'Vittorie',
  'stats.winRate': '% Vittorie',
  'stats.bestStreak': 'Miglior serie',
  'stats.dailyStreak': 'Serie giornaliera',
  'stats.gamesTried': 'Giochi provati',
  'stats.perGame': 'Dettaglio per gioco',
  'stats.empty': 'Gioca una partita qualsiasi per iniziare a registrare le statistiche.',
  'stats.backupTitle': 'Backup e ripristino',
  'stats.backupDesc': 'Esporta statistiche, serie giornaliere, preferiti e impostazioni in un file JSON o ripristina un backup precedente.',
  'stats.export': 'Esporta JSON',
  'stats.import': 'Importa JSON',
  'stats.reset': 'Azzera',
  'stats.confirmReset': 'Conferma azzeramento',
  'stats.exportDone': 'Backup JSON scaricato.',
  'stats.importDone': 'Ripristinati {games} record di gioco e {days} giorni di sfida giornaliera.',
  'stats.importError': 'File non valido. Scegli un backup JSON valido.',
  'stats.resetDone': 'Tutte le statistiche e le serie azzerate.',

  // Common In-Game Controls & Actions
  'ui.undo': 'Annulla',
  'ui.hint': 'Aiuto',
  'ui.notes': 'Note',
  'ui.notesOn': 'Note: Sì',
  'ui.notesOff': 'Note: No',
  'ui.erase': 'Cancella',
  'ui.clear': 'Pulisci',
  'ui.reset': 'Azzera',
  'ui.restart': 'Ricomincia',
  'ui.newGame': 'Nuova partita',
  'ui.newDeal': 'Nuova mano',
  'ui.playAgain': 'Gioca ancora',
  'ui.keepPlaying': 'Continua',
  'ui.continue': 'Continua',
  'ui.start': 'Avvia',
  'ui.startGame': 'Avvia partita',
  'ui.pause': 'Pausa',
  'ui.resume': 'Riprendi',
  'ui.pass': 'Passa',
  'ui.resign': 'Abbandona',
  'ui.deal': 'Distribuisci',
  'ui.hit': 'Carta',
  'ui.stand': 'Stai',
  'ui.double': 'Raddoppia',
  'ui.split': 'Dividi',
  'ui.roll': 'Lancia',
  'ui.rollDice': 'Lancia dadi',
  'ui.autoComplete': 'Completa auto',
  'ui.rotate': 'Ruota',
  'ui.shuffle': 'Mescola',
  'ui.check': 'Verifica',
  'ui.submit': 'Invia',
  'ui.fire': 'Fuoco',
  'ui.ready': 'Pronto',
  'ui.flag': 'Bandiera',
  'ui.flagMode': 'Modo bandiera',
  'ui.reveal': 'Scopri',
  'ui.fill': 'Riempi',
  'ui.mark': 'Segna',
  'ui.move': 'Muovi',
  'ui.wall': 'Muro',
  'ui.placeWall': 'Piazza muro',
  'ui.promote': 'Promuovi',
  'ui.skip': 'Salta',
  'ui.next': 'Avanti',
  'ui.nextRound': 'Round seguente',
  'ui.back': 'Indietro',
  'ui.confirm': 'Conferma',
  'ui.cancel': 'Annulla',
  'ui.on': 'Sì',
  'ui.off': 'No',
  'ui.daily': 'Giornaliera',
  'ui.freePlay': 'Libero',
  'ui.random': 'Casuale',
  'ui.autoPlace': 'Posiziona auto',
  'ui.drop': 'Lascia',
  'ui.hold': 'Tieni',
  'ui.left': 'Sinistra',
  'ui.right': 'Destra',
  'ui.up': 'Su',
  'ui.down': 'Giù',
  'ui.bet': 'Punta',
  'ui.allIn': 'Tutto',
  'ui.clearBet': 'Cancella puntata',
  'ui.rebet': 'Ripunta',
  'ui.score': 'Punti',
  'ui.watch': 'Osserva…',
  'ui.repeat': 'Tocca a te — ripeti!',

  // Common In-Game Settings & Modes
  'ui.difficulty': 'Difficoltà',
  'ui.easy': 'Facile',
  'ui.medium': 'Media',
  'ui.hard': 'Difficile',
  'ui.mode': 'Modalità',
  'ui.vsAi': 'vs. IA',
  'ui.twoPlayers': '2 Giocatori',
  'ui.passAndPlay': 'Passa e gioca',
  'ui.gridSize': 'Dimensione griglia',
  'ui.boardSize': 'Dimensione tavola',
  'ui.targetTile': 'Tessera obiettivo',
  'ui.speed': 'Velocità',
  'ui.slow': 'Lenta',
  'ui.normal': 'Normale',
  'ui.fast': 'Veloce',
  'ui.drawMode': 'Pesca carte',
  'ui.draw1': 'Pesca 1',
  'ui.draw3': 'Pesca 3',
  'ui.suits': 'Semi',
  'ui.suit1': '1 seme',
  'ui.suit2': '2 semi',
  'ui.suit4': '4 semi',
  'ui.showHints': 'Mostra aiuti',
  'ui.showLegalMoves': 'Mostra mosse valide',
  'ui.showConflicts': 'Evidenzia conflitti',
  'ui.highlightMatching': 'Evidenzia cifre uguali',
  'ui.autoClearNotes': 'Pulisci note in automatico',
  'ui.autoCross': 'Barra righe completate',
  'ui.showMistakes': 'Evidenzia errori',
  'ui.chordClick': 'Scopri adiacenti sui numeri',
  'ui.ghostPiece': 'Anteprima pezzo fantasma',
  'ui.wrapWalls': 'Attraversa i bordi',
  'ui.hardMode': 'Modalità difficile',
  'ui.playAs': 'Gioca come',
  'ui.firstPlayer': 'Primo giocatore',
  'ui.dealerHitsSoft17': 'Banco chiama su 17 morbido',
  'ui.allowDuplicates': 'Consenti colori duplicati',
  'ui.discs': 'Dischi',
  'ui.layout': 'Schema',
  'ui.startingLevel': 'Livello iniziale',
  'ui.komi': 'Komi',
  'ui.sound': 'Audio',

  // Sides / Colors / Roles
  'ui.white': 'Bianco',
  'ui.black': 'Nero',
  'ui.red': 'Rosso',
  'ui.blue': 'Blu',
  'ui.yellow': 'Giallo',
  'ui.green': 'Verde',
  'ui.orange': 'Arancione',
  'ui.dark': 'Scuro',
  'ui.light': 'Chiaro',
  'ui.you': 'Tu',
  'ui.ai': 'IA',
  'ui.player1': 'Giocatore 1',
  'ui.player2': 'Giocatore 2',
  'ui.dealer': 'Banco',
  'ui.sente': 'Sente',
  'ui.gote': 'Gote',
  'ui.defenders': 'Difensori',
  'ui.attackers': 'Attaccanti',

  // Status & Win/Loss Banners
  'ui.youWin': 'Hai vinto!',
  'ui.youLost': 'Hai perso',
  'ui.victory': 'Vittoria!',
  'ui.defeat': 'Sconfitta',
  'ui.gameOver': 'Fine partita',
  'ui.draw': 'Pareggio!',
  'ui.stalemate': 'Stallo!',
  'ui.push': 'Pareggio',
  'ui.blackjack': 'Blackjack!',
  'ui.bust': 'Sballato!',
  'ui.inCheck': 'Scacco!',
  'ui.checkmate': 'Scacco matto!',
  'ui.yourTurn': 'Tocca a te',
  'ui.aiThinking': 'IA sta pensando…',
  'ui.aiWins': 'Vince l’IA!',
  'ui.winnerWins': 'Vince {winner}!',
  'ui.turnOf': 'Turno di {player}',
  'ui.puzzleSolved': 'Rompicapo risolto!',
  'ui.levelComplete': 'Livello completato!',
  'ui.newBest': 'Nuovo record!',
  'ui.paused': 'In pausa',
  'ui.tapToStart': 'Tocca o premi Spazio per iniziare',
  'ui.readyToPlay': 'Pronto a giocare',
  'ui.noMovesLeft': 'Nessuna mossa',
  'ui.solvedIn': 'Risolto in {time}',
  'ui.finalScore': 'Punti: {score}',
  'ui.movesCount': '{moves} mosse',
  'ui.choosePromotion': 'Scegli promozione',
  'ui.promoteQuestion': 'Promuovere il pezzo?',
  'ui.yes': 'Sì',
  'ui.no': 'No',
  'ui.placeShips': 'Posiziona le navi',
  'ui.battlePhase': 'Spara nelle acque nemiche',
  'ui.hitResult': 'Colpito!',
  'ui.missResult': 'Acqua',
  'ui.sunkShip': 'Affondato!',
  'ui.enterLetters': 'Inserisci 5 lettere',
  'ui.wordWas': 'La parola era {word}',
};
