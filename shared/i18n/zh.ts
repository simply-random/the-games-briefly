import type { Messages } from './en';

export const messages: Messages = {
  // Brand & Hub
  'app.title': 'The Games, Briefly',
  'hub.subtitle': '随时来一局 · {count} 款离线小游戏 · 统计与设置互通',
  'hub.statsSummary': ' · 胜 {wins} / 共 {played} 局',
  'hub.footer': '© 2026 simply-random. 保留所有权利。',
  'hub.group.puzzle': '益智解谜 — 数字与网格',
  'hub.group.card': '纸牌与接龙 — 经典牌局',
  'hub.group.arcade': '街机休闲 — 反应与节奏',
  'hub.group.tabletop': '棋牌桌游 — 人机或双人对战',
  'hub.group.logic': '轻巧逻辑 — 词汇与记忆',
  'hub.stat.bestTime': '最快 {time} · {wins} 胜',
  'hub.stat.wins': '{wins} 胜',
  'hub.stat.winsStreak': '{wins} 胜 · 连胜 {streak}',
  'hub.stat.bestScore': '最高 {score}',
  'hub.stat.played': '已玩 {played} 局',
  'hub.searchPlaceholder': '搜索游戏…',
  'hub.searchClear': '清除搜索',
  'hub.filter.all': '全部',
  'hub.filter.favorites': '收藏',
  'hub.filter.puzzle': '解谜',
  'hub.filter.card': '纸牌',
  'hub.filter.arcade': '街机',
  'hub.filter.tabletop': '桌游',
  'hub.filter.logic': '逻辑',
  'hub.view.compact': '紧凑视图',
  'hub.view.detailed': '详细视图',
  'hub.random': '随机',
  'hub.randomTitle': '随机开始一款游戏',
  'hub.recent': '最近玩过',
  'hub.favoriteAdd': '加入收藏',
  'hub.favoriteRemove': '取消收藏',
  'hub.empty': '没有匹配的游戏。',
  'hub.emptyFavorites': '暂无收藏 — 点击任意游戏上的 ★ 即可固定到这里。',
  'hub.resetFilters': '显示全部游戏',

  // Theme & Language
  'theme': '主题',
  'theme.auto': '自动',
  'theme.light': '浅色',
  'theme.dark': '深色',
  'language': '语言',
  'language.auto': '自动',

  // GameShell & Modal
  'shell.allGames': '全部游戏',
  'shell.mute': '静音',
  'shell.unmute': '开启音效',
  'shell.settings': '设置',
  'shell.howToPlay': '玩法说明',
  'shell.newGame': '新游戏',
  'shell.helpTitle': '{title} 玩法说明',
  'shell.settingsTitle': '{title} 设置',
  'shell.gameOptions': '游戏选项',
  'shell.appearanceFeedback': '外观与反馈',
  'shell.soundEffects': '音效',
  'shell.haptics': '触觉震动（移动端）',
  'shell.highContrast': '高对比度配色',
  'modal.close': '关闭',
  'modal.gotIt': '知道了',

  // Common HUD Pill Labels
  'pill.Score': '得分',
  'pill.Best': '最高',
  'pill.Wins': '胜场',
  'pill.Time': '时间',
  'pill.Moves': '步数',
  'pill.Level': '关卡',
  'pill.Lines': '行数',
  'pill.Lives': '生命',
  'pill.Mines': '地雷',
  'pill.Flags': '旗帜',
  'pill.Streak': '连胜',
  'pill.Solved': '已解',
  'pill.Pairs': '配对',
  'pill.Mistakes': '失误',
  'pill.Dark': '深色',
  'pill.Light': '浅色',
  'pill.Black': '黑方',
  'pill.White': '白方',
  'pill.Red': '红方',
  'pill.Yellow': '黄方',
  'pill.Blue': '蓝方',
  'pill.Orange': '橙方',
  'pill.You': '你',
  'pill.AI': 'AI',
  'pill.P1': '玩家1',
  'pill.P2': '玩家2',
  'pill.Turn': '回合',
  'pill.Captures': '提子',
  'pill.Pips': '点数',
  'pill.Defenders': '守方',
  'pill.Attackers': '攻方',
  'pill.Stones': '棋子',
  'pill.Boxes': '方格',
  'pill.Left': '剩余',
  'pill.Target': '目标',
  'pill.Phase': '阶段',
  'pill.Board': '棋盘',
  'pill.Mode': '模式',
  'pill.Round': '轮次',
  'pill.Bankroll': '筹码',
  'pill.Bet': '下注',
  'pill.Runs': '牌组',
  'pill.Par': '标准步',
  'pill.Pegs': '棋子',
  'pill.Optimal': '最优',
  'pill.Wave': '波次',
  'pill.Walls': '挡板',
  'pill.Ships': '舰船',
  'pill.Rolls': '掷骰',
  'pill.Flooded': '已覆盖',
  'pill.Powered': '已通电',
  'pill.Hand': '手牌',
  'pill.Dealer': '庄家',
  'pill.Sente': '先手',
  'pill.Gote': '后手',
  'pill.Foundations': '收集区',
  'pill.Free': '空位',
  'pill.Stock': '牌堆',

  // 44 Games: Name, Badge, Tagline & Instructions (help)
  'game.2048.name': '2048',
  'game.2048.badge': '滑动益智',
  'game.2048.tagline': '在 4×4 或 5×5 网格中滑动并合并相同数字，合成 2048——甚至挑战更高纪录。',
  'game.2048.help':
    '使用方向键、WASD 或滑动屏幕，将棋盘上的所有方块向同一方向移动。\n两个数字相同的方块相撞时会合并为它们之和的新方块。\n合成目标数字（默认 2048）即可获胜，也可继续进入无尽模式挑战高分。\n点击“撤销”可回退一步，在设置中可调整网格尺寸与目标数字。',

  'game.minesweeper.name': '扫雷',
  'game.minesweeper.badge': '经典网格',
  'game.minesweeper.tagline': '翻开安全格子、标记隐藏地雷，以最快速度清空雷区。',
  'game.minesweeper.help':
    '点击或轻触方格将其翻开，第一步永远安全不会触雷。\n方格中的数字表示周围 8 个相邻格子里隐藏的地雷总数。\n右键点击（或切换至插旗模式）可标记疑似地雷的位置。\n点击已翻开且周围插旗数与数字相等的格子，可一键展开其余相邻格子。',

  'game.sudoku.name': '数独',
  'game.sudoku.badge': '数字逻辑',
  'game.sudoku.tagline': '实时生成的 9×9 逻辑数独，支持铅笔草稿、冲突高亮与智能提示。',
  'game.sudoku.help':
    '在每一行、每一列以及每个 3×3 九宫格内填入数字 1–9，且不可重复。\n选中格子后点击数字按钮或按键盘 1–9 输入（按退格键清除）。\n开启笔记模式可在格子中记录候选数字。\n卡关时可使用提示功能，在设置中可调整难度和冲突高亮。',

  'game.nonogram.name': '数织',
  'game.nonogram.badge': '像素绘图',
  'game.nonogram.tagline': '根据行列数字提示填涂方格，还原隐藏的像素图案。',
  'game.nonogram.help':
    '每个数字提示表示该行或该列中一组连续涂黑方格的长度。\n相邻的两组连续方格之间至少隔有一个空白格。\n点击涂黑方格，或切换至标 × 模式（或右键点击）标记确定为空的格子。\n正确填涂所有应涂方格即可还原隐藏图案。',

  'game.snake.name': '贪吃蛇',
  'game.snake.badge': '复古街机',
  'game.snake.tagline': '操控霓虹小蛇吃掉发光苹果，不断变长，别撞墙也别撞到自己。',
  'game.snake.help':
    '使用方向键、WASD、滑动手势或屏幕方向键控制小蛇转向。\n吃掉发光苹果即可得分并让蛇身变长。\n切勿撞到自己的蛇尾——若未开启穿墙模式，也不能撞到边界墙。\n在设置中可自定义移动速度、网格大小与穿墙规则。',

  'game.blocks.name': '方块',
  'game.blocks.badge': '经典下落',
  'game.blocks.tagline': '旋转、下落并堆叠四格方块，消除整行并赢得连消加分。',
  'game.blocks.help':
    '使用左右方向键或 A/D 移动方块，上/W 旋转，下/S 加速下落，空格键一键硬降。\n填满一整行即可消除并获得连消加分。\n一次消除多行可获得更高分数并加快关卡速度。\n在设置中可开关落点虚影预览和调整起始关卡。',

  'game.breakout.name': '打砖块',
  'game.breakout.badge': '弹球消砖',
  'game.breakout.tagline': '移动挡板反弹小球，击碎多层砖墙并一路闯关升级。',
  'game.breakout.help':
    '用鼠标、触屏拖动或左右方向键控制底部挡板移动。\n反弹小球击碎所有砖块，装甲砖块需要多次撞击才能打破。\n用挡板边缘击球可以让小球以更尖锐的角度弹射。\n在生命耗尽前清空砖墙即可进入下一关。',

  'game.connect4.name': '四子棋',
  'game.connect4.badge': '桌游 AI',
  'game.connect4.tagline': '向 7 列棋槽落子，抢在对手之前连成四子一线。',
  'game.connect4.help':
    '双方轮流向 7 列棋槽中的任意一列投入彩色棋子（点击列或按数字键 1–7）。\n棋子会落到该列最底部的空位。\n率先在横向、纵向或斜向连成四枚己方棋子的一方获胜。\n在设置中可切换 AI 难度或本地双人对战模式。',

  'game.reversi.name': '黑白棋',
  'game.reversi.badge': '策略 AI',
  'game.reversi.tagline': '夹击并翻转对手棋子，在 8×8 棋盘上夺取主导权。',
  'game.reversi.help':
    '落子位置必须在横、竖或斜向直线上夹住至少一枚对手棋子。\n所有被夹住的对手棋子都会翻转为你的颜色。\n若无合法落点，你的回合将自动跳过。\n棋盘下满或双方均无子可落时，棋子多的一方获胜。',

  'game.checkers.name': '国际跳棋',
  'game.checkers.badge': '经典棋盘',
  'game.checkers.tagline': '跳跃吃子、连锁多吃并升变王棋，畅玩经典 8×8 跳棋。',
  'game.checkers.help':
    '普通棋子沿深色方格斜向前进。\n跳过相邻的对手棋子落到后方空位即可吃子；有吃子机会时必须吃子，且连跳吃子必须走完。\n抵达对方底线可加冕为王棋，王棋可向前或向后斜向移动与跳吃。\n吃光对手所有棋子或使其无路可走即可获胜。',

  'game.mancala.name': '播棋',
  'game.mancala.badge': '宝石棋洞',
  'game.mancala.tagline': '沿卡拉赫棋洞依次播撒棋子，赢得额外回合与对位俘获。',
  'game.mancala.help':
    '选择己方 6 个小洞之一，将其中棋子按逆时针方向依次每洞播撒一颗（跳过对手的计分洞）。\n若最后一颗棋子落入己方计分洞，可获得一次额外回合。\n若最后一颗棋子落入己方空洞，可将其与对面棋洞中的全部棋子一并收入己方计分洞。\n当某一方小洞全部为空时，剩余棋子归各自所有，计分洞棋子多者获胜。',

  'game.dotsboxes.name': '点格棋',
  'game.dotsboxes.badge': '领地网格',
  'game.dotsboxes.tagline': '连线占边、围成方格获得奖励回合，在残局连锁中智胜对手。',
  'game.dotsboxes.help':
    '点击相邻两点之间的任意空白线段即可占领该边。\n补全一个 1×1 方格的第四条边即可占领该格，并立即获得额外一回合。\n留意残局中的长链——有时主动让出两格反而能反吞更长的连锁方格。\n所有边连完时，占领方格更多的一方获胜。',

  'game.gomoku.name': '五子棋',
  'game.gomoku.badge': '五子连珠',
  'game.gomoku.tagline': '在木纹棋盘上落子对弈，率先连成五子一线即获胜。',
  'game.gomoku.help':
    '黑棋先行，双方轮流在棋盘空白交叉点上落子。\n在封堵对手活三、冲四的同时，构筑己方的进攻棋型。\n率先在横、竖或斜向连成五子或以上的一方获胜。\n在设置中可选择 13×13 或 15×15 棋盘，以及双人对战模式。',

  'game.uttt.name': '终极井字棋',
  'game.uttt.badge': '嵌套策略',
  'game.uttt.tagline': '赢下局部 3×3 棋盘以占领大棋盘——你的每一步都决定对手的下一盘。',
  'game.uttt.help':
    '大棋盘由 3×3 共九个局部 3×3 井字棋盘嵌套而成。\n你在局部棋盘中所选的格子位置，会决定对手下一步必须落子的对应局部棋盘。\n如果目标局部棋盘已分胜负或下满，对手可在任意未结束的局部棋盘中自由落子。\n在大棋盘上率先连成三个已获胜的局部棋盘即赢得整局。',

  'game.chess.name': '国际象棋',
  'game.chess.badge': '完整规则 AI',
  'game.chess.tagline': '永恒经典的 8×8 策略对决，完整支持王车易位、吃过路兵与兵升变。',
  'game.chess.help':
    '点击棋子查看所有合法走法，再点击高亮方格完成移动。\n完整遵循国际象棋规则：王车易位、吃过路兵、兵升变、将军、将死、逼和以及 50 回合/子力不足判和。\n保护己方国王并将死对手国王即可获胜。\n在设置中可选择执棋方、AI 棋力或本地双人对战。',

  'game.hex.name': '六贯棋',
  'game.hex.badge': '连通策略',
  'game.hex.tagline': '在六边形网格上连通己方对边——永无和棋的纯粹对决。',
  'game.hex.help':
    '双方轮流在空白六边形格子上放置己方颜色的棋子。\n用连续不断的己方棋子将两条同色对边连通即可获胜。\n开启“交换规则（Pie Rule）”后，后手可在第 2 手选择互换双方颜色，以平衡先手优势。\n六贯棋永远不会出现和棋，必有一方成功连通。',

  'game.go.name': '围棋',
  'game.go.badge': '9×9 – 19×19',
  'game.go.tagline': '在 9×9、13×13 或标准 19×19 棋盘上围地提子，运筹帷幄。',
  'game.go.help':
    '黑棋先行，双方在交叉点落子以围取空地并吃掉对方棋块。\n相邻空点（气）归零的棋块会被提掉离盘。\n禁止自杀手与全局同形再现（打劫）。\n无有效着法时可停一手，双方连续停一手即终局并按中国规则（黑贴 6.5 目）计算实地与活子。',

  'game.morris.name': '九子直棋',
  'game.morris.badge': '古老经典',
  'game.morris.tagline': '历经落子、走子与飞子三阶段，连成三子成磨即可提掉对手棋子。',
  'game.morris.help':
    '第一阶段（落子）：双方轮流将各自 9 枚棋子放到空白交叉点上。\n第二阶段（走子）：沿连线将棋子移至相邻空点；仅剩 3 子时可飞子至任意空点（若已开启）。\n连成三子一线（成磨）即可提掉对手一枚非成磨的棋子（除非对方所有棋子均在磨中）。\n将对手削减至 2 子或彻底堵死其走法即可获胜。',

  'game.backgammon.name': '双陆棋',
  'game.backgammon.badge': '骰子竞速',
  'game.backgammon.tagline': '掷骰行棋、击打落单棋子、构筑防线，率先收完 15 枚棋子获胜。',
  'game.backgammon.help':
    '掷出两枚骰子并按点数将棋子移向己方内盘；掷出对子可走四步。\n落到对手落单棋子上会将其打回中栏，中栏上的棋子必须优先重新入场。\n不可落到对手占领两枚及以上棋子的点位。\n全部 15 枚棋子进入己方内盘后即可开始收子，率先收完 15 枚棋子获胜。',

  'game.hnefatafl.name': '维京棋',
  'game.hnefatafl.badge': '非对称棋弈',
  'game.hnefatafl.tagline': '经典非对称维京棋——护送国王逃往四角避难所，或合围将其俘获。',
  'game.hnefatafl.help':
    '所有棋子均沿横竖直线移动任意格空位（如同国际象棋的车）；仅国王可停留在中央王座或四个角落。\n用两枚己方棋子从两侧夹击敌方普通棋子（或借助敌对角落/空王座）即可将其俘获。\n守方将国王护送至任意一个角落格即可获胜。\n攻方从四面合围国王（或三面加王座/棋盘边缘）即可获胜。',

  'game.wordplay.name': '猜词',
  'game.wordplay.badge': '每日与自由',
  'game.wordplay.tagline': '凭颜色反馈在 6 次机会内猜出隐藏的 5 字母单词。',
  'game.wordplay.help':
    '输入一个有效的 5 字母英文单词并按回车提交，共有 6 次机会。\n绿色表示字母和位置都正确；黄色表示单词包含该字母但位置不对；灰色表示单词中不含该字母。\n可游玩每日一词，或在设置中切换至无限次自由模式。\n开启困难模式后，后续猜测必须沿用此前已揭示的所有线索。',

  'game.memory.name': '记忆翻牌',
  'game.memory.badge': '视觉记忆',
  'game.memory.tagline': '翻开卡牌找出相同配对，用最少步数触发连击倍增得分。',
  'game.memory.help':
    '点击任意两张背面朝上的卡牌将其翻开。\n图案相同的配对会保持翻开并提升你的连击倍率。\n不匹配的卡牌会在短暂展示后翻回背面。\n尽量用最少的步数与最短的时间配对所有卡牌。',

  // 22 New Games
  'game.klondike.name': '克朗代克接龙',
  'game.klondike.badge': '经典纸牌',
  'game.klondike.tagline': '支持翻 1 张或翻 3 张规则，按花色从 A 到 K 叠满四组收集区。',
  'game.klondike.help':
    '在 7 列牌区中按红黑交替、点数递减的顺序叠放纸牌。\n将 A 移至上方 4 个收集区，并按同花色从 A 到 K 依次向上叠放。\n点击左上角牌堆翻开 1 张或 3 张牌（可在设置中调整），空列只能放置 K。\n点击纸牌即可选中并移动；当所有暗牌翻开后可使用自动完成。',

  'game.freecell.name': '空当接龙',
  'game.freecell.badge': '明牌接龙',
  'game.freecell.tagline': '52 张牌全部明牌——巧用四个空当中转位，将四种花色逐一归位。',
  'game.freecell.help':
    '全部 52 张牌明牌发成 8 列，按花色从 A 到 K 叠满 4 个收集区即可获胜。\n牌区中按红黑交替、点数递减的顺序叠放纸牌。\n利用 4 个左上角空当暂存单张纸牌；空当和空列越多，一次可移动的有序牌组越长。\n只要规划得当，几乎每一局都有解。',

  'game.spider.name': '蜘蛛纸牌',
  'game.spider.badge': '1–4 花色',
  'game.spider.tagline': '在十列牌区中整理出八组从 K 到 A 的同花色完整序列。',
  'game.spider.help':
    '在 10 列牌区中按点数递减叠放纸牌；任意花色均可叠在更大一点的牌上，但只有同花色连续序列才能整组移动。\n凑齐一组同花色从 K 到 A 的完整序列后会自动收走。\n点击牌堆可为每列各发一张新牌（发牌前须先填满空列）。\n在设置中可选择单花色、双花色或四花色难度。',

  'game.blackjack.name': '21 点',
  'game.blackjack.badge': '经典牌局',
  'game.blackjack.tagline': '支持要牌、停牌、加倍、分牌与筹码管理，与庄家比拼最接近 21 点。',
  'game.blackjack.help':
    '下注后点击发牌，获得两张手牌并对阵庄家的明牌。\n数字牌按牌面计点，J/Q/K 计 10 点，A 可计 1 点或 11 点。\n选择“要牌”补一张牌、“停牌”保持手牌、“加倍”双倍下注并仅补一张，或对子时选择“分牌”。\n在不超过 21 点的前提下击败庄家；起手黑杰克（21 点）按 3:2 赔付。',

  'game.mahjong.name': '麻将连连看',
  'game.mahjong.badge': '叠牌配对',
  'game.mahjong.tagline': '在经典立体牌阵中配对消除所有未被压住的相同麻将牌。',
  'game.mahjong.help':
    '点击两张相同且处于自由状态的麻将牌即可将其消除。\n上方没有牌压住，且左侧或右侧至少有一边空出的牌即为自由牌。\n任意两张季节牌可互相配对，任意两张花牌也可互相配对。\n无路可走时可使用提示或重排，在设置中可切换乌龟、金字塔和竞技场牌阵。',

  'game.mastermind.name': '珠玑妙算',
  'game.mastermind.badge': '密码破译',
  'game.mastermind.tagline': '根据位置正确与颜色正确的反馈提示，推理出隐藏的彩色密码。',
  'game.mastermind.help':
    '从色板选择颜色（或按数字键 1–8）填满一行，然后点击提交。\n每颗实心黑钉代表一个颜色和位置都正确的彩球；每颗白钉代表颜色正确但位置不对。\n在次数用完前推理出完全正确的秘密密码。\n在设置中可调整密码长度、颜色数量以及是否允许重复颜色。',

  'game.fifteen.name': '数字华容道',
  'game.fifteen.badge': '滑动拼图',
  'game.fifteen.tagline': '在保证有解的 3×3、4×4 或 5×5 棋盘上滑动数字方块，按序归位。',
  'game.fifteen.help':
    '点击与空格同行或同列的任意方块即可滑动（也可用方向键或 WASD 操作）。\n将所有数字从左上角起按升序排列，并把空格留在右下角。\n每次随机打乱均经过数学校验，保证一定有解。\n在设置中可挑战 3×3、4×4 或 5×5 棋盘，刷新你的最快纪录。',

  'game.lightsout.name': '熄灯游戏',
  'game.lightsout.badge': '翻转网格',
  'game.lightsout.tagline': '每次点击都会同时翻转自身与相邻格子的亮暗状态，设法熄灭全部灯光。',
  'game.lightsout.help':
    '点击任意方格，会同时切换该格及其上下左右四个相邻格子的亮灭状态。\n将棋盘上所有灯光全部熄灭即可通关。\n每个生成的关卡都保证有解——试着达到或超越标准步数（Par）。\n卡关时可使用提示，在设置中可切换 4×4、5×5 和 6×6 网格。',

  'game.kenken.name': '肯肯数独',
  'game.kenken.badge': '算术数独',
  'game.kenken.tagline': '在每行每列不重复的前提下填入数字，满足每个粗框算术笼的目标运算。',
  'game.kenken.help':
    '在每行和每列填入数字 1 到 N，且同一行或同一列中不可重复。\n每个粗线围成的算术笼都标有目标数字与运算符（+、−、×、÷），笼内数字必须能算出该结果。\n同一算术笼内允许数字重复，只要不位于同一行或同一列即可。\n可用笔记模式记录候选数、卡关时用提示，在设置中可选择 4×4、5×5 或 6×6。',

  'game.floodit.name': '色彩漫延',
  'game.floodit.badge': '同色填充',
  'game.floodit.tagline': '在步数限制内从左上角不断染色扩张，将整张网格统一成同一种颜色。',
  'game.floodit.help':
    '你的已覆盖区域从左上角一格开始。\n选择色块（或点击对应颜色的格子）将已覆盖区域染成该色，并吞并相邻的同色格子。\n在步数耗尽前将整个棋盘染成单一颜色即可获胜。\n在设置中可选择 10×10、14×14 或 18×18 棋盘尺寸。',

  'game.pegsolitaire.name': '孔明棋',
  'game.pegsolitaire.badge': '跳跃解谜',
  'game.pegsolitaire.tagline': '沿横竖方向跳过相邻棋子将其吃掉，直到棋盘上只剩最后一颗。',
  'game.pegsolitaire.help':
    '选中一颗棋子，沿横向或纵向跳过相邻的一颗棋子，落入两格外的空洞中。\n被跳过的棋子会从棋盘上移除。\n不断跳跃直到棋盘只剩一颗棋子——若它恰好停在正中央，便是完美胜利！\n在设置中可切换英式（33 孔）与欧式（37 孔）棋盘。',

  'game.pipes.name': '接水管',
  'game.pipes.badge': '连通电路',
  'game.pipes.tagline': '旋转管道方块，从中央电源出发将所有节点连通且不留断口。',
  'game.pipes.help':
    '点击或轻触任意方块即可顺时针旋转 90°；右键点击可将方块锁定在当前方向。\n与中央发光电源连通的管道会实时点亮。\n旋转方块直到棋盘上每一段管道都通电且没有任何悬空断口。\n在设置中可选择 5×5、7×7 或 9×9 网格。',

  'game.hanoi.name': '汉诺塔',
  'game.hanoi.badge': '经典逻辑',
  'game.hanoi.tagline': '用尽可能少的步数将整座圆盘塔完整移至最右侧的柱子上。',
  'game.hanoi.help':
    '先点击起始柱再点击目标柱（或按数字键 1、2、3），即可移动顶部的圆盘。\n每次只能移动一个圆盘，且绝不能将较大的圆盘放在较小的圆盘上面。\n将全部圆盘完整转移到最右侧的柱子即获胜。\n向理论最优步数（2ⁿ − 1）发起挑战，在设置中可调整圆盘数量（3–8）。',

  'game.pong.name': '乒乓球',
  'game.pong.badge': '街机对决',
  'game.pong.tagline': '反弹小球突破对手防线，支持人机对战与本地双人同屏对决。',
  'game.pong.help':
    '使用 W/S、上下方向键或直接在画布上拖动来移动球拍。\n用球拍边缘击球可以打出更刁钻的反弹角度。\n对手漏接小球时你即可得分。\n在设置中可切换人机对战与本地双人，也可调整球速和获胜分数。',

  'game.invaders.name': '太空侵略者',
  'game.invaders.badge': '复古射击',
  'game.invaders.tagline': '迎战步步逼近的外星舰队，依托掩体反击并狙击高分飞碟。',
  'game.invaders.help':
    '使用左右方向键（或 A/D）移动激光炮、空格键开火，也可使用触屏按键。\n在外星舰队抵达掩体前将其全部消灭；剩余敌人越少，它们推进得越快。\n借助 4 座可摧毁的掩体躲避弹幕，击落飞过的神秘飞碟可获额外加分。\n清空一波敌人即可进入下一波，不断刷新高分。',

  'game.asteroids.name': '小行星',
  'game.asteroids.badge': '矢量太空',
  'game.asteroids.tagline': '在无缝循环的矢量太空中旋转、推进，击碎不断分裂的陨石群。',
  'game.asteroids.help':
    '使用左右方向键（A/D）旋转飞船，上方向键（W）推进，空格键发射激光，H 键启动超空间跃迁。\n大型小行星被击中后会分裂为中型和小型岩石，直至彻底摧毁。\n飞船与子弹飞出屏幕边缘后会从对侧无缝出现。\n在 3 条生命耗尽前清空全部小行星即可进入下一波。',

  'game.simon.name': '西蒙说',
  'game.simon.badge': '声光记忆',
  'game.simon.tagline': '仔细观察并聆听不断延长的声光序列，分毫不差地复现出来。',
  'game.simon.help':
    '点击开始，观察四个彩色按键伴随音调依次亮起。\n通过点击按键或按键盘 1–4（或 Q/W/A/S）准确重复刚才的序列。\n每过一轮，序列都会新增一步。\n在设置中可切换快速节奏或严格模式（一旦按错立即重来）。',

  'game.yahtzee.name': '快艇骰子',
  'game.yahtzee.badge': '骰子计分',
  'game.yahtzee.tagline': '投掷五枚骰子、保留好牌并填满 13 项计分栏，冲击全场最高分。',
  'game.yahtzee.help':
    '每回合最多可掷骰 3 次，两次掷骰之间可点击任意骰子保留或取消保留。\n在计分表上选择一个空栏位锁定得分（每一栏都会实时预览当前可得分数）。\n上半区合计满 63 分可获 35 分奖励；额外的五条（Yahtzee）每次奖励 +100 分。\n在设置中可选择单人冲分或本地双人轮流对战。',

  'game.battleship.name': '海战棋',
  'game.battleship.badge': '海战策略',
  'game.battleship.tagline': '在 10×10 海域部署你的 5 艘战舰，抢先击沉敌方整支舰队。',
  'game.battleship.help':
    '手动在己方海域部署 5 艘战舰（点击放置，切换横/竖旋转），或直接点击自动布阵。\n点击“开始战斗”，随后点击敌方海域的方格发动炮击。\n红色标记命中，白色标记落空；抢在敌方击沉你之前击沉全部 5 艘敌舰。\n在设置中可调整 AI 难度（简单、中等、困难）。',

  'game.quoridor.name': '步步为营',
  'game.quoridor.badge': '迷宫竞速',
  'game.quoridor.tagline': '推动棋子冲向对面底线，同时巧妙放置挡板迫使对手绕路。',
  'game.quoridor.help':
    '轮到你时，可选择沿上下左右移动 1 格（遇到相邻对手可直接跳过），或放置一块挡板。\n每人共有 10 块挡板，可在移动、横向挡板与纵向挡板模式间切换。\n放置挡板时绝不能彻底封死任何一方通往终点线的路径。\n率先抵达对侧底线任意一格的棋子获胜。',

  'game.xiangqi.name': '中国象棋',
  'game.xiangqi.badge': '楚河汉界',
  'game.xiangqi.tagline': '经典 9×10 中国象棋，完整呈现楚河汉界、九宫、炮隔山打牛与将帅照面。',
  'game.xiangqi.help':
    '红方先行，棋子落于交叉点。将/帅与士只能在 3×3 九宫内活动，且将帅不可无阻隔照面。\n象走田字（塞象眼不可行）且不能过河；马走日字（蹩马腿不可行）。\n炮行如车，吃子时须隔一子翻山；兵/卒过河后可左右横移。\n将死或困毙对方将帅即获胜。在设置中可切换英文标注。',

  'game.shogi.name': '日本将棋',
  'game.shogi.badge': '经典将棋',
  'game.shogi.tagline': '完整 9×9 日本将棋，支持棋子成变以及俘获敌子后的打入规则。',
  'game.shogi.help':
    '先手（下方）先行，棋子尖端指向己方前进方向。\n走入、身处或离开对方底线三行时，多数棋子可选择升变以获得更强走法。\n吃掉的敌方棋子会归入己方持驹（手牌），回合内可打入棋盘上几乎任意空位（同列不可有两枚未升变步兵）。\n将死对方玉将即获胜。在设置中可切换英文标注。',

  // 44 款游戏：主页卡片亮点（3 条，以 \n 分隔）
  'game.2048.highlights':
    '4×4 与 5×5 棋盘 · 自定义目标方块\n方向键、WASD 与触屏滑动操作\n支持一步撤回与无尽模式',
  'game.minesweeper.highlights':
    '9×9、12×12 与 16×16 棋盘\n首次点击必安全\n支持点击插旗与双击扫雷',
  'game.sudoku.highlights':
    '简单、中等与困难题库生成\n自动清理候选笔记与冲突提示\n支持键盘输入与触屏数字键盘',
  'game.nonogram.highlights':
    '5×5、8×8 与 10×10 随机题盘\n完成行列自动标 ×\n涂色 / 标 × 切换与纠错检查',
  'game.snake.highlights':
    '休闲、标准与极速三档速度\n撞墙或穿墙模式 · 3 种棋盘尺寸\n滑动、方向键与虚拟按键操控',
  'game.blocks.highlights':
    '可切换落点虚影与下一方块预览\n自定义起始等级（1–8）\n硬降、踢墙旋转与触屏控制栏',
  'game.breakout.highlights':
    '自定义球速、挡板宽度与生命数\n流畅 60fps 画布与护甲砖块\n支持拖拽、鼠标与键盘操控',
  'game.connect4.highlights':
    '简单、中等与困难极小极大 AI\n本地双人对战与悔棋功能\n点击棋列或按数字键 1–7 落子',
  'game.reversi.highlights':
    '位置评估 AI（简单 / 中等 / 困难）\n本地双人模式与落子提示\n自动过手与占角策略',
  'game.checkers.highlights':
    '强制连跳吃子与升王规则\n简单、中等与困难 Alpha-Beta AI\n本地双人模式与悔棋功能',
  'game.mancala.highlights':
    '每坑可选 3、4 或 5 颗棋子\n额外回合与对坑吃子规则\n极小极大 AI 与本地双人对战',
  'game.dotsboxes.highlights':
    '4×4、5×5 与 6×6 方格棋盘\n识链策略 AI 与双人模式\n精准触控判定与连得分回合',
  'game.gomoku.highlights':
    '带星位的 13×13 与 15×15 棋盘\n威胁评分 AI 与双人模式\n五连高亮显示与悔棋支持',
  'game.uttt.highlights':
    '高亮显示当前可落子的子棋盘\nAlpha-Beta AI 与双人模式\n2 分钟快节奏战术对决',
  'game.chess.highlights':
    '可选执白或执黑对阵 AI 或双人\n王车易位、吃过路兵与升变选择\n将军提醒、吃子记录与悔棋',
  'game.hex.highlights':
    '7×7、9×9 与 11×11 菱形六角盘\n可选交换规则（第 2 手互换）\n最短路 AI 与胜路高亮',
  'game.go.highlights':
    '9×9、13×13 及桌面端 19×19 全盘\n提子、打劫规则与中国数子计分\n悬停虚影落子、停着与悔棋',
  'game.morris.highlights':
    '24 点同心矢量棋盘\n落子、移动与可选飞子阶段\n成三提子规则 · AI 与双人对战',
  'game.backgammon.highlights':
    '完整 24 点棋盘、中杠与收子\n实时点数统计与落点高亮\n多步启发式 AI 与双人模式',
  'game.hnefatafl.highlights':
    '7×7 Brandubh 与 9×9 Tablut 棋盘\n可选守方或攻方对阵 AI\n夹击吃子与国王四角逃脱',
  'game.wordplay.highlights':
    '每日一词与无限自由模式\n困难模式与高对比度配色\n记录连胜次数与累计解题数',
  'game.memory.highlights':
    '4×4 轻松与 6×4 挑战棋盘\n可自定义翻牌停留时长\n连击计分与计时器',
  'game.klondike.highlights':
    '发 1 张与发 3 张牌库模式\n点击移动、撤回与自动收牌\n步数统计与最佳用时记录',
  'game.freecell.highlights':
    '支持多张牌组超级移动\n安全牌自动归位与撤回\n开局即明示全部 52 张牌',
  'game.spider.highlights':
    '单花色、双花色与四花色难度\n同花色 K→A 顺子自动消除\n完整撤回栈与得分记录',
  'game.blackjack.highlights':
    '6 副牌靴 · 天牌 3:2 赔率\n要牌、停牌、加倍与分牌\n筹码下注与免费重置筹码',
  'game.mahjong.highlights':
    '乌龟、金字塔与竞技场三种牌阵\n保证有解发牌与提示功能\n自动死局检测与重新洗牌',
  'game.fifteen.highlights':
    '3×3、4×4 与 5×5 可解打乱\n整行/整列多格滑动与方向键\n步数统计与最佳用时计时',
  'game.lightsout.highlights':
    '4×4、5×5 与 6×6 可解关卡\n精确标准步数目标与实时提示\n支持重置当前盘或开新局',
  'game.kenken.highlights':
    '4×4、5×5 与 6×6 算式笼生成\n草稿笔记、冲突与笼值校验\n键盘输入、提示与计时器',
  'game.floodit.highlights':
    '10×10、14×14 与 18×18 色块网格\n点击色板或棋盘格 · 支持撤回\n实时染色进度与剩余步数',
  'game.pegsolitaire.highlights':
    '英式（33 孔）与欧式（37 孔）棋盘\n高亮可跳落点与自动跳跃\n完整撤回与中心单子获胜',
  'game.pipes.highlights':
    '5×5、7×7 与 9×9 生成树管网\n实时 BFS 发光通电反馈\n右键锁定/固定已解方块',
  'game.mastermind.highlights':
    '4 位或 5 位密码 · 6 或 8 种颜色\n可选重复颜色与数字标注\n调色板点击与键盘 1–8 支持',
  'game.hanoi.highlights':
    '3 至 8 层圆盘 · 2ⁿ−1 最优步数追踪\n点击柱子或按键盘 1、2、3 移动\n完整撤回栈与清晰分层配色',
  'game.pong.highlights':
    '单人对阵 AI（3 档）与本地双人\n击球角度旋球物理与自定义球速\n键盘与触屏/指针拖拽控制',
  'game.invaders.highlights':
    '5×11 动画像素外星人编队\n4 座可摧毁掩体与奖励飞碟\n节奏逐波加快与触屏按键',
  'game.asteroids.highlights':
    '360° 推进、惯性漂移与画面环绕\n陨石逐级分裂：大 → 中 → 小\n超空间跃迁与移动端按键',
  'game.simon.highlights':
    'Web Audio 实时合成音乐按键\n标准与快速档位 · 严格模式\n触控点击或按键 1–4 / Q-W-A-S',
  'game.yahtzee.highlights':
    '完整 13 项计分表与奖励分\n实时预览每栏可得分数\n单人冲分或双人轮流对战',
  'game.battleship.highlights':
    '手动旋转布阵或一键自动部署\n奇偶搜寻瞄准 AI（3 档难度）\n桌面并排视图与移动端分页',
  'game.quoridor.highlights':
    '9×9 棋盘 · 每人 10 块挡板\nBFS 路径封死校验与越子规则\n最短路 AI · 本地双人与悔棋',
  'game.xiangqi.highlights':
    '完整规则：楚河汉界、九宫与炮\n传统汉字棋子与英文标注切换\nAlpha-Beta AI（3 档）与本地双人',
  'game.shogi.highlights':
    '棋子升变与持驹打入规则\n二步与将死判定 · 汉字/英文切换\nAlpha-Beta AI（3 档）与本地双人',

  // Extra HUD Pills
  'pill.Grid': '棋盘',
  'pill.Hints': '提示',

  // Sound Volume
  'shell.soundOff': '关闭',
  'shell.soundSoft': '柔和',
  'shell.soundNormal': '标准',

  // Daily Challenges
  'daily.hubTitle': '今日挑战',
  'daily.streakBadge': '连续 {count} 天',
  'daily.done': '已完成',
  'daily.play': '开始挑战',
  'daily.activeBanner': '每日挑战 · {date}',
  'daily.completedBanner': '每日挑战已完成 · {date}',

  // Stats & Backup
  'stats.button': '统计',
  'stats.openTitle': '统计与备份',
  'stats.modalTitle': '统计与存档备份',
  'stats.played': '总对局',
  'stats.wins': '胜场',
  'stats.winRate': '胜率',
  'stats.bestStreak': '最高连胜',
  'stats.dailyStreak': '每日连胜',
  'stats.gamesTried': '已玩游戏',
  'stats.perGame': '各游戏明细',
  'stats.empty': '游玩任意游戏即可开始记录统计数据。',
  'stats.backupTitle': '备份与恢复',
  'stats.backupDesc': '将统计数据、每日连胜、收藏与设置导出为 JSON 文件，或从之前的备份恢复。',
  'stats.export': '导出 JSON',
  'stats.import': '导入 JSON',
  'stats.reset': '重置统计',
  'stats.confirmReset': '确认重置',
  'stats.exportDone': '备份 JSON 已下载。',
  'stats.importDone': '已恢复 {games} 条游戏记录和 {days} 天每日挑战。',
  'stats.importError': '备份文件无效，请选择正确的 JSON 备份文件。',
  'stats.resetDone': '所有统计数据和每日连胜已清空。',

  // Common In-Game Controls & Actions
  'ui.undo': '撤回',
  'ui.hint': '提示',
  'ui.notes': '笔记',
  'ui.notesOn': '笔记：开',
  'ui.notesOff': '笔记：关',
  'ui.erase': '擦除',
  'ui.clear': '清除',
  'ui.reset': '重置',
  'ui.restart': '重新开始',
  'ui.newGame': '新游戏',
  'ui.newDeal': '重新发牌',
  'ui.playAgain': '再来一局',
  'ui.keepPlaying': '继续游玩',
  'ui.continue': '继续',
  'ui.start': '开始',
  'ui.startGame': '开始游戏',
  'ui.pause': '暂停',
  'ui.resume': '继续',
  'ui.pass': '停着',
  'ui.resign': '认输',
  'ui.deal': '发牌',
  'ui.hit': '要牌',
  'ui.stand': '停牌',
  'ui.double': '加倍',
  'ui.split': '分牌',
  'ui.roll': '掷骰',
  'ui.rollDice': '掷骰子',
  'ui.autoComplete': '自动完成',
  'ui.rotate': '旋转',
  'ui.shuffle': '洗牌',
  'ui.check': '检查',
  'ui.submit': '提交',
  'ui.fire': '开火',
  'ui.ready': '就绪',
  'ui.flag': '插旗',
  'ui.flagMode': '插旗模式',
  'ui.reveal': '翻开',
  'ui.fill': '填充',
  'ui.mark': '标记',
  'ui.move': '移动',
  'ui.wall': '挡板',
  'ui.placeWall': '放置挡板',
  'ui.promote': '升变',
  'ui.skip': '跳过',
  'ui.next': '下一个',
  'ui.nextRound': '下一回合',
  'ui.back': '返回',
  'ui.confirm': '确认',
  'ui.cancel': '取消',
  'ui.on': '开',
  'ui.off': '关',
  'ui.daily': '每日',
  'ui.freePlay': '自由模式',
  'ui.random': '随机',
  'ui.autoPlace': '自动部署',
  'ui.drop': '落子',
  'ui.hold': '暂存',
  'ui.left': '左',
  'ui.right': '右',
  'ui.up': '上',
  'ui.down': '下',
  'ui.bet': '下注',
  'ui.allIn': '全下',
  'ui.clearBet': '清空下注',
  'ui.rebet': '重复下注',
  'ui.score': '计分',
  'ui.watch': '请看…',
  'ui.repeat': '轮到你了 — 重复顺序！',

  // Common In-Game Settings & Modes
  'ui.difficulty': '难度',
  'ui.easy': '简单',
  'ui.medium': '中等',
  'ui.hard': '困难',
  'ui.mode': '模式',
  'ui.vsAi': '人机对战',
  'ui.twoPlayers': '双人',
  'ui.passAndPlay': '同机轮流',
  'ui.gridSize': '网格大小',
  'ui.boardSize': '棋盘大小',
  'ui.targetTile': '目标方块',
  'ui.speed': '速度',
  'ui.slow': '慢速',
  'ui.normal': '标准',
  'ui.fast': '快速',
  'ui.drawMode': '发牌模式',
  'ui.draw1': '发 1 张',
  'ui.draw3': '发 3 张',
  'ui.suits': '花色',
  'ui.suit1': '单花色',
  'ui.suit2': '双花色',
  'ui.suit4': '四花色',
  'ui.showHints': '显示提示',
  'ui.showLegalMoves': '显示可行步',
  'ui.showConflicts': '高亮冲突',
  'ui.highlightMatching': '高亮相同数字',
  'ui.autoClearNotes': '自动清除草稿',
  'ui.autoCross': '自动划掉已完成行',
  'ui.showMistakes': '高亮错误',
  'ui.chordClick': '点击数字快速展开',
  'ui.ghostPiece': '落点虚影预览',
  'ui.wrapWalls': '允许穿墙',
  'ui.hardMode': '困难模式',
  'ui.playAs': '执方',
  'ui.firstPlayer': '先手',
  'ui.dealerHitsSoft17': '庄家软 17 要牌',
  'ui.allowDuplicates': '允许重复颜色',
  'ui.discs': '圆盘数',
  'ui.layout': '布局',
  'ui.startingLevel': '起始等级',
  'ui.komi': '贴目',
  'ui.sound': '音效',

  // Sides / Colors / Roles
  'ui.white': '白方',
  'ui.black': '黑方',
  'ui.red': '红方',
  'ui.blue': '蓝方',
  'ui.yellow': '黄方',
  'ui.green': '绿方',
  'ui.orange': '橙方',
  'ui.dark': '深色',
  'ui.light': '浅色',
  'ui.you': '你',
  'ui.ai': 'AI',
  'ui.player1': '玩家 1',
  'ui.player2': '玩家 2',
  'ui.dealer': '庄家',
  'ui.sente': '先手',
  'ui.gote': '后手',
  'ui.defenders': '守方',
  'ui.attackers': '攻方',

  // Status & Win/Loss Banners
  'ui.youWin': '你赢了！',
  'ui.youLost': '你输了',
  'ui.victory': '胜利！',
  'ui.defeat': '失败',
  'ui.gameOver': '游戏结束',
  'ui.draw': '平局！',
  'ui.stalemate': '逼和！',
  'ui.push': '平手',
  'ui.blackjack': '黑杰克！',
  'ui.bust': '爆牌！',
  'ui.inCheck': '将军！',
  'ui.checkmate': '将死！',
  'ui.yourTurn': '轮到你了',
  'ui.aiThinking': 'AI 思考中…',
  'ui.aiWins': 'AI 获胜！',
  'ui.winnerWins': '{winner} 获胜！',
  'ui.turnOf': '轮到 {player}',
  'ui.puzzleSolved': '解谜成功！',
  'ui.levelComplete': '过关！',
  'ui.newBest': '新纪录！',
  'ui.paused': '已暂停',
  'ui.tapToStart': '点击或按空格键开始',
  'ui.readyToPlay': '准备就绪',
  'ui.noMovesLeft': '无步可走',
  'ui.solvedIn': '用时 {time} 完成',
  'ui.finalScore': '得分：{score}',
  'ui.movesCount': '{moves} 步',
  'ui.choosePromotion': '选择升变棋子',
  'ui.promoteQuestion': '是否升变？',
  'ui.yes': '是',
  'ui.no': '否',
  'ui.placeShips': '部署你的舰队',
  'ui.battlePhase': '向敌方海域开火',
  'ui.hitResult': '命中！',
  'ui.missResult': '未中',
  'ui.sunkShip': '击沉！',
  'ui.enterLetters': '请输入 5 个字母',
  'ui.wordWas': '答案是 {word}',
};
