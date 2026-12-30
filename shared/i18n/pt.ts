import type { Messages } from './en';

export const messages: Messages = {
  // Brand & Hub
  'app.title': 'The Games, Briefly',
  'hub.subtitle': 'Só uma partida rápida · {count} jogos offline · Estatísticas e ajustes compartilhados',
  'hub.statsSummary': ' · {wins} vitórias / {played} partidas',
  'hub.footer': '© 2026 simply-random · The Games, Briefly · Coleção PWA 100% no cliente',
  'hub.group.puzzle': 'Quebra-cabeças — Números e Grades',
  'hub.group.arcade': 'Arcade — Reflexo e Ritmo',
  'hub.group.tabletop': 'Tabuleiro — Estratégia vs. IA ou 2J',
  'hub.group.logic': 'Lógica Rápida — Palavras e Memória',
  'hub.stat.bestTime': 'Recorde {time} · {wins} vitórias',
  'hub.stat.wins': '{wins} vitórias',
  'hub.stat.winsStreak': '{wins} vitórias · Sequência {streak}',
  'hub.stat.bestScore': 'Recorde {score}',
  'hub.stat.played': '{played} partidas',

  // Theme & Language
  'theme': 'Tema',
  'theme.auto': 'Automático',
  'theme.light': 'Claro',
  'theme.dark': 'Escuro',
  'language': 'Idioma',
  'language.auto': 'Automático',

  // GameShell & Modal
  'shell.allGames': 'Todos os Jogos',
  'shell.mute': 'Silenciar som',
  'shell.unmute': 'Ativar som',
  'shell.settings': 'Configurações',
  'shell.howToPlay': 'Como jogar',
  'shell.newGame': 'Novo jogo',
  'shell.helpTitle': 'Como Jogar {title}',
  'shell.settingsTitle': 'Configurações de {title}',
  'shell.gameOptions': 'Opções do Jogo',
  'shell.appearanceFeedback': 'Aparência e Feedback',
  'shell.soundEffects': 'Efeitos sonoros',
  'shell.haptics': 'Vibração tátil (celular)',
  'shell.highContrast': 'Cores de alto contraste',
  'modal.close': 'Fechar',
  'modal.gotIt': 'Entendi',

  // Common HUD Pill Labels
  'pill.Score': 'Pontos',
  'pill.Best': 'Recorde',
  'pill.Wins': 'Vitórias',
  'pill.Time': 'Tempo',
  'pill.Moves': 'Jogadas',
  'pill.Level': 'Nível',
  'pill.Lines': 'Linhas',
  'pill.Lives': 'Vidas',
  'pill.Mines': 'Minas',
  'pill.Flags': 'Bandeiras',
  'pill.Streak': 'Sequência',
  'pill.Solved': 'Resolvidos',
  'pill.Pairs': 'Pares',
  'pill.Mistakes': 'Erros',
  'pill.Dark': 'Escuras',
  'pill.Light': 'Claras',
  'pill.Black': 'Pretas',
  'pill.White': 'Brancas',
  'pill.Red': 'Vermelho',
  'pill.Yellow': 'Amarelo',
  'pill.Blue': 'Azul',
  'pill.Orange': 'Laranja',
  'pill.You': 'Você',
  'pill.AI': 'IA',
  'pill.P1': 'J1',
  'pill.P2': 'J2',
  'pill.Turn': 'Vez',
  'pill.Captures': 'Capturas',
  'pill.Pips': 'Pontos',
  'pill.Defenders': 'Defensores',
  'pill.Attackers': 'Atacantes',
  'pill.Stones': 'Pedras',
  'pill.Boxes': 'Caixas',
  'pill.Left': 'Restam',
  'pill.Target': 'Meta',
  'pill.Phase': 'Fase',
  'pill.Board': 'Tabuleiro',
  'pill.Mode': 'Modo',
  'pill.Round': 'Rodada',

  // 22 Games: Name, Badge, Tagline
  'game.2048.name': '2048',
  'game.2048.badge': 'Quebra-cabeça',
  'game.2048.tagline': 'Deslize e combine peças iguais em uma grade 4×4 ou 5×5 para chegar a 2048 — ou ir muito além.',

  'game.minesweeper.name': 'Campo Minado',
  'game.minesweeper.badge': 'Grade Clássica',
  'game.minesweeper.tagline': 'Revele casas seguras, marque minas ocultas e limpe o campo o mais rápido que puder.',

  'game.sudoku.name': 'Sudoku',
  'game.sudoku.badge': 'Lógica Numérica',
  'game.sudoku.tagline': 'Quebra-cabeças lógicos 9×9 gerados na hora com anotações a lápis, alertas de conflito e dicas.',

  'game.nonogram.name': 'Nonograma',
  'game.nonogram.badge': 'Grade Picross',
  'game.nonogram.tagline': 'Use as pistas numéricas das linhas e colunas para revelar a imagem oculta em pixels.',

  'game.snake.name': 'Cobrinha',
  'game.snake.badge': 'Arcade Retrô',
  'game.snake.tagline': 'Guie a serpente neon, coma maçãs brilhantes e cresça sem bater nas paredes nem em si mesmo.',

  'game.blocks.name': 'Blocos',
  'game.blocks.badge': 'Blocos em Queda',
  'game.blocks.tagline': 'Gire, encaixe e empilhe tetrominós para eliminar linhas e acumular bônus de combo.',

  'game.breakout.name': 'Breakout',
  'game.breakout.badge': 'Quebra-blocos',
  'game.breakout.tagline': 'Rebata a bola com a barra, destrua paredes de tijolos em camadas e avance de nível.',

  'game.connect4.name': 'Ligue 4',
  'game.connect4.badge': 'Tabuleiro IA',
  'game.connect4.tagline': 'Solte fichas nas 7 colunas e alinhe quatro seguidas antes do seu oponente.',

  'game.reversi.name': 'Reversi',
  'game.reversi.badge': 'Estratégia IA',
  'game.reversi.tagline': 'Cerque e vire as fichas do oponente para dominar o tabuleiro 8×8.',

  'game.checkers.name': 'Damas',
  'game.checkers.badge': 'Tabuleiro Clássico',
  'game.checkers.tagline': 'Salte, encadeie capturas múltiplas e coroe damas no clássico tabuleiro 8×8.',

  'game.mancala.name': 'Mancala',
  'game.mancala.badge': 'Cova e Pedras',
  'game.mancala.tagline': 'Semeie pedras pelas covas de Kalah para ganhar jogadas extras e capturar pedras opostas.',

  'game.dotsboxes.name': 'Pontos e Caixas',
  'game.dotsboxes.badge': 'Território',
  'game.dotsboxes.tagline': 'Trace arestas, feche caixas para ganhar jogadas bônus e supere o rival nas cadeias finais.',

  'game.gomoku.name': 'Gomoku',
  'game.gomoku.badge': 'Cinco em Linha',
  'game.gomoku.tagline': 'Posicione pedras na grade de madeira e dispute para formar cinco em linha.',

  'game.uttt.name': 'Jogo da Velha Supremo',
  'game.uttt.badge': 'Meta-estratégia',
  'game.uttt.tagline': 'Vença tabuleiros 3×3 locais para conquistar a grade maior — cada jogada define o próximo tabuleiro do rival.',

  'game.chess.name': 'Xadrez',
  'game.chess.badge': 'Regras Completas IA',
  'game.chess.tagline': 'A eterna batalha estratégica 8×8 com regras completas: roque, en passant e promoção.',

  'game.hex.name': 'Hex',
  'game.hex.badge': 'Conexão',
  'game.hex.tagline': 'Conecte suas bordas opostas através da grade hexagonal — empates são impossíveis.',

  'game.go.name': 'Go',
  'game.go.badge': '9×9 – 19×19',
  'game.go.tagline': 'Cerque territórios e capture pedras em tabuleiros 9×9, 13×13 ou no completo 19×19.',

  'game.morris.name': 'Trilha',
  'game.morris.badge': 'Clássico Antigo',
  'game.morris.tagline': 'Forme moinhos de três peças para capturar pedras rivais nas fases de colocação, movimento e voo.',

  'game.backgammon.name': 'Gamão',
  'game.backgammon.badge': 'Dados e Corrida',
  'game.backgammon.tagline': 'Role os dados, acerte peças isoladas, monte bloqueios e retire suas 15 peças primeiro.',

  'game.hnefatafl.name': 'Hnefatafl',
  'game.hnefatafl.badge': 'Xadrez Viking',
  'game.hnefatafl.tagline': 'Xadrez Viking assimétrico — escolte o Rei até um refúgio nos cantos ou cerque-o para capturá-lo.',

  'game.wordplay.name': 'Jogo de Palavras',
  'game.wordplay.badge': 'Diário e Livre',
  'game.wordplay.tagline': 'Descubra a palavra secreta de 5 letras em 6 tentativas com pistas por cores.',

  'game.memory.name': 'Jogo da Memória',
  'game.memory.badge': 'Memória Visual',
  'game.memory.tagline': 'Vire cartas para encontrar pares iguais com multiplicadores de combo e o mínimo de jogadas.',
};
