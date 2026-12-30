import type { Messages } from './en';

export const messages: Messages = {
  // Brand & Hub
  'app.title': 'The Games, Briefly',
  'hub.subtitle': 'サクッと一局 · オフライン対応 {count} ゲーム · 成績と設定を共有',
  'hub.statsSummary': ' · {wins}勝 / {played}プレイ',
  'hub.footer': '© 2026 simply-random · The Games, Briefly · 100% クライアント動作 PWA ゲーム集',
  'hub.group.puzzle': 'パズル — 数字とグリッド',
  'hub.group.arcade': 'アーケード — 反射とリズム',
  'hub.group.tabletop': 'ボードゲーム — AI・2人対戦',
  'hub.group.logic': 'クイックロジック — 言葉と記憶',
  'hub.stat.bestTime': '最速 {time} · {wins}勝',
  'hub.stat.wins': '{wins}勝',
  'hub.stat.winsStreak': '{wins}勝 · {streak}連勝',
  'hub.stat.bestScore': 'ベスト {score}',
  'hub.stat.played': '{played}プレイ',

  // Theme & Language
  'theme': 'テーマ',
  'theme.auto': '自動',
  'theme.light': 'ライト',
  'theme.dark': 'ダーク',
  'language': '言語',
  'language.auto': '自動',

  // GameShell & Modal
  'shell.allGames': 'すべてのゲーム',
  'shell.mute': '消音',
  'shell.unmute': 'サウンドを有効化',
  'shell.settings': '設定',
  'shell.howToPlay': '遊び方',
  'shell.newGame': '新しいゲーム',
  'shell.helpTitle': '{title} の遊び方',
  'shell.settingsTitle': '{title} の設定',
  'shell.gameOptions': 'ゲームオプション',
  'shell.appearanceFeedback': '外観とフィードバック',
  'shell.soundEffects': '効果音',
  'shell.haptics': '触覚フィードバック（モバイル）',
  'shell.highContrast': 'ハイコントラスト配色',
  'modal.close': '閉じる',
  'modal.gotIt': '了解',

  // Common HUD Pill Labels
  'pill.Score': 'スコア',
  'pill.Best': 'ベスト',
  'pill.Wins': '勝利',
  'pill.Time': '時間',
  'pill.Moves': '手数',
  'pill.Level': 'レベル',
  'pill.Lines': 'ライン',
  'pill.Lives': '残機',
  'pill.Mines': '地雷',
  'pill.Flags': '旗',
  'pill.Streak': '連勝',
  'pill.Solved': 'クリア',
  'pill.Pairs': 'ペア',
  'pill.Mistakes': 'ミス',
  'pill.Dark': '黒',
  'pill.Light': '白',
  'pill.Black': '黒',
  'pill.White': '白',
  'pill.Red': '赤',
  'pill.Yellow': '黄',
  'pill.Blue': '青',
  'pill.Orange': '橙',
  'pill.You': 'あなた',
  'pill.AI': 'AI',
  'pill.P1': 'P1',
  'pill.P2': 'P2',
  'pill.Turn': '手番',
  'pill.Captures': 'アゲハマ',
  'pill.Pips': 'ピップ',
  'pill.Defenders': '防衛側',
  'pill.Attackers': '攻撃側',
  'pill.Stones': '石',
  'pill.Boxes': 'マス',
  'pill.Left': '残り',
  'pill.Target': '目標',
  'pill.Phase': 'フェーズ',
  'pill.Board': '盤面',
  'pill.Mode': 'モード',
  'pill.Round': 'ラウンド',

  // 22 Games: Name, Badge, Tagline
  'game.2048.name': '2048',
  'game.2048.badge': 'スライドパズル',
  'game.2048.tagline': '4×4 または 5×5 の盤面で同じ数字をスライド合体させ、2048 — そしてさらにその先を目指そう。',

  'game.minesweeper.name': 'マインスイーパー',
  'game.minesweeper.badge': '定番グリッド',
  'game.minesweeper.tagline': '安全なマスを開き、隠れた地雷に旗を立てて最速クリアを目指そう。',

  'game.sudoku.name': '数独',
  'game.sudoku.badge': '数字ロジック',
  'game.sudoku.tagline': '毎回新しく生成される 9×9 数独。メモ機能、重複ハイライト、ヒント付き。',

  'game.nonogram.name': 'ノノグラム',
  'game.nonogram.badge': 'ピクロス',
  'game.nonogram.tagline': '行と列の数字ヒントを頼りにマスを塗り、隠れたドット絵を完成させよう。',

  'game.snake.name': 'スネーク',
  'game.snake.badge': 'レトロアーケード',
  'game.snake.tagline': 'ネオンのスネークを操り、光るリンゴを食べて壁や自分にぶつからず成長しよう。',

  'game.blocks.name': 'ブロック',
  'game.blocks.badge': '落ちものパズル',
  'game.blocks.tagline': '落ちてくるテトロミノを回転・配置してラインを消し、コンボボーナスを狙おう。',

  'game.breakout.name': 'ブロック崩し',
  'game.breakout.badge': 'ブリックブレイカー',
  'game.breakout.tagline': 'パドルでボールを打ち返し、何段ものブロックの壁を砕いてレベルアップしよう。',

  'game.connect4.name': 'コネクト4',
  'game.connect4.badge': 'ボード AI',
  'game.connect4.tagline': '7列の盤面にディスクを落とし、相手より先に4つ並べよう。',

  'game.reversi.name': 'リバーシ',
  'game.reversi.badge': '戦略 AI',
  'game.reversi.tagline': '相手の石を挟んで裏返し、8×8 盤面の主導権を握ろう。',

  'game.checkers.name': 'チェッカー',
  'game.checkers.badge': '定番ボード',
  'game.checkers.tagline': '定番の 8×8 盤面で飛び越し、連続取り、キング昇格を駆使して勝利を目指そう。',

  'game.mancala.name': 'マンカラ',
  'game.mancala.badge': 'ピット＆ストーン',
  'game.mancala.tagline': 'カラハのポケットに石をまき、連続手番や向かい側の石の横取りを狙おう。',

  'game.dotsboxes.name': 'ドット＆ボックス',
  'game.dotsboxes.badge': '陣取りグリッド',
  'game.dotsboxes.tagline': '線を引いてマスを囲みボーナス手番を獲得。終盤の連鎖戦で相手を出し抜こう。',

  'game.gomoku.name': '五目並べ',
  'game.gomoku.badge': '五連',
  'game.gomoku.tagline': '木目の盤面に石を打ち、誰よりも早く五つ並べよう。',

  'game.uttt.name': 'アルティメット三目並べ',
  'game.uttt.badge': 'メタ戦略',
  'game.uttt.tagline': '小さな 3×3 盤面を制して全体盤面を取ろう — あなたの一手が相手の次の盤面を決める。',

  'game.chess.name': 'チェス',
  'game.chess.badge': '完全ルール AI',
  'game.chess.tagline': 'キャスリング、アンパッサン、昇格まで完全対応の本格 8×8 戦略対戦。',

  'game.hex.name': 'ヘックス',
  'game.hex.badge': 'コネクション',
  'game.hex.tagline': '六角グリッド上で向かい合う自色の辺をつなごう — 引き分けのない純粋な頭脳戦。',

  'game.go.name': '囲碁',
  'game.go.badge': '9×9 – 19×19',
  'game.go.tagline': '9×9、13×13、本格的な 19×19 路盤まで。陣地を囲い、石を取って勝負しよう。',

  'game.morris.name': 'ナイン・メンズ・モリス',
  'game.morris.badge': '古代クラシック',
  'game.morris.tagline': '配置・移動・飛行の3フェーズで3つ並びのミルを作り、相手の石を取り除こう。',

  'game.backgammon.name': 'バックギャモン',
  'game.backgammon.badge': 'ダイス＆レース',
  'game.backgammon.tagline': 'サイコロを振り、ブロットをヒットし、プライムを築いて15個の駒を先にゴールさせよう。',

  'game.hnefatafl.name': 'ネファタフル',
  'game.hnefatafl.badge': 'ヴァイキングチェス',
  'game.hnefatafl.tagline': '非対称ヴァイキングチェス — 王を四隅の避難所へ導くか、包囲して捕らえよう。',

  'game.wordplay.name': 'ワードプレイ',
  'game.wordplay.badge': 'デイリー＆フリー',
  'game.wordplay.tagline': '色のヒントを手がかりに、6回の挑戦で秘密の5文字英単語を当てよう。',

  'game.memory.name': '神経衰弱',
  'game.memory.badge': 'ビジュアル記憶',
  'game.memory.tagline': 'カードをめくってペアを見つけ、少ない手数とコンボ倍率で高得点を目指そう。',
};
