import type { Messages } from './en';

export const messages: Messages = {
  // Brand & Hub
  'app.title': 'The Games, Briefly',
  'hub.subtitle': 'Solo una partida rápida · {count} juegos sin conexión · Estadísticas y ajustes compartidos',
  'hub.statsSummary': ' · {wins} victorias / {played} jugadas',
  'hub.footer': '© 2026 simply-random. Todos los derechos reservados.',
  'hub.group.puzzle': 'Puzles — Números y Cuadrículas',
  'hub.group.card': 'Cartas y Solitario — Barajas Clásicas',
  'hub.group.arcade': 'Arcade — Reflejos y Ritmo',
  'hub.group.tabletop': 'Juegos de Mesa — Estrategia contra IA o 2J',
  'hub.group.logic': 'Lógica Rápida — Palabras y Memoria',
  'hub.stat.bestTime': 'Mejor {time} · {wins} victorias',
  'hub.stat.wins': '{wins} victorias',
  'hub.stat.winsStreak': '{wins} victorias · Racha {streak}',
  'hub.stat.bestScore': 'Récord {score}',
  'hub.stat.played': '{played} jugadas',
  'hub.searchPlaceholder': 'Buscar juegos…',
  'hub.searchClear': 'Borrar búsqueda',
  'hub.filter.all': 'Todos',
  'hub.filter.favorites': 'Favoritos',
  'hub.filter.puzzle': 'Puzles',
  'hub.filter.card': 'Cartas',
  'hub.filter.arcade': 'Arcade',
  'hub.filter.tabletop': 'Mesa',
  'hub.filter.logic': 'Lógica',
  'hub.view.compact': 'Vista compacta',
  'hub.view.detailed': 'Vista detallada',
  'hub.random': 'Aleatorio',
  'hub.randomTitle': 'Abrir un juego aleatorio',
  'hub.recent': 'Jugados recientemente',
  'hub.favoriteAdd': 'Fijar en favoritos',
  'hub.favoriteRemove': 'Quitar de favoritos',
  'hub.empty': 'Ningún juego coincide con tu filtro.',
  'hub.emptyFavorites': 'Aún no hay favoritos — pulsa ★ en cualquier juego para fijarlo aquí.',
  'hub.resetFilters': 'Mostrar todos los juegos',

  // Theme & Language
  'theme': 'Tema',
  'theme.auto': 'Auto',
  'theme.light': 'Claro',
  'theme.dark': 'Oscuro',
  'language': 'Idioma',
  'language.auto': 'Auto',

  // GameShell & Modal
  'shell.allGames': 'Todos los juegos',
  'shell.mute': 'Silenciar sonido',
  'shell.unmute': 'Activar sonido',
  'shell.settings': 'Ajustes',
  'shell.howToPlay': 'Cómo jugar',
  'shell.newGame': 'Nueva partida',
  'shell.helpTitle': 'Cómo jugar a {title}',
  'shell.settingsTitle': 'Ajustes de {title}',
  'shell.gameOptions': 'Opciones de juego',
  'shell.appearanceFeedback': 'Apariencia y respuesta',
  'shell.soundEffects': 'Efectos de sonido',
  'shell.haptics': 'Vibración háptica (móvil)',
  'shell.highContrast': 'Colores de alto contraste',
  'modal.close': 'Cerrar',
  'modal.gotIt': 'Entendido',

  // Common HUD Pill Labels
  'pill.Score': 'Puntos',
  'pill.Best': 'Récord',
  'pill.Wins': 'Victorias',
  'pill.Time': 'Tiempo',
  'pill.Moves': 'Movs.',
  'pill.Level': 'Nivel',
  'pill.Lines': 'Líneas',
  'pill.Lives': 'Vidas',
  'pill.Mines': 'Minas',
  'pill.Flags': 'Banderas',
  'pill.Streak': 'Racha',
  'pill.Solved': 'Resueltos',
  'pill.Pairs': 'Parejas',
  'pill.Mistakes': 'Errores',
  'pill.Dark': 'Oscuras',
  'pill.Light': 'Claras',
  'pill.Black': 'Negras',
  'pill.White': 'Blancas',
  'pill.Red': 'Rojo',
  'pill.Yellow': 'Amarillo',
  'pill.Blue': 'Azul',
  'pill.Orange': 'Naranja',
  'pill.You': 'Tú',
  'pill.AI': 'IA',
  'pill.P1': 'J1',
  'pill.P2': 'J2',
  'pill.Turn': 'Turno',
  'pill.Captures': 'Capturas',
  'pill.Pips': 'Puntos',
  'pill.Defenders': 'Defensores',
  'pill.Attackers': 'Atacantes',
  'pill.Stones': 'Piedras',
  'pill.Boxes': 'Cajas',
  'pill.Left': 'Restantes',
  'pill.Target': 'Objetivo',
  'pill.Phase': 'Fase',
  'pill.Board': 'Tablero',
  'pill.Mode': 'Modo',
  'pill.Round': 'Ronda',
  'pill.Bankroll': 'Saldo',
  'pill.Bet': 'Apuesta',
  'pill.Runs': 'Escaleras',
  'pill.Par': 'Par',
  'pill.Pegs': 'Fichas',
  'pill.Optimal': 'Óptimo',
  'pill.Wave': 'Oleada',
  'pill.Walls': 'Muros',
  'pill.Ships': 'Barcos',
  'pill.Rolls': 'Tiradas',
  'pill.Flooded': 'Inundado',
  'pill.Powered': 'Con energía',
  'pill.Hand': 'Mano',
  'pill.Dealer': 'Crupier',
  'pill.Sente': 'Sente',
  'pill.Gote': 'Gote',
  'pill.Foundations': 'Bases',
  'pill.Free': 'Libres',
  'pill.Stock': 'Mazo',

  // 44 Games: Name, Badge, Tagline & Instructions (help)
  'game.2048.name': '2048',
  'game.2048.badge': 'Puzle Deslizante',
  'game.2048.tagline': 'Desliza y combina fichas iguales en un tablero de 4×4 o 5×5 para llegar a 2048 — o mucho más allá.',
  'game.2048.help':
    'Usa las flechas, WASD o desliza el dedo para mover todas las fichas por el tablero.\nCuando chocan dos fichas con el mismo número, se combinan en su suma.\nAlcanza la ficha objetivo (2048 por defecto) para ganar, o sigue jugando en modo infinito.\nUsa Deshacer para retroceder un movimiento, o cambia el tamaño del tablero y el objetivo en Ajustes.',

  'game.minesweeper.name': 'Buscaminas',
  'game.minesweeper.badge': 'Cuadrícula Clásica',
  'game.minesweeper.tagline': 'Descubre casillas seguras, marca minas ocultas y despeja el campo lo más rápido posible.',
  'game.minesweeper.help':
    'Haz clic o toca una casilla para descubrirla; tu primer movimiento siempre es seguro.\nLos números indican cuántas minas rodean esa casilla en las 8 direcciones.\nHaz clic derecho (o activa el modo Bandera) para marcar las minas sospechosas.\nHaz clic en un número descubierto cuyas banderas adyacentes coincidan para revelar las casillas vecinas restantes.',

  'game.sudoku.name': 'Sudoku',
  'game.sudoku.badge': 'Lógica Numérica',
  'game.sudoku.tagline': 'Puzles lógicos 9×9 recién generados con notas a lápiz, alertas de conflictos y pistas.',
  'game.sudoku.help':
    'Rellena cada fila, columna y bloque de 3×3 con los dígitos del 1 al 9 sin repetir.\nSelecciona una casilla y toca un número o pulsa 1–9 en el teclado (Retroceso para borrar).\nActiva el modo Notas para apuntar candidatos posibles en una casilla.\nUsa Pista si te atascas, o ajusta la dificultad y el resaltado de conflictos en Ajustes.',

  'game.nonogram.name': 'Nonograma',
  'game.nonogram.badge': 'Cuadrícula Picross',
  'game.nonogram.tagline': 'Usa las pistas numéricas de filas y columnas para revelar la imagen oculta de píxeles.',
  'game.nonogram.help':
    'Cada pista numérica indica la longitud de un bloque consecutivo de casillas sombreadas en esa fila o columna.\nLos bloques se separan por al menos una casilla vacía.\nToca para rellenar casillas, o cambia al modo Marcar × (o haz clic derecho) para descartar casillas vacías.\nSombrea todas las casillas requeridas para descubrir la imagen oculta.',

  'game.snake.name': 'Snake',
  'game.snake.badge': 'Arcade Retro',
  'game.snake.tagline': 'Guía a la serpiente de neón, come manzanas brillantes y crece sin chocar con paredes ni contigo mismo.',
  'game.snake.help':
    'Dirige a la serpiente con las flechas, WASD, gestos de deslizamiento o la cruceta en pantalla.\nCome manzanas brillantes para sumar puntos y crecer.\nEvita chocar contra tu propia cola — y contra las paredes, salvo que actives el modo sin bordes.\nPersonaliza la velocidad, el tamaño de la cuadrícula y el comportamiento de las paredes en Ajustes.',

  'game.blocks.name': 'Bloques',
  'game.blocks.badge': 'Bloques que Caen',
  'game.blocks.tagline': 'Gira, deja caer y apila tetrominós para completar líneas y acumular bonificaciones por combo.',
  'game.blocks.help':
    'Mueve las piezas a izquierda/derecha con las flechas o A/D, gira con Arriba/W, baja suavemente con Abajo/S y deja caer de golpe con Espacio.\nCompleta filas horizontales enteras para eliminarlas y ganar bonificaciones por combo.\nEliminar varias líneas a la vez otorga más puntos y aumenta la velocidad del nivel.\nActiva o desactiva la sombra de vista previa y elige el nivel inicial en Ajustes.',

  'game.breakout.name': 'Breakout',
  'game.breakout.badge': 'Rompeladrillos',
  'game.breakout.tagline': 'Rebota la pelota con tu paleta, destroza muros de ladrillos de varias filas y sube de nivel.',
  'game.breakout.help':
    'Mueve la paleta con el ratón, arrastrando con el dedo o con las flechas Izquierda/Derecha.\nHaz rebotar la pelota para romper todos los ladrillos; los ladrillos blindados requieren varios golpes.\nGolpear cerca de los bordes de la paleta desvía la pelota con ángulos más pronunciados.\nDespeja todo el muro para avanzar al siguiente nivel antes de perder todas las vidas.',

  'game.connect4.name': 'Conecta 4',
  'game.connect4.badge': 'Mesa con IA',
  'game.connect4.tagline': 'Deja caer fichas en 7 columnas y conecta cuatro en raya antes que tu oponente.',
  'game.connect4.help':
    'Por turnos, deja caer fichas de color en cualquiera de las 7 columnas (haz clic o pulsa las teclas 1–7).\nLas fichas caen hasta la posición más baja disponible en esa columna.\nSé el primero en alinear cuatro de tus fichas en horizontal, vertical o diagonal.\nCambia la dificultad de la IA o juega en modo 2 jugadores en Ajustes.',

  'game.reversi.name': 'Reversi',
  'game.reversi.badge': 'Estrategia IA',
  'game.reversi.tagline': 'Flanquea y voltea las fichas de tu rival para dominar el tablero de 8×8.',
  'game.reversi.help':
    'Coloca una ficha de modo que encierre una o más fichas rivales en línea recta (horizontal, vertical o diagonal).\nTodas las fichas rivales encerradas se voltean a tu color.\nSi no tienes ningún movimiento legal, tu turno pasa automáticamente.\nGana quien tenga más fichas cuando el tablero se llene o ningún jugador pueda mover.',

  'game.checkers.name': 'Damas',
  'game.checkers.badge': 'Tablero Clásico',
  'game.checkers.tagline': 'Salta, encadena capturas múltiples y corona reinas en el clásico tablero de 8×8.',
  'game.checkers.help':
    'Mueve tus piezas en diagonal hacia adelante sobre las casillas oscuras.\nSalta sobre una pieza rival adyacente hacia una casilla vacía para capturarla; las capturas y los saltos encadenados son obligatorios.\nLlega al borde opuesto para coronar una Dama, que puede moverse y saltar hacia adelante y hacia atrás.\nCaptura todas las piezas rivales o déjalas sin movimientos legales para ganar.',

  'game.mancala.name': 'Mancala',
  'game.mancala.badge': 'Hoyos y Piedras',
  'game.mancala.tagline': 'Siembra piedras por los hoyos de Kalah para ganar turnos extra y capturar piedras rivales.',
  'game.mancala.help':
    'Elige uno de tus 6 hoyos para sembrar sus piedras en sentido antihorario, una por hoyo (saltando el almacén rival).\nSi tu última piedra cae en tu propio almacén, ganas un turno extra gratis.\nSi tu última piedra cae en un hoyo vacío de tu lado, capturas esa piedra y todas las del hoyo opuesto.\nCuando los hoyos de un lado quedan vacíos, las piedras restantes pasan a su dueño; gana quien tenga más piedras en su almacén.',

  'game.dotsboxes.name': 'Timbiriche',
  'game.dotsboxes.badge': 'Cuadrícula de Territorio',
  'game.dotsboxes.tagline': 'Traza bordes, cierra cajas para ganar turnos extra y supera a tu rival en finales en cadena.',
  'game.dotsboxes.help':
    'Toca cualquier segmento libre entre dos puntos adyacentes para reclamarlo.\nCompletar el cuarto lado de una caja de 1×1 te la adjudica y te otorga un turno extra inmediato.\nCuidado con las cadenas largas: a veces sacrificar dos cajas te permite quedarte con una cadena mayor.\nGana quien cierre más cajas cuando se hayan trazado todos los bordes.',

  'game.gomoku.name': 'Gomoku',
  'game.gomoku.badge': 'Cinco en Raya',
  'game.gomoku.tagline': 'Coloca piedras en el tablero de madera y compite por conectar cinco en línea.',
  'game.gomoku.help':
    'Las negras juegan primero; colocad piedras por turnos en cualquier intersección vacía.\nCrea tríos y cuartetos abiertos mientras bloqueas las amenazas de tu oponente.\nGana el primer jugador en formar una línea ininterrumpida de cinco o más piedras en horizontal, vertical o diagonal.\nElige entre tableros de 13×13 y 15×15 o el modo 2 jugadores en Ajustes.',

  'game.uttt.name': 'Tres en Raya Definitivo',
  'game.uttt.badge': 'Metaestrategia',
  'game.uttt.tagline': 'Gana tableros 3×3 locales para conquistar el metatablero: cada jugada dirige el siguiente turno rival.',
  'game.uttt.help':
    'El tablero es una metacuadrícula de 3×3 formada por nueve tableros locales de Tres en Raya.\nLa casilla donde juegas envía a tu rival al tablero local correspondiente.\nSi ese tablero objetivo ya está ganado o lleno, tu rival puede jugar en cualquier tablero local abierto.\nGana tres tableros locales en línea en el metatablero para llevarte la partida.',

  'game.chess.name': 'Ajedrez',
  'game.chess.badge': 'IA Reglas Completas',
  'game.chess.tagline': 'La eterna batalla estratégica de 8×8 con reglas completas: enroque, captura al paso y coronación.',
  'game.chess.help':
    'Haz clic en una pieza para ver sus movimientos legales y luego en una casilla resaltada para moverla.\nSe aplican las reglas completas: enroque, captura al paso, coronación de peón, jaque, jaque mate, ahogado y tablas por 50 jugadas o material insuficiente.\nProtege a tu Rey y da jaque mate al Rey rival para ganar.\nElige tu bando, la fuerza de la IA o el modo 2 jugadores en Ajustes.',

  'game.hex.name': 'Hex',
  'game.hex.badge': 'Conexión',
  'game.hex.tagline': 'Conecta tus bordes opuestos del mismo color en una malla hexagonal: los empates son imposibles.',
  'game.hex.help':
    'Colocad piedras de color por turnos en hexágonos vacíos.\nConecta tus dos bordes opuestos del mismo color con una cadena ininterrumpida de piedras para ganar.\nCon la regla del pastel activada, el segundo jugador puede intercambiar bandos en el turno 2 para equilibrar la ventaja inicial.\nHex nunca puede terminar en empate: siempre hay un ganador.',

  'game.go.name': 'Go',
  'game.go.badge': '9×9 – 19×19',
  'game.go.tagline': 'Rodea territorio y captura piedras en tableros de 9×9, 13×13 o el completo de 19×19 en escritorio.',
  'game.go.help':
    'Las negras juegan primero; coloca piedras en las intersecciones para rodear territorio vacío y capturar grupos enemigos.\nUn grupo de piedras sin intersecciones vacías adyacentes (libertades) es capturado y retirado.\nLas jugadas suicidas y la repetición inmediata del tablero (Ko) son ilegales.\nPasa cuando no queden jugadas útiles; dos pases consecutivos terminan la partida y puntúan territorio + piedras (reglas chinas, Komi 6.5).',

  'game.morris.name': 'Molino',
  'game.morris.badge': 'Clásico Milenario',
  'game.morris.tagline': 'Forma molinos de tres en raya para capturar piedras rivales en las fases de colocación, movimiento y vuelo.',
  'game.morris.help':
    'Fase 1 (Colocación): colocad por turnos vuestras 9 piedras en intersecciones vacías.\nFase 2 (Movimiento): desliza piedras por las líneas hacia puntos vacíos adyacentes. Con 3 piedras restantes puedes volar a cualquier punto vacío (si está activado).\nFormar un Molino (3 en raya) te permite retirar una piedra rival que no forme parte de un molino (salvo que todas lo estén).\nReduce a tu rival a 2 piedras o bloquea todos sus movimientos para ganar.',

  'game.backgammon.name': 'Backgammon',
  'game.backgammon.badge': 'Dados y Carrera',
  'game.backgammon.tagline': 'Lanza los dados, golpea fichas aisladas, levanta bloqueos y retira tus 15 fichas primero.',
  'game.backgammon.help':
    'Lanza dos dados y mueve tus fichas hacia tu cuadrante interior; los dobles otorgan cuatro movimientos.\nCaer sobre una ficha rival aislada la envía a la barra; las fichas en la barra deben reingresar primero.\nNo puedes caer en puntas ocupadas por dos o más fichas rivales.\nCuando tus 15 fichas estén en tu cuadrante interior, retíralas del tablero: gana quien saque las 15 primero.',

  'game.hnefatafl.name': 'Hnefatafl',
  'game.hnefatafl.badge': 'Ajedrez Vikingo',
  'game.hnefatafl.tagline': 'Ajedrez vikingo asimétrico: escolta al Rey hasta una esquina segura o rodéalo para capturarlo.',
  'game.hnefatafl.help':
    'Todas las piezas se mueven cualquier número de casillas vacías en línea ortogonal (como una torre de ajedrez); solo el Rey puede aterrizar en el trono central o en las esquinas.\nCaptura piezas normales encerrándolas entre dos tuyas (o entre una pieza y una esquina hostil o el trono vacío).\nLos defensores ganan llevando al Rey a cualquiera de las cuatro esquinas.\nLos atacantes ganan rodeando al Rey por los 4 lados (o por 3 lados más el trono o un borde).',

  'game.wordplay.name': 'Juego de Palabras',
  'game.wordplay.badge': 'Diario y Libre',
  'game.wordplay.tagline': 'Adivina la palabra secreta de 5 letras en 6 intentos con pistas de color por letra.',
  'game.wordplay.help':
    'Escribe una palabra válida de 5 letras y pulsa Intro: tienes 6 intentos.\nVerde significa que la letra está en el lugar correcto; amarillo, que está en la palabra en otra posición; gris, que no aparece.\nJuega la Palabra del Día o cambia al modo Libre ilimitado en Ajustes.\nActiva el Modo Difícil para exigir el uso de todas las pistas reveladas en los intentos siguientes.',

  'game.memory.name': 'Memoria',
  'game.memory.badge': 'Memoria Visual',
  'game.memory.tagline': 'Voltea cartas para encontrar parejas con multiplicadores de combo y el mínimo de movimientos.',
  'game.memory.help':
    'Toca dos cartas boca abajo cualesquiera para voltearlas.\nLas parejas coincidentes permanecen descubiertas y aumentan tu multiplicador de combo.\nLas cartas que no coinciden se vuelven a dar la vuelta tras un breve instante.\nEncuentra todas las parejas en el menor número de movimientos y tiempo posible.',

  // 22 New Games
  'game.klondike.name': 'Solitario Klondike',
  'game.klondike.badge': 'Baraja Clásica',
  'game.klondike.tagline': 'Construye cuatro bases por palo del As al Rey con reglas de robar 1 o robar 3 cartas.',
  'game.klondike.help':
    'Apila cartas en las 7 columnas del tablero en orden descendente alternando colores (rojo sobre negro).\nSube los Ases a las 4 pilas base y construye cada palo del As al Rey.\nToca el mazo para robar 1 o 3 cartas (configurable en Ajustes) y coloca Reyes en columnas vacías.\nToca una carta para seleccionarla y moverla, o usa Autocompletar cuando todas las cartas ocultas estén reveladas.',

  'game.freecell.name': 'Carta Blanca',
  'game.freecell.badge': 'Solitario Abierto',
  'game.freecell.tagline': 'Las 52 cartas boca arriba: usa cuatro celdas libres con estrategia para ordenar cada palo.',
  'game.freecell.help':
    'Las 52 cartas se reparten boca arriba en 8 cascadas; construye las 4 bases del As al Rey por palo.\nApila cartas en el tablero en orden descendente alternando colores.\nUsa las 4 celdas libres como espacios temporales para una sola carta; las celdas y columnas vacías permiten mover pilas ordenadas más grandes.\nCasi cualquier reparto tiene solución si planificas con cuidado.',

  'game.spider.name': 'Solitario Spider',
  'game.spider.badge': '1–4 Palos',
  'game.spider.tagline': 'Forma ocho escaleras completas del Rey al As del mismo palo en diez columnas.',
  'game.spider.help':
    'Construye secuencias descendentes en las 10 columnas; cualquier carta puede ir sobre el valor inmediatamente superior, pero solo los grupos del mismo palo se mueven juntos.\nAl completar una escalera entera del Rey al As de un mismo palo, se retira automáticamente.\nToca el mazo para repartir una carta nueva en cada columna (rellena primero las columnas vacías).\nElige dificultad de 1 palo, 2 palos o 4 palos en Ajustes.',

  'game.blackjack.name': 'Blackjack',
  'game.blackjack.badge': 'Casino 21',
  'game.blackjack.tagline': 'Vence al crupier acercándote a 21 con Pedir, Plantarse, Doblar, Dividir y control de saldo.',
  'game.blackjack.help':
    'Haz una apuesta y pulsa Repartir para recibir dos cartas frente a la carta visible del crupier.\nLas cartas numéricas valen su número, las figuras valen 10 y los Ases valen 1 u 11.\nPulsa Pedir para otra carta, Plantarse para mantener tu mano, Doblar para duplicar tu apuesta por una última carta o Dividir parejas iguales.\nSupera al crupier sin pasarte de 21; un Blackjack natural paga 3:2.',

  'game.mahjong.name': 'Mahjong Solitario',
  'game.mahjong.badge': 'Emparejar Fichas',
  'game.mahjong.tagline': 'Despeja pirámides de fichas emparejando piezas libres idénticas en diseños clásicos.',
  'game.mahjong.help':
    'Selecciona dos fichas libres idénticas para retirarlas del tablero.\nUna ficha está libre si no tiene ninguna encima y al menos su lado izquierdo o derecho está despejado.\nLas Estaciones combinan entre sí y las Flores combinan con cualquier otra Flor.\nUsa Pista o Barajar si te atascas, y cambia entre los diseños Tortuga, Pirámide y Arena en Ajustes.',

  'game.mastermind.name': 'Mastermind',
  'game.mastermind.badge': 'Descifrador',
  'game.mastermind.tagline': 'Descifra el código secreto de colores con pistas de posición exacta y desplazada.',
  'game.mastermind.help':
    'Elige colores de la paleta (o pulsa las teclas 1–8) para llenar una fila y pulsa Enviar.\nCada clavija negra indica un color correcto en la posición correcta; cada clavija blanca indica un color correcto en otra posición.\nDeduce el código secreto exacto antes de quedarte sin intentos.\nAjusta la longitud del código, la cantidad de colores y la regla de repetidos en Ajustes.',

  'game.fifteen.name': 'Juego del 15',
  'game.fifteen.badge': 'Fichas Deslizantes',
  'game.fifteen.tagline': 'Desliza fichas numeradas en orden sobre tableros de 3×3, 4×4 o 5×5 con solución garantizada.',
  'game.fifteen.help':
    'Haz clic en cualquier ficha de la misma fila o columna que el hueco vacío para deslizarla (o usa las flechas / WASD).\nOrdena todas las fichas de forma ascendente desde arriba a la izquierda dejando el hueco abajo a la derecha.\nCada mezcla tiene solución matemáticamente garantizada.\nPrueba tableros de 3×3, 4×4 o 5×5 en Ajustes y supera tu mejor tiempo.',

  'game.lightsout.name': 'Luces Fuera',
  'game.lightsout.badge': 'Cuadrícula de Interruptores',
  'game.lightsout.tagline': 'Apaga todas las casillas iluminadas sabiendo que cada toque también invierte a sus vecinas.',
  'game.lightsout.help':
    'Toca cualquier casilla para alternar su luz junto con la de sus vecinas ortogonales (arriba, abajo, izquierda y derecha).\nApaga absolutamente todas las luces para resolver el puzle.\nCada tablero generado tiene solución garantizada: intenta igualar o superar el número de movimientos Par.\nUsa Pista si necesitas una ayuda, o cambia entre cuadrículas de 4×4, 5×5 y 6×6 en Ajustes.',

  'game.kenken.name': 'KenKen',
  'game.kenken.badge': 'Calcudoku',
  'game.kenken.tagline': 'Rellena la cuadrícula con dígitos únicos por fila y columna que cumplan cada jaula aritmética.',
  'game.kenken.help':
    'Rellena cada fila y columna con dígitos del 1 al N sin repetir.\nCada jaula delimitada en trazo grueso muestra un objetivo y un operador (+, −, ×, ÷) que sus dígitos deben producir.\nLos dígitos pueden repetirse dentro de una jaula siempre que no se repitan en la misma fila o columna.\nUsa el modo Notas para candidatos, Pista si te atascas, y elige 4×4, 5×5 o 6×6 en Ajustes.',

  'game.floodit.name': 'Flood-It',
  'game.floodit.badge': 'Inundación de Color',
  'game.floodit.tagline': 'Unifica toda la cuadrícula en un solo color desde la esquina superior izquierda dentro del límite de movimientos.',
  'game.floodit.help':
    'Tu región inundada comienza en la esquina superior izquierda.\nElige una muestra de color (o toca una casilla de ese color) para teñir tu región y absorber las casillas adyacentes del mismo color.\nCubre todo el tablero con un único color antes de quedarte sin movimientos.\nElige tableros de 10×10, 14×14 o 18×18 en Ajustes.',

  'game.pegsolitaire.name': 'Senku',
  'game.pegsolitaire.badge': 'Puzle de Saltos',
  'game.pegsolitaire.tagline': 'Salta fichas en línea recta sobre sus vecinas hasta dejar una sola ficha en el tablero.',
  'game.pegsolitaire.help':
    'Selecciona una ficha y salta ortogonalmente sobre una ficha adyacente hasta un hueco vacío a dos espacios.\nLa ficha saltada se retira del tablero.\nSigue saltando hasta que quede una sola ficha: terminar con ella en el hueco central es una victoria perfecta.\nAlterna entre el tablero Inglés (33 huecos) y el Europeo (37 huecos) en Ajustes.',

  'game.pipes.name': 'Tuberías',
  'game.pipes.badge': 'Red de Conexiones',
  'game.pipes.tagline': 'Gira piezas de tubería para llevar energía a todos los nodos desde la fuente central sin fugas.',
  'game.pipes.help':
    'Haz clic o toca cualquier pieza para girarla 90° en sentido horario; haz clic derecho para bloquearla en su sitio.\nLas tuberías conectadas se iluminan al instante desde la fuente central brillante.\nGira las piezas hasta que todas las tuberías del tablero reciban energía sin cabos sueltos.\nElige cuadrículas de 5×5, 7×7 o 9×9 en Ajustes.',

  'game.hanoi.name': 'Torres de Hanói',
  'game.hanoi.badge': 'Lógica Clásica',
  'game.hanoi.tagline': 'Traslada toda la pila de discos a la varilla derecha en el menor número de movimientos posible.',
  'game.hanoi.help':
    'Toca una varilla de origen y luego una de destino (o pulsa las teclas 1, 2, 3) para mover el disco superior.\nSolo puedes mover un disco a la vez y nunca puedes colocar un disco más grande sobre uno más pequeño.\nTraslada la torre completa a la varilla derecha para ganar.\nIntenta lograr el número óptimo de movimientos (2ⁿ − 1) y ajusta la cantidad de discos (3–8) en Ajustes.',

  'game.pong.name': 'Pong',
  'game.pong.badge': 'Duelo Arcade',
  'game.pong.tagline': 'Devuelve la pelota más allá de tu rival en partidas de 1J contra la IA o 2 jugadores en local.',
  'game.pong.help':
    'Mueve tu paleta con W/S, las flechas Arriba/Abajo o arrastrando directamente sobre el lienzo.\nGolpea la pelota cerca de los extremos de tu paleta para lanzar tiros con ángulos más cerrados.\nAnota puntos cada vez que tu rival deje pasar la pelota.\nAlterna entre 1J contra IA y 2J local, o ajusta la velocidad y puntuación ganadora en Ajustes.',

  'game.invaders.name': 'Invasores del Espacio',
  'game.invaders.badge': 'Disparos Retro',
  'game.invaders.tagline': 'Defiende la Tierra de oleadas alienígenas, cúbrete tras los búnkeres y derriba ovnis.',
  'game.invaders.help':
    'Mueve tu cañón láser con las flechas Izquierda/Derecha (o A/D) y dispara con Espacio, o usa los controles táctiles.\nDestruye todas las filas de alienígenas antes de que alcancen tus búnkeres; marchan más rápido cuanto menos quedan.\nCúbrete detrás de los 4 escudos destructibles y derriba los ovnis para ganar puntos extra.\nDespeja una oleada para avanzar y buscar un nuevo récord.',

  'game.asteroids.name': 'Asteroides',
  'game.asteroids.badge': 'Espacio Vectorial',
  'game.asteroids.tagline': 'Gira, propúlsate y pulveriza rocas espaciales que se dividen en un espacio continuo.',
  'game.asteroids.help':
    'Gira tu nave con Izquierda/Derecha (A/D), propúlsate con Arriba (W), dispara láseres con Espacio y usa el hiperespacio con H.\nLos asteroides grandes se dividen en medianos y pequeños antes de desaparecer.\nTu nave y tus disparos atraviesan los bordes de la pantalla apareciendo por el lado opuesto.\nDestruye todos los asteroides para pasar a la siguiente oleada sin perder tus 3 vidas.',

  'game.simon.name': 'Simón Dice',
  'game.simon.badge': 'Memoria Sonora',
  'game.simon.tagline': 'Observa y escucha la secuencia creciente de luces y tonos y repítela sin fallos.',
  'game.simon.help':
    'Pulsa Iniciar y observa cómo se iluminan los paneles de colores con sus tonos musicales.\nRepite la secuencia exacta tocando los paneles o pulsando las teclas 1–4 (o Q/W/A/S).\nCada ronda añade un paso más a la secuencia.\nActiva la velocidad Rápida o el Modo Estricto (reinicio ante cualquier error) en Ajustes.',

  'game.yahtzee.name': 'Yahtzee',
  'game.yahtzee.badge': 'Hoja de Dados',
  'game.yahtzee.tagline': 'Lanza cinco dados, reserva los mejores y completa las 13 categorías para lograr la máxima puntuación.',
  'game.yahtzee.help':
    'Lanza hasta 3 veces por turno; toca cualquier dado entre tiradas para retenerlo o liberarlo.\nElige una categoría disponible en la hoja para fijar tus puntos (las vistas previas muestran cada opción).\nConsigue 63 o más en la sección superior para ganar un bono de 35 puntos; los Yahtzee adicionales suman +100 puntos.\nJuega en solitario para batir tu récord o en modo 2 jugadores en Ajustes.',

  'game.battleship.name': 'Hundir la Flota',
  'game.battleship.badge': 'Táctica Naval',
  'game.battleship.tagline': 'Despliega tu flota de 5 barcos en una cuadrícula de 10×10 y hunde primero la armada enemiga.',
  'game.battleship.help':
    'Coloca tus 5 barcos manualmente en tu cuadrícula (haz clic para situarlos y alterna Rotar H/V) o pulsa Colocar auto.\nPulsa Iniciar batalla y haz clic en las casillas de Aguas enemigas para disparar.\nEl rojo marca un impacto y el blanco agua; hunde los 5 barcos enemigos antes de que hundan los tuyos.\nAjusta la dificultad de la IA (Fácil, Media, Difícil) en Ajustes.',

  'game.quoridor.name': 'Quoridor',
  'game.quoridor.badge': 'Carrera de Laberinto',
  'game.quoridor.tagline': 'Lleva tu peón al borde opuesto mientras colocas muros para desviar a tu rival.',
  'game.quoridor.help':
    'En tu turno, mueve tu peón 1 casilla en dirección ortogonal (saltando sobre un rival adyacente) O coloca un muro.\nDispones de 10 muros; alterna entre los controles Mover, Muro horizontal y Muro vertical.\nLos muros nunca pueden cerrar por completo el camino de un jugador hacia su fila objetivo.\nGana el primer peón en alcanzar cualquier casilla del borde opuesto.',

  'game.xiangqi.name': 'Xiangqi',
  'game.xiangqi.badge': 'Ajedrez Chino',
  'game.xiangqi.tagline': 'Clásico ajedrez chino de 9×10 con el Río, los Palacios, los Cañones y el General Volador.',
  'game.xiangqi.help':
    'Las rojas mueven primero; las piezas se colocan en las intersecciones. El General y los Consejeros permanecen en el Palacio de 3×3 y los Generales nunca pueden enfrentarse sin piezas entre ellos.\nLos Elefantes avanzan 2 puntos en diagonal (se bloquean si el punto medio está ocupado) y no cruzan el Río; los Caballos mueven en L salvo que estén bloqueados.\nLos Cañones mueven como Carros pero necesitan saltar exactamente una pieza para capturar; los Soldados ganan movimiento lateral al cruzar el Río.\nDa jaque mate o ahoga al General rival para ganar. Activa etiquetas en inglés en Ajustes.',

  'game.shogi.name': 'Shogi',
  'game.shogi.badge': 'Ajedrez Japonés',
  'game.shogi.tagline': 'Ajedrez japonés completo de 9×9 con promociones y captura/reintroducción de piezas en mano.',
  'game.shogi.help':
    'Sente (abajo) mueve primero; las piezas apuntan hacia la dirección en la que avanzan.\nEntrar, moverse dentro o salir de las últimas 3 filas del rival permite promocionar la mayoría de las piezas para fortalecer su movimiento.\nLas piezas enemigas capturadas pasan a tu Mano (Komadai) y pueden reintroducirse en casi cualquier casilla vacía en tu turno (sin dos peones sin promocionar en la misma columna).\nDa jaque mate al Rey rival para ganar. Activa etiquetas en inglés en Ajustes.',

  // 44 Games: Hub Card Highlights (3 bullets separated by \n)
  'game.2048.highlights':
    'Tableros 4×4 y 5×5 · Ficha objetivo personalizable\nFlechas del teclado, WASD y gestos táctiles\nDeshacer 1 paso y modo infinito',
  'game.minesweeper.highlights':
    'Tableros de 9×9, 12×12 y 16×16\nEl primer clic siempre es seguro\nToque para bandera y apertura rápida',
  'game.sudoku.highlights':
    'Generador Fácil, Medio y Difícil\nLimpieza auto de notas y alertas de conflicto\nTeclado y panel numérico táctil',
  'game.nonogram.highlights':
    'Cuadrículas generadas de 5×5, 8×8 y 10×10\nTachado automático de líneas completas\nModo Rellenar / Marcar × y revisión de errores',
  'game.snake.highlights':
    'Velocidades Relajada, Normal y Rápida\nMuros o bordes continuos · 3 tamaños\nDeslizar, cruceta y controles de teclado',
  'game.blocks.highlights':
    'Pieza fantasma opcional y cola de siguientes\nNivel inicial personalizable (1–8)\nCaída rápida, giros en pared y barra táctil',
  'game.breakout.highlights':
    'Velocidad de bola, paleta y vidas a medida\nCanvas fluido a 60 fps + ladrillos blindados\nControles por arrastre, ratón y teclado',
  'game.connect4.highlights':
    'IA minimax Fácil, Media y Difícil\n2 jugadores local + deshacer jugada\nClic/toque en columnas o teclas 1–7',
  'game.reversi.highlights':
    'IA posicional (Fácil / Media / Difícil)\nModo 2 jugadores local + pistas de jugada\nPaso automático y estrategia de esquinas',
  'game.checkers.highlights':
    'Capturas múltiples obligatorias y coronación\nIA alfa-beta Fácil, Media y Difícil\nModo 2 jugadores local + deshacer jugada',
  'game.mancala.highlights':
    '3, 4 o 5 piedras por hoyo\nTurnos extra y capturas del hoyo opuesto\nIA minimax + modo 2 jugadores local',
  'game.dotsboxes.highlights':
    'Cuadrículas de 4×4, 5×5 y 6×6 cajas\nIA táctica en cadenas + modo 2 jugadores\nZonas táctiles precisas y turnos extra',
  'game.gomoku.highlights':
    'Tableros 13×13 y 15×15 con puntos estrella\nIA evaluadora de amenazas + 2 jugadores\nResaltado de línea ganadora y deshacer',
  'game.uttt.highlights':
    'Resaltado del subtablero activo\nIA alfa-beta + modo 2 jugadores\nDuelos tácticos rápidos de 2 minutos',
  'game.chess.highlights':
    'Juega con Blancas o Negras vs. IA o 2J\nEnroque, al paso y selector de coronación\nAlertas de jaque, capturas y deshacer',
  'game.hex.highlights':
    'Tableros rómbicos de 7×7, 9×9 y 11×11\nRegla del pastel opcional (cambio en turno 2)\nIA de ruta más corta + camino ganador',
  'game.go.highlights':
    '9×9, 13×13 y 19×19 completo en escritorio\nCapturas, regla Ko y puntuación china\nPiedra fantasma al pasar, pasar y deshacer',
  'game.morris.highlights':
    'Tablero SVG concéntrico de 24 puntos\nColocar, deslizar y fase de vuelo opcional\nReglas de molino + IA y 2 jugadores',
  'game.backgammon.highlights':
    'Tablero de 24 puntas, barra y retirada\nConteo de pips en vivo y destinos marcados\nIA heurística multijugada + 2 jugadores',
  'game.hnefatafl.highlights':
    'Tableros Brandubh 7×7 y Tablut 9×9\nJuega Defensores o Atacantes vs. IA\nCapturas por flanqueo y escape por esquina',
  'game.wordplay.highlights':
    'Palabra diaria + Juego libre ilimitado\nModo Difícil y colores de alto contraste\nRegistra rachas y palabras resueltas',
  'game.memory.highlights':
    'Tableros 4×4 Relajado y 6×4 Desafío\nTiempo de vista previa personalizable\nPuntuación por rachas y cronómetro',
  'game.klondike.highlights':
    'Modos Robar 1 y Robar 3 del mazo\nTocar para mover, deshacer y autocompletar\nContador de jugadas y mejor tiempo',
  'game.freecell.highlights':
    'Soporte de supermovimiento de varias cartas\nSubida segura automática y deshacer\nLas 52 cartas visibles desde el turno 1',
  'game.spider.highlights':
    'Dificultades de 1, 2 y 4 palos\nRetiro automático de escaleras K→A\nHistorial completo de deshacer y puntuación',
  'game.blackjack.highlights':
    'Zapato de 6 barajas · Pago natural 3:2\nPedir, Plantarse, Doblar y Dividir\nApuestas con fichas y recarga gratuita',
  'game.mahjong.highlights':
    'Diseños Tortuga, Pirámide y Arena\nRepartos siempre resolubles + Pista\nDetección de bloqueo y Mezclar',
  'game.fifteen.highlights':
    'Mezclas resolubles de 3×3, 4×4 y 5×5\nDeslizamiento múltiple en fila/columna + flechas\nContador de jugadas y mejor tiempo',
  'game.lightsout.highlights':
    'Tableros resolubles de 4×4, 5×5 y 6×6\nObjetivo Par exacto y Pista en vivo\nReiniciar tablero o generar puzle nuevo',
  'game.kenken.highlights':
    'Generador de cajas de 4×4, 5×5 y 6×6\nNotas a lápiz, conflictos y revisión de cajas\nEntrada por teclado, Pista y cronómetro',
  'game.floodit.highlights':
    'Cuadrículas de color de 10×10, 14×14 y 18×18\nToca colores o celdas del tablero + Deshacer\n% inundado en vivo y límite de jugadas',
  'game.pegsolitaire.highlights':
    'Tableros Inglés (33) y Europeo (37)\nDestinos de salto marcados y salto automático\nHistorial de deshacer y victoria en el centro',
  'game.pipes.highlights':
    'Redes de 5×5, 7×7 y 9×9 sin ciclos\nFlujo de energía luminoso en tiempo real\nClic derecho para fijar piezas resueltas',
  'game.mastermind.highlights':
    'Códigos de 4 o 5 fichas · 6 u 8 colores\nOpción de duplicados y etiquetas numéricas\nPaleta táctil + soporte de teclado 1–8',
  'game.hanoi.highlights':
    'De 3 a 8 discos · Meta óptima 2ⁿ−1\nToca los postes o pulsa las teclas 1, 2, 3\nDeshacer ilimitado y discos de colores vivos',
  'game.pong.highlights':
    '1J vs. IA (3 niveles) y 2J local\nEfecto de ángulo y velocidad personalizable\nTeclado + arrastre táctil o de ratón',
  'game.invaders.highlights':
    'Oleadas de 5×11 alienígenas pixelados\n4 escudos destructibles y ovnis de bonificación\nRitmo creciente + controles táctiles',
  'game.asteroids.highlights':
    'Propulsión 360°, inercia y bordes continuos\nRocas divididas: Grande → Mediana → Pequeña\nSalto al hiperespacio + botones móviles',
  'game.simon.highlights':
    'Botones musicales sintetizados con Web Audio\nVelocidad Normal y Rápida + Modo Estricto\nToque o teclas 1–4 / Q-W-A-S',
  'game.yahtzee.highlights':
    'Hoja completa de 13 categorías + bonos\nVista previa en vivo de puntos posibles\nRécord en solitario o 2J local',
  'game.battleship.highlights':
    'Rotar/colocar manual o Colocación auto\nIA de caza y objetivo (3 niveles)\nVista lado a lado en PC y pestañas en móvil',
  'game.quoridor.highlights':
    'Tablero 9×9 · 10 muros por jugador\nValidación BFS de rutas libres y saltos\nIA de ruta más corta + 2J local y Deshacer',
  'game.xiangqi.highlights':
    'Reglas completas: Río, Palacios y Cañones\nCaracteres Hanzi + opción en inglés\nIA alfa-beta (3 niveles) y 2J local',
  'game.shogi.highlights':
    'Promociones y reintroducción desde Komadai\nReglas Nifu y jaque mate + Kanji/EN\nIA alfa-beta (3 niveles) y 2J local',

  // Extra HUD Pills
  'pill.Grid': 'Cuadrícula',
  'pill.Hints': 'Pistas',

  // Sound Volume
  'shell.soundOff': 'Apagado',
  'shell.soundSoft': 'Suave',
  'shell.soundNormal': 'Normal',

  // Daily Challenges
  'daily.hubTitle': 'Desafíos de hoy',
  'daily.streakBadge': 'Racha de {count} días',
  'daily.done': 'Completado',
  'daily.play': 'Jugar diario',
  'daily.activeBanner': 'Desafío diario · {date}',
  'daily.completedBanner': 'Desafío diario completado · {date}',

  // Stats & Backup
  'stats.button': 'Estadísticas',
  'stats.openTitle': 'Estadísticas y respaldo',
  'stats.modalTitle': 'Estadísticas y copia de seguridad',
  'stats.played': 'Jugadas',
  'stats.wins': 'Victorias',
  'stats.winRate': '% Victorias',
  'stats.bestStreak': 'Mejor racha',
  'stats.dailyStreak': 'Racha diaria',
  'stats.gamesTried': 'Juegos probados',
  'stats.perGame': 'Desglose por juego',
  'stats.empty': 'Juega cualquier partida para empezar a registrar tus estadísticas.',
  'stats.backupTitle': 'Copia y restauración',
  'stats.backupDesc': 'Exporta tus estadísticas, rachas diarias, favoritos y ajustes en JSON, o restaura una copia anterior.',
  'stats.export': 'Exportar JSON',
  'stats.import': 'Importar JSON',
  'stats.reset': 'Restablecer',
  'stats.confirmReset': 'Confirmar borrado',
  'stats.exportDone': 'Copia JSON descargada.',
  'stats.importDone': 'Restaurados {games} registros y {days} días de desafío diario.',
  'stats.importError': 'Archivo no válido. Elige una copia JSON válida.',
  'stats.resetDone': 'Todas las estadísticas y rachas borradas.',

  // Common In-Game Controls & Actions
  'ui.undo': 'Deshacer',
  'ui.hint': 'Pista',
  'ui.notes': 'Notas',
  'ui.notesOn': 'Notas: Sí',
  'ui.notesOff': 'Notas: No',
  'ui.erase': 'Borrar',
  'ui.clear': 'Limpiar',
  'ui.reset': 'Reiniciar',
  'ui.restart': 'Reiniciar',
  'ui.newGame': 'Nueva partida',
  'ui.newDeal': 'Nuevo reparto',
  'ui.playAgain': 'Jugar de nuevo',
  'ui.keepPlaying': 'Seguir jugando',
  'ui.continue': 'Continuar',
  'ui.start': 'Iniciar',
  'ui.startGame': 'Iniciar partida',
  'ui.pause': 'Pausa',
  'ui.resume': 'Reanudar',
  'ui.pass': 'Pasar',
  'ui.resign': 'Rendirse',
  'ui.deal': 'Repartir',
  'ui.hit': 'Pedir',
  'ui.stand': 'Plantarse',
  'ui.double': 'Doblar',
  'ui.split': 'Dividir',
  'ui.roll': 'Tirar',
  'ui.rollDice': 'Tirar dados',
  'ui.autoComplete': 'Autocompletar',
  'ui.rotate': 'Rotar',
  'ui.shuffle': 'Mezclar',
  'ui.check': 'Comprobar',
  'ui.submit': 'Enviar',
  'ui.fire': 'Disparar',
  'ui.ready': 'Listo',
  'ui.flag': 'Bandera',
  'ui.flagMode': 'Modo bandera',
  'ui.reveal': 'Revelar',
  'ui.fill': 'Rellenar',
  'ui.mark': 'Marcar',
  'ui.move': 'Mover',
  'ui.wall': 'Muro',
  'ui.placeWall': 'Colocar muro',
  'ui.promote': 'Promocionar',
  'ui.skip': 'Omitir',
  'ui.next': 'Siguiente',
  'ui.nextRound': 'Siguiente ronda',
  'ui.back': 'Atrás',
  'ui.confirm': 'Confirmar',
  'ui.cancel': 'Cancelar',
  'ui.on': 'Sí',
  'ui.off': 'No',
  'ui.daily': 'Diario',
  'ui.freePlay': 'Libre',
  'ui.random': 'Aleatorio',
  'ui.autoPlace': 'Auto-colocar',
  'ui.drop': 'Soltar',
  'ui.hold': 'Guardar',
  'ui.left': 'Izquierda',
  'ui.right': 'Derecha',
  'ui.up': 'Arriba',
  'ui.down': 'Abajo',
  'ui.bet': 'Apostar',
  'ui.allIn': 'Todo',
  'ui.clearBet': 'Borrar apuesta',
  'ui.rebet': 'Repetir apuesta',
  'ui.score': 'Puntos',
  'ui.watch': 'Observa…',
  'ui.repeat': 'Tu turno — ¡repite!',

  // Common In-Game Settings & Modes
  'ui.difficulty': 'Dificultad',
  'ui.easy': 'Fácil',
  'ui.medium': 'Medio',
  'ui.hard': 'Difícil',
  'ui.mode': 'Modo',
  'ui.vsAi': 'vs. IA',
  'ui.twoPlayers': '2 Jugadores',
  'ui.passAndPlay': 'Pasar y jugar',
  'ui.gridSize': 'Tamaño de cuadrícula',
  'ui.boardSize': 'Tamaño de tablero',
  'ui.targetTile': 'Ficha objetivo',
  'ui.speed': 'Velocidad',
  'ui.slow': 'Lenta',
  'ui.normal': 'Normal',
  'ui.fast': 'Rápida',
  'ui.drawMode': 'Modo de robo',
  'ui.draw1': 'Robar 1',
  'ui.draw3': 'Robar 3',
  'ui.suits': 'Palos',
  'ui.suit1': '1 palo',
  'ui.suit2': '2 palos',
  'ui.suit4': '4 palos',
  'ui.showHints': 'Mostrar pistas',
  'ui.showLegalMoves': 'Mostrar jugadas legales',
  'ui.showConflicts': 'Resaltar conflictos',
  'ui.highlightMatching': 'Resaltar números iguales',
  'ui.autoClearNotes': 'Limpiar notas automáticamente',
  'ui.autoCross': 'Tachar líneas completadas',
  'ui.showMistakes': 'Resaltar errores',
  'ui.chordClick': 'Revelado rápido en números',
  'ui.ghostPiece': 'Vista previa fantasma',
  'ui.wrapWalls': 'Atravesar bordes',
  'ui.hardMode': 'Modo difícil',
  'ui.playAs': 'Jugar como',
  'ui.firstPlayer': 'Primer jugador',
  'ui.dealerHitsSoft17': 'Crupier pide en 17 blando',
  'ui.allowDuplicates': 'Permitir colores duplicados',
  'ui.discs': 'Discos',
  'ui.layout': 'Diseño',
  'ui.startingLevel': 'Nivel inicial',
  'ui.komi': 'Komi',
  'ui.sound': 'Sonido',

  // Sides / Colors / Roles
  'ui.white': 'Blancas',
  'ui.black': 'Negras',
  'ui.red': 'Rojo',
  'ui.blue': 'Azul',
  'ui.yellow': 'Amarillo',
  'ui.green': 'Verde',
  'ui.orange': 'Naranja',
  'ui.dark': 'Oscuras',
  'ui.light': 'Claras',
  'ui.you': 'Tú',
  'ui.ai': 'IA',
  'ui.player1': 'Jugador 1',
  'ui.player2': 'Jugador 2',
  'ui.dealer': 'Crupier',
  'ui.sente': 'Sente',
  'ui.gote': 'Gote',
  'ui.defenders': 'Defensores',
  'ui.attackers': 'Atacantes',

  // Status & Win/Loss Banners
  'ui.youWin': '¡Ganaste!',
  'ui.youLost': 'Perdiste',
  'ui.victory': '¡Victoria!',
  'ui.defeat': 'Derrota',
  'ui.gameOver': 'Fin de la partida',
  'ui.draw': '¡Empate!',
  'ui.stalemate': '¡Ahogado!',
  'ui.push': 'Empate',
  'ui.blackjack': '¡Blackjack!',
  'ui.bust': '¡Te pasaste!',
  'ui.inCheck': '¡Jaque!',
  'ui.checkmate': '¡Jaque mate!',
  'ui.yourTurn': 'Tu turno',
  'ui.aiThinking': 'La IA está pensando…',
  'ui.aiWins': '¡Gana la IA!',
  'ui.winnerWins': '¡Gana {winner}!',
  'ui.turnOf': 'Turno de {player}',
  'ui.puzzleSolved': '¡Puzle resuelto!',
  'ui.levelComplete': '¡Nivel completado!',
  'ui.newBest': '¡Nuevo récord!',
  'ui.paused': 'En pausa',
  'ui.tapToStart': 'Toca o pulsa Espacio para iniciar',
  'ui.readyToPlay': 'Listo para jugar',
  'ui.noMovesLeft': 'Sin jugadas',
  'ui.solvedIn': 'Resuelto en {time}',
  'ui.finalScore': 'Puntos: {score}',
  'ui.movesCount': '{moves} jugadas',
  'ui.choosePromotion': 'Elige promoción',
  'ui.promoteQuestion': '¿Promocionar pieza?',
  'ui.yes': 'Sí',
  'ui.no': 'No',
  'ui.placeShips': 'Coloca tus barcos',
  'ui.battlePhase': 'Dispara en aguas enemigas',
  'ui.hitResult': '¡Tocado!',
  'ui.missResult': 'Agua',
  'ui.sunkShip': '¡Hundido!',
  'ui.enterLetters': 'Introduce 5 letras',
  'ui.wordWas': 'La palabra era {word}',
};
