import type { Messages } from './en';

export const messages: Messages = {
  // Brand & Hub
  'app.title': 'The Games, Briefly',
  'hub.subtitle': 'Solo una partida rápida · {count} juegos sin conexión · Estadísticas y ajustes compartidos',
  'hub.statsSummary': ' · {wins} victorias / {played} jugadas',
  'hub.footer': '© 2026 simply-random · The Games, Briefly · Colección de juegos PWA 100 % local',
  'hub.group.puzzle': 'Puzles — Números y Cuadrículas',
  'hub.group.arcade': 'Arcade — Reflejos y Ritmo',
  'hub.group.tabletop': 'Juegos de Mesa — Estrategia contra IA o 2J',
  'hub.group.logic': 'Lógica Rápida — Palabras y Memoria',
  'hub.stat.bestTime': 'Mejor {time} · {wins} victorias',
  'hub.stat.wins': '{wins} victorias',
  'hub.stat.winsStreak': '{wins} victorias · Racha {streak}',
  'hub.stat.bestScore': 'Récord {score}',
  'hub.stat.played': '{played} jugadas',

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

  // 22 Games: Name, Badge, Tagline
  'game.2048.name': '2048',
  'game.2048.badge': 'Puzle Deslizante',
  'game.2048.tagline': 'Desliza y combina fichas iguales en un tablero de 4×4 o 5×5 para llegar a 2048 — o mucho más allá.',

  'game.minesweeper.name': 'Buscaminas',
  'game.minesweeper.badge': 'Cuadrícula Clásica',
  'game.minesweeper.tagline': 'Descubre casillas seguras, marca minas ocultas y despeja el campo lo más rápido posible.',

  'game.sudoku.name': 'Sudoku',
  'game.sudoku.badge': 'Lógica Numérica',
  'game.sudoku.tagline': 'Puzles lógicos 9×9 recién generados con notas a lápiz, alertas de conflictos y pistas.',

  'game.nonogram.name': 'Nonograma',
  'game.nonogram.badge': 'Cuadrícula Picross',
  'game.nonogram.tagline': 'Usa las pistas numéricas de filas y columnas para revelar la imagen oculta de píxeles.',

  'game.snake.name': 'Snake',
  'game.snake.badge': 'Arcade Retro',
  'game.snake.tagline': 'Guía a la serpiente de neón, come manzanas brillantes y crece sin chocar con paredes ni contigo mismo.',

  'game.blocks.name': 'Bloques',
  'game.blocks.badge': 'Bloques que Caen',
  'game.blocks.tagline': 'Gira, deja caer y apila tetrominós para completar líneas y acumular bonificaciones por combo.',

  'game.breakout.name': 'Breakout',
  'game.breakout.badge': 'Rompeladrillos',
  'game.breakout.tagline': 'Rebota la pelota con tu paleta, destroza muros de ladrillos de varias filas y sube de nivel.',

  'game.connect4.name': 'Conecta 4',
  'game.connect4.badge': 'Mesa con IA',
  'game.connect4.tagline': 'Deja caer fichas en 7 columnas y conecta cuatro en raya antes que tu oponente.',

  'game.reversi.name': 'Reversi',
  'game.reversi.badge': 'Estrategia IA',
  'game.reversi.tagline': 'Flanquea y voltea las fichas de tu rival para dominar el tablero de 8×8.',

  'game.checkers.name': 'Damas',
  'game.checkers.badge': 'Tablero Clásico',
  'game.checkers.tagline': 'Salta, encadena capturas múltiples y corona reinas en el clásico tablero de 8×8.',

  'game.mancala.name': 'Mancala',
  'game.mancala.badge': 'Hoyos y Piedras',
  'game.mancala.tagline': 'Siembra piedras por los hoyos de Kalah para ganar turnos extra y capturar piedras rivales.',

  'game.dotsboxes.name': 'Timbiriche',
  'game.dotsboxes.badge': 'Cuadrícula de Territorio',
  'game.dotsboxes.tagline': 'Traza bordes, cierra cajas para ganar turnos extra y supera a tu rival en finales en cadena.',

  'game.gomoku.name': 'Gomoku',
  'game.gomoku.badge': 'Cinco en Raya',
  'game.gomoku.tagline': 'Coloca piedras en el tablero de madera y compite por conectar cinco en línea.',

  'game.uttt.name': 'Tres en Raya Definitivo',
  'game.uttt.badge': 'Metaestrategia',
  'game.uttt.tagline': 'Gana tableros 3×3 locales para conquistar el metatablero: cada jugada dirige el siguiente turno rival.',

  'game.chess.name': 'Ajedrez',
  'game.chess.badge': 'IA Reglas Completas',
  'game.chess.tagline': 'La eterna batalla estratégica de 8×8 con reglas completas: enroque, captura al paso y coronación.',

  'game.hex.name': 'Hex',
  'game.hex.badge': 'Conexión',
  'game.hex.tagline': 'Conecta tus bordes opuestos del mismo color en una malla hexagonal: los empates son imposibles.',

  'game.go.name': 'Go',
  'game.go.badge': '9×9 – 19×19',
  'game.go.tagline': 'Rodea territorio y captura piedras en tableros de 9×9, 13×13 o el completo de 19×19 en escritorio.',

  'game.morris.name': 'Molino',
  'game.morris.badge': 'Clásico Milenario',
  'game.morris.tagline': 'Forma molinos de tres en raya para capturar piedras rivales en las fases de colocación, movimiento y vuelo.',

  'game.backgammon.name': 'Backgammon',
  'game.backgammon.badge': 'Dados y Carrera',
  'game.backgammon.tagline': 'Lanza los dados, golpea fichas aisladas, levanta bloqueos y retira tus 15 fichas primero.',

  'game.hnefatafl.name': 'Hnefatafl',
  'game.hnefatafl.badge': 'Ajedrez Vikingo',
  'game.hnefatafl.tagline': 'Ajedrez vikingo asimétrico: escolta al Rey hasta una esquina segura o rodéalo para capturarlo.',

  'game.wordplay.name': 'Juego de Palabras',
  'game.wordplay.badge': 'Diario y Libre',
  'game.wordplay.tagline': 'Adivina la palabra secreta de 5 letras en 6 intentos con pistas de color por letra.',

  'game.memory.name': 'Memoria',
  'game.memory.badge': 'Memoria Visual',
  'game.memory.tagline': 'Voltea cartas para encontrar parejas con multiplicadores de combo y el mínimo de movimientos.',
};
