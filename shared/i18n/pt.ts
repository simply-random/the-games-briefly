import type { Messages } from './en';

export const messages: Messages = {
  // Brand & Hub
  'app.title': 'The Games, Briefly',
  'hub.subtitle': 'Só uma partida rápida · {count} jogos offline · Estatísticas e ajustes compartilhados',
  'hub.statsSummary': ' · {wins} vitórias / {played} partidas',
  'hub.footer': '© 2026 simply-random. Todos os direitos reservados.',
  'hub.group.puzzle': 'Quebra-cabeças — Números e Grades',
  'hub.group.card': 'Cartas e Paciência — Baralhos Clássicos',
  'hub.group.arcade': 'Arcade — Reflexo e Ritmo',
  'hub.group.tabletop': 'Tabuleiro — Estratégia vs. IA ou 2J',
  'hub.group.logic': 'Lógica Rápida — Palavras e Memória',
  'hub.stat.bestTime': 'Recorde {time} · {wins} vitórias',
  'hub.stat.wins': '{wins} vitórias',
  'hub.stat.winsStreak': '{wins} vitórias · Sequência {streak}',
  'hub.stat.bestScore': 'Recorde {score}',
  'hub.stat.played': '{played} partidas',
  'hub.searchPlaceholder': 'Buscar jogos…',
  'hub.searchClear': 'Limpar busca',
  'hub.filter.all': 'Todos',
  'hub.filter.favorites': 'Favoritos',
  'hub.filter.puzzle': 'Puzzles',
  'hub.filter.card': 'Cartas',
  'hub.filter.arcade': 'Arcade',
  'hub.filter.tabletop': 'Tabuleiro',
  'hub.filter.logic': 'Lógica',
  'hub.view.compact': 'Visualização compacta',
  'hub.view.detailed': 'Visualização detalhada',
  'hub.random': 'Aleatório',
  'hub.randomTitle': 'Abrir um jogo aleatório',
  'hub.recent': 'Jogados recentemente',
  'hub.favoriteAdd': 'Fixar nos favoritos',
  'hub.favoriteRemove': 'Remover dos favoritos',
  'hub.empty': 'Nenhum jogo corresponde ao filtro.',
  'hub.emptyFavorites': 'Ainda sem favoritos — toque em ★ em qualquer jogo para fixá-lo aqui.',
  'hub.resetFilters': 'Mostrar todos os jogos',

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
  'pill.Bankroll': 'Saldo',
  'pill.Bet': 'Aposta',
  'pill.Runs': 'Sequências',
  'pill.Par': 'Par',
  'pill.Pegs': 'Pinos',
  'pill.Optimal': 'Ótimo',
  'pill.Wave': 'Onda',
  'pill.Walls': 'Paredes',
  'pill.Ships': 'Navios',
  'pill.Rolls': 'Rolagens',
  'pill.Flooded': 'Inundado',
  'pill.Powered': 'Energizado',
  'pill.Hand': 'Mão',
  'pill.Dealer': 'Banca',
  'pill.Sente': 'Sente',
  'pill.Gote': 'Gote',
  'pill.Foundations': 'Fundações',
  'pill.Free': 'Livres',
  'pill.Stock': 'Monte',

  // 44 Games: Name, Badge, Tagline & Instructions (help)
  'game.2048.name': '2048',
  'game.2048.badge': 'Quebra-cabeça',
  'game.2048.tagline': 'Deslize e combine peças iguais em uma grade 4×4 ou 5×5 para chegar a 2048 — ou ir muito além.',
  'game.2048.help':
    'Use as setas, WASD ou deslize o dedo para mover todas as peças pelo tabuleiro.\nQuando duas peças com o mesmo número colidem, elas se fundem na soma delas.\nAlcance a peça-meta (padrão 2048) para vencer, ou continue jogando no modo infinito.\nUse Desfazer para voltar uma jogada, ou altere o tamanho da grade e a meta nas Configurações.',

  'game.minesweeper.name': 'Campo Minado',
  'game.minesweeper.badge': 'Grade Clássica',
  'game.minesweeper.tagline': 'Revele casas seguras, marque minas ocultas e limpe o campo o mais rápido que puder.',
  'game.minesweeper.help':
    'Clique ou toque em uma casa para revelá-la; sua primeira jogada é sempre segura.\nOs números mostram quantas minas tocam aquela casa nas 8 direções.\nClique com o botão direito (ou ative o modo Bandeira) para marcar minas suspeitas.\nClique em um número já revelado com todas as bandeiras ao redor marcadas para abrir as casas vizinhas restantes.',

  'game.sudoku.name': 'Sudoku',
  'game.sudoku.badge': 'Lógica Numérica',
  'game.sudoku.tagline': 'Quebra-cabeças lógicos 9×9 gerados na hora com anotações a lápis, alertas de conflito e dicas.',
  'game.sudoku.help':
    'Preencha cada linha, coluna e bloco 3×3 com os dígitos de 1 a 9 sem repetir.\nSelecione uma célula e toque em um número ou pressione 1–9 no teclado (Backspace para apagar).\nAtive o modo Notas para anotar números candidatos em uma célula.\nUse Dica se ficar preso, ou ajuste a dificuldade e o destaque de conflitos nas Configurações.',

  'game.nonogram.name': 'Nonograma',
  'game.nonogram.badge': 'Grade Picross',
  'game.nonogram.tagline': 'Use as pistas numéricas das linhas e colunas para revelar a imagem oculta em pixels.',
  'game.nonogram.help':
    'Cada pista numérica indica o tamanho de um grupo consecutivo de quadrados preenchidos naquela linha ou coluna.\nGrupos consecutivos são separados por pelo menos um quadrado vazio.\nToque para preencher quadrados, ou alterne para o modo Marcar × (ou clique direito) para descartar casas vazias.\nPreencha todos os quadrados necessários para revelar a imagem oculta.',

  'game.snake.name': 'Cobrinha',
  'game.snake.badge': 'Arcade Retrô',
  'game.snake.tagline': 'Guie a serpente neon, coma maçãs brilhantes e cresça sem bater nas paredes nem em si mesmo.',
  'game.snake.help':
    'Conduza a cobra com as setas, WASD, gestos de deslize ou o direcional na tela.\nComa maçãs brilhantes para marcar pontos e crescer.\nEvite bater na própria cauda — e nas paredes, a menos que o modo atravessar bordas esteja ativado.\nPersonalize velocidade, tamanho da grade e comportamento das paredes nas Configurações.',

  'game.blocks.name': 'Blocos',
  'game.blocks.badge': 'Blocos em Queda',
  'game.blocks.tagline': 'Gire, encaixe e empilhe tetrominós para eliminar linhas e acumular bônus de combo.',
  'game.blocks.help':
    'Mova as peças para esquerda/direita com as setas ou A/D, gire com Cima/W, acelere a queda com Baixo/S e solte direto com Espaço.\nComplete linhas horizontais inteiras para eliminá-las e ganhar bônus de combo.\nEliminar várias linhas de uma vez rende mais pontos e acelera o nível.\nAtive a prévia da peça fantasma e escolha o nível inicial nas Configurações.',

  'game.breakout.name': 'Breakout',
  'game.breakout.badge': 'Quebra-blocos',
  'game.breakout.tagline': 'Rebata a bola com a barra, destrua paredes de tijolos em camadas e avance de nível.',
  'game.breakout.help':
    'Mova a barra com o mouse, arrastando na tela ou com as setas Esquerda/Direita.\nRebata a bola para destruir todos os tijolos; tijolos reforçados exigem vários impactos.\nBater perto das pontas da barra rebate a bola em ângulos mais fechados.\nLimpe toda a parede para avançar ao próximo nível antes de perder todas as vidas.',

  'game.connect4.name': 'Ligue 4',
  'game.connect4.badge': 'Tabuleiro IA',
  'game.connect4.tagline': 'Solte fichas nas 7 colunas e alinhe quatro seguidas antes do seu oponente.',
  'game.connect4.help':
    'Alterne turnos soltando fichas coloridas em qualquer uma das 7 colunas (clique ou pressione as teclas 1–7).\nAs fichas caem até o espaço livre mais baixo da coluna.\nSeja o primeiro a alinhar quatro das suas fichas na horizontal, vertical ou diagonal.\nAlterne entre dificuldades da IA ou o modo 2 Jogadores local nas Configurações.',

  'game.reversi.name': 'Reversi',
  'game.reversi.badge': 'Estratégia IA',
  'game.reversi.tagline': 'Cerque e vire as fichas do oponente para dominar o tabuleiro 8×8.',
  'game.reversi.help':
    'Coloque uma ficha de modo a cercar uma ou mais fichas do oponente em linha reta (horizontal, vertical ou diagonal).\nTodas as fichas cercadas do oponente viram para a sua cor.\nSe você não tiver nenhuma jogada válida, sua vez passa automaticamente.\nVence quem tiver mais fichas quando o tabuleiro encher ou ninguém puder jogar.',

  'game.checkers.name': 'Damas',
  'game.checkers.badge': 'Tabuleiro Clássico',
  'game.checkers.tagline': 'Salte, encadeie capturas múltiplas e coroe damas no clássico tabuleiro 8×8.',
  'game.checkers.help':
    'Mova as peças na diagonal para frente nas casas escuras.\nSalte sobre uma peça adversária adjacente para uma casa vazia para capturá-la; capturas e saltos múltiplos são obrigatórios.\nChegue à última fileira para coroar uma Dama, que pode se mover e capturar tanto para frente quanto para trás.\nCapture todas as peças do oponente ou deixe-o sem jogadas legais para vencer.',

  'game.mancala.name': 'Mancala',
  'game.mancala.badge': 'Cova e Pedras',
  'game.mancala.tagline': 'Semeie pedras pelas covas de Kalah para ganhar jogadas extras e capturar pedras opostas.',
  'game.mancala.help':
    'Escolha uma das suas 6 covas para semear suas pedras no sentido anti-horário, uma por cova (pulando o depósito do oponente).\nTerminar com a última pedra no seu próprio depósito garante uma jogada extra.\nTerminar em uma cova vazia do seu lado captura essa pedra e todas as pedras da cova oposta.\nQuando as covas de um lado esvaziam, as pedras restantes vão para seu dono; vence quem tiver mais pedras no depósito.',

  'game.dotsboxes.name': 'Pontos e Caixas',
  'game.dotsboxes.badge': 'Território',
  'game.dotsboxes.tagline': 'Trace arestas, feche caixas para ganhar jogadas bônus e supere o rival nas cadeias finais.',
  'game.dotsboxes.help':
    'Toque em qualquer segmento livre entre dois pontos adjacentes para reivindicá-lo.\nCompletar o quarto lado de uma caixa 1×1 conquista a caixa e concede uma jogada bônus imediata.\nFique atento às cadeias longas — às vezes sacrificar duas caixas permite capturar uma cadeia maior.\nVence quem tiver mais caixas quando todas as arestas forem traçadas.',

  'game.gomoku.name': 'Gomoku',
  'game.gomoku.badge': 'Cinco em Linha',
  'game.gomoku.tagline': 'Posicione pedras na grade de madeira e dispute para formar cinco em linha.',
  'game.gomoku.help':
    'As Pretas jogam primeiro; alterne turnos colocando pedras em qualquer interseção vazia da grade.\nCrie sequências abertas de três e quatro pedras enquanto bloqueia as ameaças do oponente.\nVence o primeiro jogador a formar uma linha contínua de cinco ou mais pedras na horizontal, vertical ou diagonal.\nEscolha entre tabuleiros 13×13 e 15×15 ou o modo 2 Jogadores nas Configurações.',

  'game.uttt.name': 'Jogo da Velha Supremo',
  'game.uttt.badge': 'Meta-estratégia',
  'game.uttt.tagline': 'Vença tabuleiros 3×3 locais para conquistar a grade maior — cada jogada define o próximo tabuleiro do rival.',
  'game.uttt.help':
    'O tabuleiro é uma meta-grade 3×3 composta por nove jogos da velha 3×3 locais.\nA casa em que você joga envia seu oponente para o tabuleiro local correspondente.\nSe esse tabuleiro já estiver vencido ou cheio, o oponente pode jogar em qualquer tabuleiro local aberto.\nVença três tabuleiros locais em linha na meta-grade para vencer a partida.',

  'game.chess.name': 'Xadrez',
  'game.chess.badge': 'Regras Completas IA',
  'game.chess.tagline': 'A eterna batalha estratégica 8×8 com regras completas: roque, en passant e promoção.',
  'game.chess.help':
    'Clique em uma peça para ver seus movimentos legais e depois clique em uma casa destacada para mover.\nValem as regras completas: roque, captura en passant, promoção de peão, xeque, xeque-mate, afogamento e empates por 50 lances ou material insuficiente.\nProteja seu Rei e dê xeque-mate no Rei adversário para vencer.\nEscolha seu lado, a força da IA ou o modo 2 Jogadores nas Configurações.',

  'game.hex.name': 'Hex',
  'game.hex.badge': 'Conexão',
  'game.hex.tagline': 'Conecte suas bordas opostas através da grade hexagonal — empates são impossíveis.',
  'game.hex.help':
    'Alterne turnos colocando pedras coloridas em hexágonos vazios.\nConecte suas duas bordas opostas da mesma cor com uma cadeia contínua de pedras para vencer.\nCom a Regra da Torta (Pie Rule) ativada, o segundo jogador pode trocar de lado no 2º turno para equilibrar a vantagem inicial.\nHex nunca termina em empate — um jogador sempre conseguirá conectar.',

  'game.go.name': 'Go',
  'game.go.badge': '9×9 – 19×19',
  'game.go.tagline': 'Cerque territórios e capture pedras em tabuleiros 9×9, 13×13 ou no completo 19×19.',
  'game.go.help':
    'As Pretas jogam primeiro; coloque pedras nas interseções para cercar território vazio e capturar grupos inimigos.\nUm grupo de pedras sem nenhuma interseção vazia adjacente (liberdades) é capturado e removido.\nJogadas suicidas e repetição imediata do tabuleiro (Ko) são proibidas.\nPasse quando não houver jogadas úteis; dois passes seguidos encerram a partida e somam território + pedras (regras chinesas, Komi 6,5).',

  'game.morris.name': 'Trilha',
  'game.morris.badge': 'Clássico Antigo',
  'game.morris.tagline': 'Forme moinhos de três peças para capturar pedras rivais nas fases de colocação, movimento e voo.',
  'game.morris.help':
    'Fase 1 (Colocação): Alterne turnos colocando suas 9 pedras em interseções vazias.\nFase 2 (Movimento): Deslize pedras ao longo das linhas para pontos vazios adjacentes. Com 3 pedras restantes, você pode voar para qualquer ponto vazio (se ativado).\nFormar um Moinho (3 em linha) permite remover uma pedra adversária fora de um moinho (a menos que todas estejam em moinhos).\nReduza o oponente a 2 pedras ou bloqueie todos os seus movimentos para vencer.',

  'game.backgammon.name': 'Gamão',
  'game.backgammon.badge': 'Dados e Corrida',
  'game.backgammon.tagline': 'Role os dados, acerte peças isoladas, monte bloqueios e retire suas 15 peças primeiro.',
  'game.backgammon.help':
    'Role dois dados e mova suas peças em direção ao seu quadrante interno; duplas concedem quatro movimentos.\nCair sobre uma única peça adversária isolada (blot) envia-a para a barra; peças na barra devem retornar primeiro.\nVocê não pode pousar em casas ocupadas por duas ou mais peças adversárias.\nQuando todas as 15 peças estiverem no seu quadrante interno, retire-as — quem tirar todas as 15 primeiro vence.',

  'game.hnefatafl.name': 'Hnefatafl',
  'game.hnefatafl.badge': 'Xadrez Viking',
  'game.hnefatafl.tagline': 'Xadrez Viking assimétrico — escolte o Rei até um refúgio nos cantos ou cerque-o para capturá-lo.',
  'game.hnefatafl.help':
    'Todas as peças movem-se qualquer número de casas vazias na ortogonal (como uma torre de xadrez); apenas o Rei pode parar no trono central ou nos cantos.\nCapture peças comuns prendendo-as entre duas das suas (ou entre uma peça e um canto hostil/trono vazio).\nOs Defensores vencem levando o Rei a qualquer uma das quatro casas dos cantos.\nOs Atacantes vencem cercando o Rei nos 4 lados (ou em 3 lados mais o trono/borda).',

  'game.wordplay.name': 'Jogo de Palavras',
  'game.wordplay.badge': 'Diário e Livre',
  'game.wordplay.tagline': 'Descubra a palavra secreta de 5 letras em 6 tentativas com pistas por cores.',
  'game.wordplay.help':
    'Digite uma palavra válida de 5 letras e pressione Enter — você tem 6 tentativas.\nVerde significa que a letra está no lugar certo; amarelo significa que ela existe em outro lugar da palavra; cinza significa que não está na palavra.\nJogue a Palavra do Dia ou alterne para o modo Livre ilimitado nas Configurações.\nAtive o Modo Difícil para exigir o uso de todas as pistas reveladas nos palpites seguintes.',

  'game.memory.name': 'Jogo da Memória',
  'game.memory.badge': 'Memória Visual',
  'game.memory.tagline': 'Vire cartas para encontrar pares iguais com multiplicadores de combo e o mínimo de jogadas.',
  'game.memory.help':
    'Toque em quaisquer duas cartas viradas para baixo para revelá-las.\nPares iguais permanecem abertos e aumentam seu multiplicador de combo.\nCartas diferentes viram novamente para baixo após uma breve visualização.\nEncontre todos os pares no menor número de jogadas e no menor tempo possível.',

  // 22 New Games
  'game.klondike.name': 'Paciência Klondike',
  'game.klondike.badge': 'Baralho Clássico',
  'game.klondike.tagline': 'Monte quatro fundações por naipe do Ás ao Rei nas regras de 1 ou 3 cartas.',
  'game.klondike.help':
    'Empilhe cartas nas 7 colunas do tabuleiro em ordem decrescente com cores alternadas (vermelho sobre preto).\nMova os Ases para as 4 fundações e construa cada naipe do Ás ao Rei.\nToque no monte para comprar 1 ou 3 cartas (configurável nas Configurações) e coloque Reis em colunas vazias.\nToque em uma carta para selecionar e mover, ou use Autocompletar quando todas as cartas ocultas forem reveladas.',

  'game.freecell.name': 'FreeCell',
  'game.freecell.badge': 'Paciência Aberta',
  'game.freecell.tagline': 'Todas as 52 cartas abertas — use quatro células livres com estratégia para ordenar cada naipe.',
  'game.freecell.help':
    'Todas as 52 cartas são distribuídas viradas para cima em 8 colunas; monte as 4 fundações do Ás ao Rei por naipe.\nEmpilhe cartas no tabuleiro em ordem decrescente e cores alternadas.\nUse as 4 Células Livres como espaços temporários de uma carta; células e colunas vazias permitem mover pilhas ordenadas maiores.\nQuase toda distribuição tem solução com planejamento cuidadoso.',

  'game.spider.name': 'Paciência Spider',
  'game.spider.badge': '1–4 Naipes',
  'game.spider.tagline': 'Monte oito sequências completas do Rei ao Ás do mesmo naipe em dez colunas.',
  'game.spider.help':
    'Construa sequências decrescentes nas 10 colunas; qualquer carta pode ir sobre o valor imediatamente superior, mas apenas sequências do mesmo naipe se movem juntas.\nCompletar uma sequência inteira do Rei ao Ás de um mesmo naipe remove-a automaticamente.\nToque no monte para distribuir uma nova carta em cada coluna (preencha colunas vazias antes).\nEscolha a dificuldade de 1, 2 ou 4 naipes nas Configurações.',

  'game.blackjack.name': 'Blackjack',
  'game.blackjack.badge': 'Cassino 21',
  'game.blackjack.tagline': 'Vença a banca chegando perto de 21 com Pedir, Parar, Dobrar, Dividir e controle de saldo.',
  'game.blackjack.help':
    'Faça uma aposta e pressione Distribuir para receber duas cartas contra a carta visível da banca.\nCartas numéricas valem seu número, figuras valem 10 e Ases valem 1 ou 11.\nEscolha Pedir para receber outra carta, Parar para manter, Dobrar para duplicar a aposta por uma carta final ou Dividir pares iguais.\nVença a banca sem passar de 21; um Blackjack natural paga 3:2.',

  'game.mahjong.name': 'Mahjong Solitaire',
  'game.mahjong.badge': 'Combinar Peças',
  'game.mahjong.tagline': 'Limpe pirâmides de peças em camadas combinando pares livres em layouts clássicos.',
  'game.mahjong.help':
    'Selecione duas peças idênticas livres para removê-las do tabuleiro.\nUma peça está livre quando não há nada sobre ela e pelo menos seu lado esquerdo ou direito está desobstruído.\nEstações combinam com qualquer Estação e Flores combinam com qualquer Flor.\nUse Dica ou Embaralhar se travar, e alterne entre os layouts Tartaruga, Pirâmide e Arena nas Configurações.',

  'game.mastermind.name': 'Mastermind',
  'game.mastermind.badge': 'Decifrar Código',
  'game.mastermind.tagline': 'Descubra o código secreto de cores usando pinos de acerto exato e posição trocada.',
  'game.mastermind.help':
    'Escolha cores da paleta (ou pressione as teclas 1–8) para preencher uma linha e pressione Enviar.\nCada pino preto sólido indica uma cor certa na posição certa; cada pino branco indica uma cor certa na posição errada.\nDeduza o código secreto exato antes de esgotar suas tentativas.\nAjuste o tamanho do código, o número de cores e as regras de repetição nas Configurações.',

  'game.fifteen.name': 'Jogo dos 15',
  'game.fifteen.badge': 'Peças Deslizantes',
  'game.fifteen.tagline': 'Deslize peças numeradas em ordem em tabuleiros 3×3, 4×4 ou 5×5 sempre solucionáveis.',
  'game.fifteen.help':
    'Clique em qualquer peça na mesma linha ou coluna do espaço vazio para deslizá-la (ou use as setas / WASD).\nOrganize todas as peças em ordem crescente a partir do canto superior esquerdo, deixando o espaço vazio no canto inferior direito.\nTodo embaralhamento é matematicamente garantido como solucionável.\nExperimente tabuleiros 3×3, 4×4 ou 5×5 nas Configurações e bata seu recorde de tempo.',

  'game.lightsout.name': 'Apague as Luzes',
  'game.lightsout.badge': 'Grade Alternável',
  'game.lightsout.tagline': 'Apague todos os quadrados acesos onde cada toque também inverte os vizinhos.',
  'game.lightsout.help':
    'Toque em qualquer quadrado para inverter sua luz junto com a de seus vizinhos ortogonais (cima, baixo, esquerda, direita).\nApague todas as luzes para resolver o quebra-cabeça.\nTodo tabuleiro gerado tem solução garantida — tente igualar ou superar o número Par de jogadas.\nUse Dica para uma ajuda, ou alterne entre grades 4×4, 5×5 e 6×6 nas Configurações.',

  'game.kenken.name': 'KenKen',
  'game.kenken.badge': 'Calcudoku',
  'game.kenken.tagline': 'Preencha a grade com dígitos únicos por linha e coluna que satisfaçam cada gaiola aritmética.',
  'game.kenken.help':
    'Preencha cada linha e coluna com os dígitos de 1 a N sem repetir.\nCada gaiola de borda grossa traz um número-alvo e um operador (+, −, ×, ÷) que seus dígitos devem formar.\nOs dígitos podem se repetir dentro de uma gaiola, desde que não se repitam na mesma linha ou coluna.\nUse o modo Notas para candidatos, Dica se travar e escolha 4×4, 5×5 ou 6×6 nas Configurações.',

  'game.floodit.name': 'Flood-It',
  'game.floodit.badge': 'Inundar Cores',
  'game.floodit.tagline': 'Unifique toda a grade em uma única cor a partir do canto superior esquerdo dentro do limite de jogadas.',
  'game.floodit.help':
    'Sua região inundada começa no canto superior esquerdo.\nEscolha uma cor na paleta (ou toque em uma peça daquela cor) para inundar sua região e absorver peças vizinhas da mesma cor.\nPreencha todo o tabuleiro com uma única cor antes de ficar sem jogadas.\nEscolha tabuleiros 10×10, 14×14 ou 18×18 nas Configurações.',

  'game.pegsolitaire.name': 'Resta Um',
  'game.pegsolitaire.badge': 'Quebra-cabeça de Saltos',
  'game.pegsolitaire.tagline': 'Salte pinos na ortogonal sobre os vizinhos até restar apenas um único pino.',
  'game.pegsolitaire.help':
    'Selecione um pino e salte na horizontal ou vertical sobre um pino adjacente para um espaço vazio duas casas adiante.\nO pino saltado é removido do tabuleiro.\nContinue saltando até sobrar apenas um pino — terminar com ele no centro é uma vitória perfeita!\nAlterne entre os tabuleiros Inglês (33 furos) e Europeu (37 furos) nas Configurações.',

  'game.pipes.name': 'Tubos',
  'game.pipes.badge': 'Grade de Rede',
  'game.pipes.tagline': 'Gire os segmentos de tubo para energizar todos os nós a partir da fonte central sem vazamentos.',
  'game.pipes.help':
    'Clique ou toque em qualquer peça para girá-la 90° no sentido horário; clique com o botão direito para travá-la no lugar.\nTubos conectados acendem ao vivo a partir da fonte de energia central.\nGire as peças até que todos os tubos do tabuleiro estejam energizados e sem pontas soltas.\nEscolha grades 5×5, 7×7 ou 9×9 nas Configurações.',

  'game.hanoi.name': 'Torres de Hanói',
  'game.hanoi.badge': 'Lógica Clássica',
  'game.hanoi.tagline': 'Transfira toda a pilha de discos para o pino da direita no menor número de movimentos possível.',
  'game.hanoi.help':
    'Toque em um pino de origem e depois em um pino de destino (ou pressione as teclas 1, 2, 3) para mover o disco do topo.\nVocê só pode mover um disco por vez e nunca pode colocar um disco maior sobre um menor.\nTransfira a torre inteira para o pino mais à direita para vencer.\nBusque o número ótimo de movimentos (2ⁿ − 1) e ajuste a quantidade de discos (3–8) nas Configurações.',

  'game.pong.name': 'Pong',
  'game.pong.badge': 'Duelo Arcade',
  'game.pong.tagline': 'Rebata a bola além do seu rival em partidas 1J vs. IA ou 2 Jogadores no mesmo dispositivo.',
  'game.pong.help':
    'Mova sua raquete com W/S, as setas Cima/Baixo ou arrastando diretamente na tela.\nAcerte a bola perto das bordas da raquete para lançá-la em ângulos mais fechados.\nMarque pontos sempre que o oponente deixar a bola passar.\nAlterne entre 1J vs. IA e 2J Local, ou ajuste a velocidade e a pontuação máxima nas Configurações.',

  'game.invaders.name': 'Space Invaders',
  'game.invaders.badge': 'Tiro Retrô',
  'game.invaders.tagline': 'Defenda a Terra de ondas alienígenas, proteja-se atrás dos abrigos e abata OVNIs.',
  'game.invaders.help':
    'Mova seu canhão laser com as setas Esquerda/Direita (ou A/D) e atire com Espaço, ou use os controles na tela.\nDestrua todas as fileiras de alienígenas antes que alcancem seus abrigos; eles marcham mais rápido conforme restam menos.\nProteja-se atrás dos 4 escudos destrutíveis e acerte OVNIs bônus para pontos extras.\nLimpe uma onda para avançar e buscar um novo recorde.',

  'game.asteroids.name': 'Asteroids',
  'game.asteroids.badge': 'Espaço Vetorial',
  'game.asteroids.tagline': 'Gire, acelere e destrua rochas espaciais que se dividem em um espaço contínuo.',
  'game.asteroids.help':
    'Gire a nave com Esquerda/Direita (A/D), acelere com Cima (W), dispare lasers com Espaço e teletransporte com H (Hiperespaço).\nAsteroides grandes se dividem em médios e pequenos antes de desaparecer.\nSua nave e seus disparos atravessam continuamente as bordas da tela.\nDestrua todos os asteroides para avançar à próxima onda sem perder todas as 3 vidas.',

  'game.simon.name': 'Genius',
  'game.simon.badge': 'Memória Sonora',
  'game.simon.tagline': 'Observe e ouça a sequência crescente de luzes e tons e repita-a sem errar.',
  'game.simon.help':
    'Pressione Iniciar e observe os botões coloridos acenderem acompanhados de tons musicais.\nRepita a sequência exata tocando nos botões ou pressionando as teclas 1–4 (ou Q/W/A/S).\nCada rodada adiciona mais um passo à sequência.\nAtive a velocidade Rápida ou o Modo Estrito (reinicia ao errar) nas Configurações.',

  'game.yahtzee.name': 'Yahtzee',
  'game.yahtzee.badge': 'Cartela de Dados',
  'game.yahtzee.tagline': 'Role cinco dados, segure os melhores e preencha as 13 categorias para alcançar a maior pontuação.',
  'game.yahtzee.help':
    'Role até 3 vezes por turno; toque em qualquer dado entre as rolagens para segurá-lo ou soltá-lo.\nEscolha uma categoria aberta na cartela para registrar seus pontos (prévias ao vivo mostram cada opção).\nFaça 63+ pontos na seção Superior para ganhar um bônus de 35 pontos; Yahtzees extras rendem +100 pontos de bônus.\nJogue Solo em busca de recorde ou 2 Jogadores local nas Configurações.',

  'game.battleship.name': 'Batalha Naval',
  'game.battleship.badge': 'Tática Naval',
  'game.battleship.tagline': 'Posicione sua frota de 5 navios em uma grade 10×10 e afunde a armada inimiga primeiro.',
  'game.battleship.help':
    'Posicione seus 5 navios manualmente na sua grade (clique para posicionar, alterne Girar H/V) ou clique em Posicionamento Automático.\nPressione Iniciar Batalha e clique nas células das Águas Inimigas para disparar salvas.\nVermelho marca acerto, branco marca água; afunde todos os 5 navios inimigos antes que afundem os seus.\nAjuste a dificuldade da IA (Fácil, Médio, Difícil) nas Configurações.',

  'game.quoridor.name': 'Quoridor',
  'game.quoridor.badge': 'Corrida no Labirinto',
  'game.quoridor.tagline': 'Leve seu peão até a borda oposta enquanto coloca paredes para desviar seu oponente.',
  'game.quoridor.help':
    'Na sua vez, mova seu peão 1 casa na ortogonal (saltando sobre um oponente adjacente) OU coloque uma parede.\nVocê tem 10 paredes; alterne entre os controles Mover, Parede Horizontal e Parede Vertical.\nAs paredes nunca podem fechar completamente o caminho de um jogador até a linha de chegada.\nVence o primeiro peão a alcançar qualquer casa da borda oposta.',

  'game.xiangqi.name': 'Xiangqi',
  'game.xiangqi.badge': 'Xadrez Chinês',
  'game.xiangqi.tagline': 'Clássico Xadrez Chinês 9×10 com o Rio, Palácios, Canhões e General Voador.',
  'game.xiangqi.help':
    'O Vermelho joga primeiro; as peças ficam nas interseções da grade. General e Conselheiros permanecem no Palácio 3×3, e os Generais nunca podem se encarar sem obstrução.\nElefantes movem 2 pontos na diagonal (bloqueados se o ponto médio estiver ocupado) e não cruzam o Rio; Cavalos movem em L salvo se travados.\nCanhões movem como Carros, mas precisam saltar exatamente uma peça para capturar; Soldados ganham movimentos laterais após cruzar o Rio.\nDê xeque-mate ou afogamento no General adversário para vencer. Ative rótulos em inglês nas Configurações.',

  'game.shogi.name': 'Shogi',
  'game.shogi.badge': 'Xadrez Japonês',
  'game.shogi.tagline': 'Xadrez Japonês 9×9 completo com promoção de peças e captura/reentrada das peças em mão.',
  'game.shogi.help':
    'Sente (embaixo) joga primeiro; as peças pontiagudas apontam na direção em que avançam.\nMover para dentro, dentro ou para fora das 3 últimas fileiras do oponente permite promover a maioria das peças para movimentos mais fortes.\nPeças inimigas capturadas vão para sua Mão (Komadai) e podem ser recolocadas em quase qualquer casa vazia na sua vez (sem dois peões não promovidos na mesma coluna).\nDê xeque-mate no Rei adversário para vencer. Ative rótulos em inglês nas Configurações.',

  // 44 Jogos: Destaques dos cards no hub (3 itens separados por \n)
  'game.2048.highlights':
    'Grades 4×4 e 5×5 · Peça-alvo personalizada\nSetas do teclado, WASD e deslizar na tela\nDesfazer 1 passo e modo infinito',
  'game.minesweeper.highlights':
    'Tabuleiros 9×9, 12×12 e 16×16\nO primeiro clique é sempre seguro\nToque para bandeira e clique duplo (chord)',
  'game.sudoku.highlights':
    'Gerador Fácil, Médio e Difícil\nLimpeza automática de notas e alertas de conflito\nTeclado físico e teclado numérico tátil',
  'game.nonogram.highlights':
    'Grades geradas 5×5, 8×8 e 10×10\nMarca × automaticamente em linhas completas\nModo Preencher / Marcar × + verificação de erros',
  'game.snake.highlights':
    'Velocidades Lenta, Normal e Rápida\nParedes ou travessia · 3 tamanhos de grade\nDeslizar, D-pad e controle pelo teclado',
  'game.blocks.highlights':
    'Prévia fantasma e fila de próximas peças\nNível inicial personalizável (1–8)\nQueda rápida, wall kicks e barra tátil',
  'game.breakout.highlights':
    'Velocidade da bola, raquete e vidas ajustáveis\nCanvas fluido a 60fps + blocos blindados\nControle por arraste, mouse e teclado',
  'game.connect4.highlights':
    'IA minimax Fácil, Média e Difícil\nModo 2 Jogadores local + desfazer jogada\nClique/toque nas colunas ou pressione 1–7',
  'game.reversi.highlights':
    'IA posicional (Fácil / Média / Difícil)\nModo 2 Jogadores local + dicas de jogada\nPassagem automática e estratégia de cantos',
  'game.checkers.highlights':
    'Capturas múltiplas obrigatórias e coroação\nIA alfa-beta Fácil, Média e Difícil\nModo 2 Jogadores local + desfazer jogada',
  'game.mancala.highlights':
    '3, 4 ou 5 pedras por cavidade\nTurnos extras e capturas na casa oposta\nIA minimax + modo 2 Jogadores local',
  'game.dotsboxes.highlights':
    'Grades de 4×4, 5×5 e 6×6 quadrados\nIA ciente de cadeias + modo 2 Jogadores\nÁreas de toque precisas e turnos bônus',
  'game.gomoku.highlights':
    'Tabuleiros 13×13 e 15×15 com pontos estrela\nIA por pontuação de ameaças + 2 Jogadores\nDestaque da linha vencedora e desfazer',
  'game.uttt.highlights':
    'Destaque do subtabuleiro ativo\nIA alfa-beta + modo 2 Jogadores\nDuelos táticos rápidos de 2 minutos',
  'game.chess.highlights':
    'Jogue de Brancas ou Pretas vs. IA ou 2J\nRoque, en passant e escolha de promoção\nAlertas de xeque, peças capturadas e desfazer',
  'game.hex.highlights':
    'Grades hexagonais 7×7, 9×9 e 11×11\nRegra da Torta opcional (troca no 2º turno)\nIA de menor caminho + destaque da rota vencedora',
  'game.go.highlights':
    '9×9, 13×13 e 19×19 completo no desktop\nCapturas, regra do Ko e pontuação chinesa\nPrévia da pedra ao passar, passar vez e desfazer',
  'game.morris.highlights':
    'Tabuleiro SVG concêntrico de 24 pontos\nFases de colocação, deslize e voo opcional\nCaptura por moinho + IA e 2 Jogadores',
  'game.backgammon.highlights':
    'Tabuleiro completo de 24 pontas, barra e saída\nContagem de pips ao vivo e alvos destacados\nIA heurística multimovimento + 2 Jogadores',
  'game.hnefatafl.highlights':
    'Tabuleiros Brandubh 7×7 e Tablut 9×9\nJogue como Defensores ou Atacantes vs. IA\nCapturas por cerco e fuga pelos cantos',
  'game.wordplay.highlights':
    'Palavra do dia + Jogo Livre ilimitado\nModo Difícil e cores de alto contraste\nRegistra sequências e total de vitórias',
  'game.memory.highlights':
    'Tabuleiros 4×4 Relaxado e 6×4 Desafio\nTempo personalizável de visualização das cartas\nPontuação por combo de acertos e cronômetro',
  'game.klondike.highlights':
    'Modos Comprar 1 e Comprar 3 cartas\nToque para mover, desfazer e autocompletar\nContador de jogadas e melhor tempo',
  'game.freecell.highlights':
    'Suporte a supermovimento de pilhas de cartas\nEnvio seguro automático às fundações e desfazer\nTodas as 52 cartas visíveis desde o 1º turno',
  'game.spider.highlights':
    'Dificuldades de 1, 2 e 4 naipes\nLimpa automaticamente sequências K→A do mesmo naipe\nDesfazer completo e registro de pontuação',
  'game.blackjack.highlights':
    'Sapata de 6 baralhos · Pagamento natural 3:2\nPedir, Parar, Dobrar e Dividir\nApostas com fichas e recarga grátis de saldo',
  'game.mahjong.highlights':
    'Layouts Tartaruga, Pirâmide e Arena\nDistribuições sempre solucionáveis + Dica\nDetecção de bloqueio e Embaralhar',
  'game.fifteen.highlights':
    'Embaralhamentos solucionáveis 3×3, 4×4 e 5×5\nDeslize múltiplo em linha/coluna + setas\nContador de movimentos e melhor tempo',
  'game.lightsout.highlights':
    'Tabuleiros solucionáveis 4×4, 5×5 e 6×6\nMeta exata de Par e Dica em tempo real\nReiniciar tabuleiro ou gerar novo desafio',
  'game.kenken.highlights':
    'Gerador de grades 4×4, 5×5 e 6×6 com gaiolas\nNotas a lápis, verificação de conflitos e gaiolas\nEntrada por teclado, Dica e cronômetro',
  'game.floodit.highlights':
    'Grades coloridas 10×10, 14×14 e 18×18\nToque nas amostras ou células + Desfazer\nPorcentagem inundada ao vivo e limite de jogadas',
  'game.pegsolitaire.highlights':
    'Tabuleiros Inglês (33) e Europeu (37)\nDestaque de saltos válidos e salto automático\nDesfazer completo e vitória no pino central',
  'game.pipes.highlights':
    'Grades 5×5, 7×7 e 9×9 por árvore geradora\nFluxo de energia brilhante em tempo real (BFS)\nClique direito para travar peças resolvidas',
  'game.mastermind.highlights':
    'Códigos de 4 ou 5 pinos · 6 ou 8 cores\nOpção de cores repetidas e rótulos numéricos\nClique na paleta + suporte às teclas 1–8',
  'game.hanoi.highlights':
    '3 a 8 discos · Meta ótima de 2ⁿ−1 jogadas\nToque nos pinos ou pressione as teclas 1, 2, 3\nDesfazer completo e discos em cores nítidas',
  'game.pong.highlights':
    '1J vs. IA (3 níveis) e 2J Local\nFísica de efeito angular e velocidade ajustável\nTeclado + arraste por toque ou ponteiro',
  'game.invaders.highlights':
    'Ondas de alienígenas pixelados 5×11 animados\n4 escudos destrutíveis e OVNIs bônus\nRitmo crescente + controles táteis',
  'game.asteroids.highlights':
    'Propulsão 360°, inércia e travessia de tela\nRochas se dividem: Grande → Média → Pequena\nSalto hiperespacial + botões móveis',
  'game.simon.highlights':
    'Botões musicais sintetizados com Web Audio\nVelocidades Normal e Rápida + Modo Estrito\nToque nos pads ou teclas 1–4 / Q-W-A-S',
  'game.yahtzee.highlights':
    'Cartela completa de 13 categorias + bônus\nPrévia ao vivo da pontuação potencial\nRecorde solo ou 2J passando o dispositivo',
  'game.battleship.highlights':
    'Rotacione/posicione manualmente ou Auto-Posicionar\nIA de busca e caça por paridade (3 níveis)\nLado a lado no desktop e abas no celular',
  'game.quoridor.highlights':
    'Tabuleiro 9×9 · 10 paredes por jogador\nValidação de caminho seguro (BFS) e saltos\nIA de menor caminho + 2J Local e Desfazer',
  'game.xiangqi.highlights':
    'Regras completas: Rio, Palácios e Canhões\nCaracteres Hanzi tradicionais + rótulos em inglês\nIA alfa-beta (3 níveis) e 2J Local',
  'game.shogi.highlights':
    'Promoções e reentrada de peças do Komadai\nRegras de Nifu e xeque-mate + Kanji/EN\nIA alfa-beta (3 níveis) e 2J Local',

  // Extra HUD Pills
  'pill.Grid': 'Grade',
  'pill.Hints': 'Dicas',

  // Sound Volume
  'shell.soundOff': 'Desligado',
  'shell.soundSoft': 'Suave',
  'shell.soundNormal': 'Normal',

  // Daily Challenges
  'daily.hubTitle': 'Desafios de Hoje',
  'daily.streakBadge': 'Sequência de {count} dias',
  'daily.done': 'Concluído',
  'daily.play': 'Jogar diário',
  'daily.activeBanner': 'Desafio Diário · {date}',
  'daily.completedBanner': 'Desafio Diário Concluído · {date}',

  // Stats & Backup
  'stats.button': 'Estatísticas',
  'stats.openTitle': 'Estatísticas e Backup',
  'stats.modalTitle': 'Estatísticas e Backup de Dados',
  'stats.played': 'Partidas',
  'stats.wins': 'Vitórias',
  'stats.winRate': 'Taxa de Vitória',
  'stats.bestStreak': 'Melhor Sequência',
  'stats.dailyStreak': 'Sequência Diária',
  'stats.gamesTried': 'Jogos Jogados',
  'stats.perGame': 'Resumo por Jogo',
  'stats.empty': 'Jogue qualquer partida para acompanhar suas estatísticas.',
  'stats.backupTitle': 'Backup e Restauração',
  'stats.backupDesc': 'Exporte suas estatísticas, sequências diárias, favoritos e configurações em JSON, ou restaure um backup anterior.',
  'stats.export': 'Exportar JSON',
  'stats.import': 'Importar JSON',
  'stats.reset': 'Zerar Dados',
  'stats.confirmReset': 'Confirmar',
  'stats.exportDone': 'Arquivo JSON de backup baixado.',
  'stats.importDone': '{games} registros de jogos e {days} dias de desafios restaurados.',
  'stats.importError': 'Arquivo de backup inválido. Escolha um JSON válido.',
  'stats.resetDone': 'Todas as estatísticas e sequências foram zeradas.',

  // Common In-Game Controls & Actions
  'ui.undo': 'Desfazer',
  'ui.hint': 'Dica',
  'ui.notes': 'Notas',
  'ui.notesOn': 'Notas: Sim',
  'ui.notesOff': 'Notas: Não',
  'ui.erase': 'Apagar',
  'ui.clear': 'Limpar',
  'ui.reset': 'Reiniciar',
  'ui.restart': 'Recomeçar',
  'ui.newGame': 'Novo Jogo',
  'ui.newDeal': 'Nova Rodada',
  'ui.playAgain': 'Jogar Novamente',
  'ui.keepPlaying': 'Continuar Jogando',
  'ui.continue': 'Continuar',
  'ui.start': 'Iniciar',
  'ui.startGame': 'Iniciar Jogo',
  'ui.pause': 'Pausar',
  'ui.resume': 'Retomar',
  'ui.pass': 'Passar',
  'ui.resign': 'Desistir',
  'ui.deal': 'Dar Cartas',
  'ui.hit': 'Pedir',
  'ui.stand': 'Parar',
  'ui.double': 'Dobrar',
  'ui.split': 'Dividir',
  'ui.roll': 'Rolar',
  'ui.rollDice': 'Rolar Dados',
  'ui.autoComplete': 'Autocompletar',
  'ui.rotate': 'Girar',
  'ui.shuffle': 'Embaralhar',
  'ui.check': 'Verificar',
  'ui.submit': 'Enviar',
  'ui.fire': 'Atirar',
  'ui.ready': 'Pronto',
  'ui.flag': 'Bandeira',
  'ui.flagMode': 'Modo Bandeira',
  'ui.reveal': 'Revelar',
  'ui.fill': 'Preencher',
  'ui.mark': 'Marcar',
  'ui.move': 'Mover',
  'ui.wall': 'Parede',
  'ui.placeWall': 'Colocar Parede',
  'ui.promote': 'Promover',
  'ui.skip': 'Pular',
  'ui.next': 'Próximo',
  'ui.nextRound': 'Próxima Rodada',
  'ui.back': 'Voltar',
  'ui.confirm': 'Confirmar',
  'ui.cancel': 'Cancelar',
  'ui.on': 'Ligado',
  'ui.off': 'Desligado',
  'ui.daily': 'Diário',
  'ui.freePlay': 'Jogo Livre',
  'ui.random': 'Aleatório',
  'ui.autoPlace': 'Auto-Posicionar',
  'ui.drop': 'Soltar',
  'ui.hold': 'Guardar',
  'ui.left': 'Esquerda',
  'ui.right': 'Direita',
  'ui.up': 'Cima',
  'ui.down': 'Baixo',
  'ui.bet': 'Apostar',
  'ui.allIn': 'Tudo',
  'ui.clearBet': 'Limpar Aposta',
  'ui.rebet': 'Repetir Aposta',
  'ui.score': 'Pontuar',
  'ui.watch': 'Observe…',
  'ui.repeat': 'Sua vez — repita!',

  // Common In-Game Settings & Modes
  'ui.difficulty': 'Dificuldade',
  'ui.easy': 'Fácil',
  'ui.medium': 'Médio',
  'ui.hard': 'Difícil',
  'ui.mode': 'Modo',
  'ui.vsAi': 'vs. IA',
  'ui.twoPlayers': '2 Jogadores',
  'ui.passAndPlay': 'Passar e Jogar',
  'ui.gridSize': 'Tamanho da grade',
  'ui.boardSize': 'Tamanho do tabuleiro',
  'ui.targetTile': 'Bloco alvo',
  'ui.speed': 'Velocidade',
  'ui.slow': 'Lenta',
  'ui.normal': 'Normal',
  'ui.fast': 'Rápida',
  'ui.drawMode': 'Modo de compra',
  'ui.draw1': 'Comprar 1',
  'ui.draw3': 'Comprar 3',
  'ui.suits': 'Naipes',
  'ui.suit1': '1 Naipe',
  'ui.suit2': '2 Naipes',
  'ui.suit4': '4 Naipes',
  'ui.showHints': 'Mostrar dicas',
  'ui.showLegalMoves': 'Mostrar jogadas válidas',
  'ui.showConflicts': 'Destacar conflitos',
  'ui.highlightMatching': 'Destacar números iguais',
  'ui.autoClearNotes': 'Limpar notas automaticamente',
  'ui.autoCross': 'Riscar linhas completas',
  'ui.showMistakes': 'Destacar erros',
  'ui.chordClick': 'Abrir vizinhos ao tocar número',
  'ui.ghostPiece': 'Prévia fantasma',
  'ui.wrapWalls': 'Atravessar paredes',
  'ui.hardMode': 'Modo difícil',
  'ui.playAs': 'Jogar como',
  'ui.firstPlayer': 'Primeiro jogador',
  'ui.dealerHitsSoft17': 'Banca pede no 17 suave',
  'ui.allowDuplicates': 'Permitir cores repetidas',
  'ui.discs': 'Discos',
  'ui.layout': 'Layout',
  'ui.startingLevel': 'Nível inicial',
  'ui.komi': 'Komi',
  'ui.sound': 'Som',

  // Sides / Colors / Roles
  'ui.white': 'Brancas',
  'ui.black': 'Pretas',
  'ui.red': 'Vermelho',
  'ui.blue': 'Azul',
  'ui.yellow': 'Amarelo',
  'ui.green': 'Verde',
  'ui.orange': 'Laranja',
  'ui.dark': 'Escuras',
  'ui.light': 'Claras',
  'ui.you': 'Você',
  'ui.ai': 'IA',
  'ui.player1': 'Jogador 1',
  'ui.player2': 'Jogador 2',
  'ui.dealer': 'Banca',
  'ui.sente': 'Sente',
  'ui.gote': 'Gote',
  'ui.defenders': 'Defensores',
  'ui.attackers': 'Atacantes',

  // Status & Win/Loss Banners
  'ui.youWin': 'Você Venceu!',
  'ui.youLost': 'Você Perdeu',
  'ui.victory': 'Vitória!',
  'ui.defeat': 'Derrota',
  'ui.gameOver': 'Fim de Jogo',
  'ui.draw': 'Empate!',
  'ui.stalemate': 'Afogamento!',
  'ui.push': 'Empate',
  'ui.blackjack': 'Blackjack!',
  'ui.bust': 'Estourou!',
  'ui.inCheck': 'Xeque!',
  'ui.checkmate': 'Xeque-mate!',
  'ui.yourTurn': 'Sua vez',
  'ui.aiThinking': 'IA pensando…',
  'ui.aiWins': 'IA Venceu!',
  'ui.winnerWins': '{winner} venceu!',
  'ui.turnOf': 'Vez de {player}',
  'ui.puzzleSolved': 'Quebra-cabeça Resolvido!',
  'ui.levelComplete': 'Nível Concluído!',
  'ui.newBest': 'Novo Recorde!',
  'ui.paused': 'Pausado',
  'ui.tapToStart': 'Toque ou pressione Espaço para iniciar',
  'ui.readyToPlay': 'Pronto para jogar',
  'ui.noMovesLeft': 'Sem jogadas restantes',
  'ui.solvedIn': 'Resolvido em {time}',
  'ui.finalScore': 'Pontos: {score}',
  'ui.movesCount': '{moves} jogadas',
  'ui.choosePromotion': 'Escolha a promoção',
  'ui.promoteQuestion': 'Promover peça?',
  'ui.yes': 'Sim',
  'ui.no': 'Não',
  'ui.placeShips': 'Posicione seus navios',
  'ui.battlePhase': 'Dispare nas águas inimigas',
  'ui.hitResult': 'Acerto!',
  'ui.missResult': 'Água',
  'ui.sunkShip': 'Afundou!',
  'ui.enterLetters': 'Digite 5 letras',
  'ui.wordWas': 'A palavra era {word}',
};
