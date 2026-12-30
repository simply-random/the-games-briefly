import type { Messages } from './en';

export const messages: Messages = {
  // Brand & Hub
  'app.title': 'The Games, Briefly',
  'hub.subtitle': '随时来一局 · {count} 款离线小游戏 · 统计与设置互通',
  'hub.statsSummary': ' · 胜 {wins} / 共 {played} 局',
  'hub.footer': '© 2026 simply-random · The Games, Briefly · 100% 本地运行 PWA 游戏合集',
  'hub.group.puzzle': '益智解谜 — 数字与网格',
  'hub.group.arcade': '街机休闲 — 反应与节奏',
  'hub.group.tabletop': '棋牌桌游 — 人机或双人对战',
  'hub.group.logic': '轻巧逻辑 — 词汇与记忆',
  'hub.stat.bestTime': '最快 {time} · {wins} 胜',
  'hub.stat.wins': '{wins} 胜',
  'hub.stat.winsStreak': '{wins} 胜 · 连胜 {streak}',
  'hub.stat.bestScore': '最高 {score}',
  'hub.stat.played': '已玩 {played} 局',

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

  // 22 Games: Name, Badge, Tagline
  'game.2048.name': '2048',
  'game.2048.badge': '滑动益智',
  'game.2048.tagline': '在 4×4 或 5×5 网格中滑动并合并相同数字，合成 2048——甚至挑战更高纪录。',

  'game.minesweeper.name': '扫雷',
  'game.minesweeper.badge': '经典网格',
  'game.minesweeper.tagline': '翻开安全格子、标记隐藏地雷，以最快速度清空雷区。',

  'game.sudoku.name': '数独',
  'game.sudoku.badge': '数字逻辑',
  'game.sudoku.tagline': '实时生成的 9×9 逻辑数独，支持铅笔草稿、冲突高亮与智能提示。',

  'game.nonogram.name': '数织',
  'game.nonogram.badge': '像素绘图',
  'game.nonogram.tagline': '根据行列数字提示填涂方格，还原隐藏的像素图案。',

  'game.snake.name': '贪吃蛇',
  'game.snake.badge': '复古街机',
  'game.snake.tagline': '操控霓虹小蛇吃掉发光苹果，不断变长，别撞墙也别撞到自己。',

  'game.blocks.name': '方块',
  'game.blocks.badge': '经典下落',
  'game.blocks.tagline': '旋转、下落并堆叠四格方块，消除整行并赢得连消加分。',

  'game.breakout.name': '打砖块',
  'game.breakout.badge': '弹球消砖',
  'game.breakout.tagline': '移动挡板反弹小球，击碎多层砖墙并一路闯关升级。',

  'game.connect4.name': '四子棋',
  'game.connect4.badge': '桌游 AI',
  'game.connect4.tagline': '向 7 列棋槽落子，抢在对手之前连成四子一线。',

  'game.reversi.name': '黑白棋',
  'game.reversi.badge': '策略 AI',
  'game.reversi.tagline': '夹击并翻转对手棋子，在 8×8 棋盘上夺取主导权。',

  'game.checkers.name': '国际跳棋',
  'game.checkers.badge': '经典棋盘',
  'game.checkers.tagline': '跳跃吃子、连锁多吃并升变王棋，畅玩经典 8×8 跳棋。',

  'game.mancala.name': '播棋',
  'game.mancala.badge': '宝石棋洞',
  'game.mancala.tagline': '沿卡拉赫棋洞依次播撒棋子，赢得额外回合与对位俘获。',

  'game.dotsboxes.name': '点格棋',
  'game.dotsboxes.badge': '领地网格',
  'game.dotsboxes.tagline': '连线占边、围成方格获得奖励回合，在残局连锁中智胜对手。',

  'game.gomoku.name': '五子棋',
  'game.gomoku.badge': '五子连珠',
  'game.gomoku.tagline': '在木纹棋盘上落子对弈，率先连成五子一线即获胜。',

  'game.uttt.name': '终极井字棋',
  'game.uttt.badge': '嵌套策略',
  'game.uttt.tagline': '赢下局部 3×3 棋盘以占领大棋盘——你的每一步都决定对手的下一盘。',

  'game.chess.name': '国际象棋',
  'game.chess.badge': '完整规则 AI',
  'game.chess.tagline': '永恒经典的 8×8 策略对决，完整支持王车易位、吃过路兵与兵升变。',

  'game.hex.name': '六贯棋',
  'game.hex.badge': '连通策略',
  'game.hex.tagline': '在六边形网格上连通己方对边——永无和棋的纯粹对决。',

  'game.go.name': '围棋',
  'game.go.badge': '9×9 – 19×19',
  'game.go.tagline': '在 9×9、13×13 或标准 19×19 棋盘上围地提子，运筹帷幄。',

  'game.morris.name': '九子直棋',
  'game.morris.badge': '古老经典',
  'game.morris.tagline': '历经落子、走子与飞子三阶段，连成三子成磨即可提掉对手棋子。',

  'game.backgammon.name': '双陆棋',
  'game.backgammon.badge': '骰子竞速',
  'game.backgammon.tagline': '掷骰行棋、击打落单棋子、构筑防线，率先收完 15 枚棋子获胜。',

  'game.hnefatafl.name': '维京棋',
  'game.hnefatafl.badge': '非对称棋弈',
  'game.hnefatafl.tagline': '经典非对称维京棋——护送国王逃往四角避难所，或合围将其俘获。',

  'game.wordplay.name': '猜词',
  'game.wordplay.badge': '每日与自由',
  'game.wordplay.tagline': '凭颜色反馈在 6 次机会内猜出隐藏的 5 字母单词。',

  'game.memory.name': '记忆翻牌',
  'game.memory.badge': '视觉记忆',
  'game.memory.tagline': '翻开卡牌找出相同配对，用最少步数触发连击倍增得分。',
};
