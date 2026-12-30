import type { Messages } from './en';

export const messages: Messages = {
  // Brand & Hub
  'app.title': 'The Games, Briefly',
  'hub.subtitle': 'サクッと一局 · オフライン対応 {count} ゲーム · 成績と設定を共有',
  'hub.statsSummary': ' · {wins}勝 / {played}プレイ',
  'hub.footer': '© 2026 simply-random. All rights reserved.',
  'hub.group.puzzle': 'パズル — 数字とグリッド',
  'hub.group.card': 'カード＆ソリティア — 定番トランプ',
  'hub.group.arcade': 'アーケード — 反射とリズム',
  'hub.group.tabletop': 'ボードゲーム — AI・2人対戦',
  'hub.group.logic': 'クイックロジック — 言葉と記憶',
  'hub.stat.bestTime': '最速 {time} · {wins}勝',
  'hub.stat.wins': '{wins}勝',
  'hub.stat.winsStreak': '{wins}勝 · {streak}連勝',
  'hub.stat.bestScore': 'ベスト {score}',
  'hub.stat.played': '{played}プレイ',
  'hub.searchPlaceholder': 'ゲームを検索…',
  'hub.searchClear': '検索をクリア',
  'hub.filter.all': 'すべて',
  'hub.filter.favorites': 'お気に入り',
  'hub.filter.puzzle': 'パズル',
  'hub.filter.card': 'カード',
  'hub.filter.arcade': 'アーケード',
  'hub.filter.tabletop': 'ボード',
  'hub.filter.logic': 'ロジック',
  'hub.view.compact': 'コンパクト表示',
  'hub.view.detailed': '詳細表示',
  'hub.random': 'ランダム',
  'hub.randomTitle': 'ランダムなゲームを起動',
  'hub.recent': '最近プレイしたゲーム',
  'hub.favoriteAdd': 'お気に入りに固定',
  'hub.favoriteRemove': 'お気に入りから解除',
  'hub.empty': '条件に一致するゲームがありません。',
  'hub.emptyFavorites': 'お気に入りはまだありません — ゲームの ★ を押して固定できます。',
  'hub.resetFilters': 'すべてのゲームを表示',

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
  'pill.Bankroll': '所持金',
  'pill.Bet': 'ベット',
  'pill.Runs': '完成',
  'pill.Par': 'パー',
  'pill.Pegs': 'ペグ',
  'pill.Optimal': '最短',
  'pill.Wave': 'ウェーブ',
  'pill.Walls': '壁',
  'pill.Ships': '艦船',
  'pill.Rolls': 'ロール',
  'pill.Flooded': '領域',
  'pill.Powered': '通電',
  'pill.Hand': '手札',
  'pill.Dealer': 'ディーラー',
  'pill.Sente': '先手',
  'pill.Gote': '後手',
  'pill.Foundations': '組札',
  'pill.Free': 'フリー',
  'pill.Stock': '山札',

  // 44 Games: Name, Badge, Tagline & Instructions (help)
  'game.2048.name': '2048',
  'game.2048.badge': 'スライドパズル',
  'game.2048.tagline': '4×4 または 5×5 の盤面で同じ数字をスライド合体させ、2048 — そしてさらにその先を目指そう。',
  'game.2048.help':
    '矢印キー、WASD、またはスワイプで盤面のタイル全体をスライドさせます。\n同じ数字のタイル同士がぶつかると合体して2倍の数字になります。\n目標タイル（初期設定は 2048）を作るとクリア。そのままエンドレスで続けることもできます。\n「元に戻す」で1手戻せるほか、設定から盤面サイズや目標値を変更できます。',

  'game.minesweeper.name': 'マインスイーパー',
  'game.minesweeper.badge': '定番グリッド',
  'game.minesweeper.tagline': '安全なマスを開き、隠れた地雷に旗を立てて最速クリアを目指そう。',
  'game.minesweeper.help':
    'マスをクリックまたはタップして開きます。最初の一手は必ず安全です。\n表示される数字は、周囲8マスに隠れている地雷の数を表します。\n右クリック（または旗モード切替）で地雷だと思うマスに旗を立てられます。\n数字と同じ数だけ周囲に旗が立っているとき、その数字をクリックすると残りの隣接マスを一気に開けます。',

  'game.sudoku.name': '数独',
  'game.sudoku.badge': '数字ロジック',
  'game.sudoku.tagline': '毎回新しく生成される 9×9 数独。メモ機能、重複ハイライト、ヒント付き。',
  'game.sudoku.help':
    'すべての行・列・3×3ブロックに、1〜9の数字を重複なく入れます。\nマスを選んで数字ボタンをタップするか、キーボードの 1〜9 で入力します（Backspace で消去）。\nメモモードを切り替えると、マスに候補の数字を書き込めます。\n詰まったらヒントを使い、設定から難易度や重複ハイライトを切り替えられます。',

  'game.nonogram.name': 'ノノグラム',
  'game.nonogram.badge': 'ピクロス',
  'game.nonogram.tagline': '行と列の数字ヒントを頼りにマスを塗り、隠れたドット絵を完成させよう。',
  'game.nonogram.help':
    '各数字ヒントは、その行や列に連続して塗られるマスの長さを示しています。\n複数の数字がある場合、それぞれのまとまりの間には少なくとも1つの空白マスが入ります。\nタップでマスを塗り、×マークモード（または右クリック）で塗らないマスに印を付けられます。\n必要なマスをすべて塗ると隠れたイラストが完成します。',

  'game.snake.name': 'スネーク',
  'game.snake.badge': 'レトロアーケード',
  'game.snake.tagline': 'ネオンのスネークを操り、光るリンゴを食べて壁や自分にぶつからず成長しよう。',
  'game.snake.help':
    '矢印キー、WASD、スワイプ、または画面上の十字キーでスネークを操作します。\n光るリンゴを食べるとスコアが加算され、体が長くなります。\n自分の尻尾にぶつからないようにしましょう（壁ワープが無効な場合は壁にも注意）。\n設定から速度、盤面サイズ、壁の挙動をカスタマイズできます。',

  'game.blocks.name': 'ブロック',
  'game.blocks.badge': '落ちものパズル',
  'game.blocks.tagline': '落ちてくるテトロミノを回転・配置してラインを消し、コンボボーナスを狙おう。',
  'game.blocks.help':
    '左右キーまたは A/D で移動、上/W で回転、下/S でソフトドロップ、Space でハードドロップします。\n横1列をすき間なく埋めるとラインが消え、コンボボーナスが入ります。\n複数ラインを同時に消すほど高得点になり、レベルも上がって落下速度が速くなります。\n設定からゴースト表示や開始レベルを変更できます。',

  'game.breakout.name': 'ブロック崩し',
  'game.breakout.badge': 'ブリックブレイカー',
  'game.breakout.tagline': 'パドルでボールを打ち返し、何段ものブロックの壁を砕いてレベルアップしよう。',
  'game.breakout.help':
    'マウス、タッチドラッグ、または左右矢印キーでパドルを動かします。\nボールを跳ね返してブロックをすべて壊しましょう。硬いブロックは複数回当てる必要があります。\nパドルの端に近い位置で当てると、より鋭い角度でボールを打ち返せます。\n残機がなくなる前にすべてのブロックを消すと次のレベルへ進みます。',

  'game.connect4.name': 'コネクト4',
  'game.connect4.badge': 'ボード AI',
  'game.connect4.tagline': '7列の盤面にディスクを落とし、相手より先に4つ並べよう。',
  'game.connect4.help':
    '交互に7列の好きな場所へ自分のディスクを落とします（クリックまたは 1〜7 キー）。\nディスクはその列の一番下の空きマスまで落ちます。\n縦・横・斜めのいずれかに自分のディスクを4つ並べたプレイヤーの勝利です。\n設定から AI の強さや2人対戦モードを切り替えられます。',

  'game.reversi.name': 'リバーシ',
  'game.reversi.badge': '戦略 AI',
  'game.reversi.tagline': '相手の石を挟んで裏返し、8×8 盤面の主導権を握ろう。',
  'game.reversi.help':
    '相手の石を縦・横・斜めの一直線で挟める位置に自分の石を置きます。\n挟まれた相手の石はすべて自分の色に裏返ります。\n合法手がない場合は自動的にパスになります。\n盤面が埋まるか双方が打てなくなった時点で、石の数が多いプレイヤーの勝利です。',

  'game.checkers.name': 'チェッカー',
  'game.checkers.badge': '定番ボード',
  'game.checkers.tagline': '定番の 8×8 盤面で飛び越し、連続取り、キング昇格を駆使して勝利を目指そう。',
  'game.checkers.help':
    '駒は暗いマス上を斜め前に1マス進めます。\n隣接する相手の駒の向こう側が空いていれば飛び越えて取れます。取れる駒がある場合、飛び越しと連続取りは義務です。\n相手側の最奥列に到達すると「キング」に昇格し、前後どちらの斜めにも移動・飛び越しできます。\n相手の駒をすべて取るか、動けなくすれば勝利です。',

  'game.mancala.name': 'マンカラ',
  'game.mancala.badge': 'ピット＆ストーン',
  'game.mancala.tagline': 'カラハのポケットに石をまき、連続手番や向かい側の石の横取りを狙おう。',
  'game.mancala.help':
    '自分側の6つのポケットから1つ選ぶと、中の石を反時計回りに1つずつまきます（相手のストアは飛ばします）。\n最後の石が自分のストアに入ると、もう一度手番を得られます。\n最後の石が自分側の空ポケットに入ると、その石と向かい側の相手ポケットの石をすべて獲得できます。\nどちらかのポケットが空になると残りの石は持ち主のストアに入り、石の多い方が勝利します。',

  'game.dotsboxes.name': 'ドット＆ボックス',
  'game.dotsboxes.badge': '陣取りグリッド',
  'game.dotsboxes.tagline': '線を引いてマスを囲みボーナス手番を獲得。終盤の連鎖戦で相手を出し抜こう。',
  'game.dotsboxes.help':
    '隣り合う2つの点の間にある未選択の辺をタップして線を引きます。\n1×1マスの4辺目を完成させるとそのマスを獲得でき、続けてもう1手打てます。\n長い連鎖に注意しましょう。あえて2マス譲ることで大きな連鎖を奪えることもあります。\nすべての辺が引かれた時点で、獲得マス数が多いプレイヤーの勝利です。',

  'game.gomoku.name': '五目並べ',
  'game.gomoku.badge': '五連',
  'game.gomoku.tagline': '木目の盤面に石を打ち、誰よりも早く五つ並べよう。',
  'game.gomoku.help':
    '黒が先手です。交互に盤面の空いている交点へ石を置いていきます。\n相手の脅威を止めつつ、三や四を作って攻めを組み立てましょう。\n縦・横・斜めのいずれかに5つ以上連続で石を並べたプレイヤーの勝利です。\n設定から 13×13 / 15×15 の盤面サイズや2人対戦モードを選べます。',

  'game.uttt.name': 'アルティメット三目並べ',
  'game.uttt.badge': 'メタ戦略',
  'game.uttt.tagline': '小さな 3×3 盤面を制して全体盤面を取ろう — あなたの一手が相手の次の盤面を決める。',
  'game.uttt.help':
    '9つの小さな3×3三目並べが3×3に並んだ全体盤面（メタグリッド）で戦います。\nあなたが打った小マスの位置が、相手が次に打つべき小盤面を指定します。\n指定された小盤面がすでに決着済みか満杯の場合、相手は空いているどの小盤面にも打てます。\n全体盤面で小盤面を縦・横・斜めに3つ並べて制したプレイヤーの勝利です。',

  'game.chess.name': 'チェス',
  'game.chess.badge': '完全ルール AI',
  'game.chess.tagline': 'キャスリング、アンパッサン、昇格まで完全対応の本格 8×8 戦略対戦。',
  'game.chess.help':
    '駒をクリックすると移動可能なマスが表示され、ハイライトされたマスをクリックして動かします。\nキャスリング、アンパッサン、ポーンの昇格、チェック、チェックメイト、ステイルメイト、50手ルール・戦力不足引き分けに対応しています。\n自分のキングを守りながら相手のキングをチェックメイトすれば勝利です。\n設定から手番（白/黒）、AI の強さ、2人対戦モードを選べます。',

  'game.hex.name': 'ヘックス',
  'game.hex.badge': 'コネクション',
  'game.hex.tagline': '六角グリッド上で向かい合う自色の辺をつなごう — 引き分けのない純粋な頭脳戦。',
  'game.hex.help':
    '交互に空いている六角マスへ自分の色の石を置いていきます。\n向かい合う自分の色の2辺を、途切れない石の鎖でつないだプレイヤーの勝利です。\nパイルールが有効な場合、後手は2手目に先手と色・盤面を入れ替えて先手有利を調整できます。\nヘックスに引き分けはなく、必ずどちらかが勝利します。',

  'game.go.name': '囲碁',
  'game.go.badge': '9×9 – 19×19',
  'game.go.tagline': '9×9、13×13、本格的な 19×19 路盤まで。陣地を囲い、石を取って勝負しよう。',
  'game.go.help':
    '黒が先手です。交点に石を打ち、陣地を囲いながら相手の石を取ります。\n隣接する空点（ダメ）が0になった石の塊は取られて盤面から除かれます。\n自殺手および直前の盤面を繰り返すコウは禁止です。\n打つ場所がなくなったらパスし、双方が連続パスすると終局して地と石の合計で計算します（中国ルール、コミ 6.5）。',

  'game.morris.name': 'ナイン・メンズ・モリス',
  'game.morris.badge': '古代クラシック',
  'game.morris.tagline': '配置・移動・飛行の3フェーズで3つ並びのミルを作り、相手の石を取り除こう。',
  'game.morris.help':
    'フェーズ1（配置）：9個ずつの石を交互に空いている交点へ置きます。\nフェーズ2（移動）：線に沿って隣の空点へ石を動かします。残り3個になると任意の空点へ飛行できます（設定有効時）。\n直線に3つ並べる（ミル）と、ミルを構成していない相手の石を1個取り除けます（すべてミルの場合は任意）。\n相手の石を2個以下にするか、動けなくすれば勝利です。',

  'game.backgammon.name': 'バックギャモン',
  'game.backgammon.badge': 'ダイス＆レース',
  'game.backgammon.tagline': 'サイコロを振り、ブロットをヒットし、プライムを築いて15個の駒を先にゴールさせよう。',
  'game.backgammon.help':
    '2個のサイコロを振り、出目に応じて駒をインナーボード方向へ進めます（ゾロ目は4回移動）。\n相手の駒が1個だけあるポイント（ブロット）に止まるとバーに送れます。バーの駒は最優先で復帰させます。\n相手の駒が2個以上あるポイントには止まれません。\n15個すべてがインナーボードに集まったらベアオフを開始し、先に全駒を上げた方が勝利です。',

  'game.hnefatafl.name': 'ネファタフル',
  'game.hnefatafl.badge': 'ヴァイキングチェス',
  'game.hnefatafl.tagline': '非対称ヴァイキングチェス — 王を四隅の避難所へ導くか、包囲して捕らえよう。',
  'game.hnefatafl.help':
    'すべての駒は縦横に何マスでも空いている場所まで動けます（チェスのルークと同様）。中央の玉座と四隅に入れるのは王だけです。\n通常の駒は自分の駒2つ（または駒と四隅・空の玉座）で挟むと取れます。\n防衛側は王を四隅のいずれかへ到達させれば勝利です。\n攻撃側は王の四方（または三方と玉座・盤端）を囲めば勝利です。',

  'game.wordplay.name': 'ワードプレイ',
  'game.wordplay.badge': 'デイリー＆フリー',
  'game.wordplay.tagline': '色のヒントを手がかりに、6回の挑戦で秘密の5文字英単語を当てよう。',
  'game.wordplay.help':
    '有効な5文字の英単語を入力して Enter を押します。チャンスは6回です。\n緑は文字も位置も正解、黄は単語に含まれるが位置違い、灰は含まれない文字を示します。\n設定からデイリー問題と無制限のフリープレイを切り替えられます。\nハードモードを有効にすると、判明したヒントを次の推測で必ず使う必要があります。',

  'game.memory.name': '神経衰弱',
  'game.memory.badge': 'ビジュアル記憶',
  'game.memory.tagline': 'カードをめくってペアを見つけ、少ない手数とコンボ倍率で高得点を目指そう。',
  'game.memory.help':
    '裏向きのカードを2枚タップしてめくります。\n同じ絵柄のペアが揃うと表のままになり、連続正解でコンボ倍率が上がります。\n一致しない場合は少し見えたあとに裏へ戻ります。\nできるだけ少ない手数と短い時間ですべてのペアを揃えましょう。',

  // 22 New Games
  'game.klondike.name': 'クロンダイク',
  'game.klondike.badge': '定番ソリティア',
  'game.klondike.tagline': '1枚引き・3枚引きルールで、AからKまで4スートの組札を完成させよう。',
  'game.klondike.help':
    '7列の場札に、赤と黒を交互にしながら大きい数字から小さい数字へ並べていきます。\nA（エース）を4つの組札へ移し、各スートごとに A から K まで積み上げます。\n山札をタップすると1枚または3枚めくれます（設定で変更可能）。空いた列には K を置けます。\nカードをタップして選択・移動でき、裏向きの札がすべて開いたらオートコンプリートが使えます。',

  'game.freecell.name': 'フリーセル',
  'game.freecell.badge': 'オープンソリティア',
  'game.freecell.tagline': '全52枚が表向き — 4つのフリーセルを戦略的に使い、全スートを整理しよう。',
  'game.freecell.help':
    '全52枚が8列に表向きで配られます。4つの組札に各スートを A から K まで積み上げましょう。\n場札は赤と黒を交互にして降順に重ねられます。\n4つのフリーセルは一時的な退避場所として1枚ずつ置け、空きセルや空き列が多いほどまとめて動かせる枚数が増えます。\nほぼすべての配札が戦略次第でクリア可能です。',

  'game.spider.name': 'スパイダーソリティア',
  'game.spider.badge': '1〜4スート',
  'game.spider.tagline': '10列の場札で、KからAまでの同スート列を8組完成させよう。',
  'game.spider.help':
    '10列の場札に降順でカードを重ねます。どのスートでも1つ大きい数字の上に置けますが、まとめて動かせるのは同じスートの連続列だけです。\n同じスートで K から A まで揃うと自動的に場から取り除かれます。\n山札をタップすると全10列に1枚ずつ配られます（先に空き列を埋める必要があります）。\n設定から 1スート・2スート・4スートの難易度を選べます。',

  'game.blackjack.name': 'ブラックジャック',
  'game.blackjack.badge': 'カジノ 21',
  'game.blackjack.tagline': 'ヒット・スタンド・ダブルダウン・スプリットを駆使してディーラーと21勝負。',
  'game.blackjack.help':
    'ベット額を決めてディールを押すと、ディーラーのアップカードに対して2枚の手札が配られます。\n数札はそのまま、絵札は10、Aは1または11として数えます。\nヒットでもう1枚引き、スタンドで勝負、ダブルで賭け金を倍にして最後の1枚を引き、同数ペアならスプリットできます。\n21を超えずにディーラーを上回れば勝ち。ナチュラルブラックジャックは 3:2 の配当です。',

  'game.mahjong.name': '上海ソリティア',
  'game.mahjong.badge': '牌マッチ',
  'game.mahjong.tagline': '重なった牌のピラミッドから、取れる同じ牌のペアを見つけて消していこう。',
  'game.mahjong.help':
    '取れる状態の同じ牌を2つ選んで盤面から取り除きます。\n上に牌が乗っておらず、かつ左か右のどちらかが空いている牌だけが選択できます。\n季節牌同士・花牌同士はそれぞれ任意の組み合わせでペアになります。\n詰まったらヒントやシャッフルを使い、設定からタートル・ピラミッド・アリーナの配置を切り替えられます。',

  'game.mastermind.name': 'マスターマインド',
  'game.mastermind.badge': '暗号解読',
  'game.mastermind.tagline': 'ヒットとブローの判定ペグを手がかりに、隠されたカラーコードを推理しよう。',
  'game.mastermind.help':
    'パレットから色を選ぶ（または 1〜8 キーを押す）ことで1行を埋め、確定を押します。\n黒ペグは色も位置も一致、白ペグは色は合っているが位置が違うことを表します。\n手数が尽きる前に隠された正確なカラーコードを推理しましょう。\n設定からコード長、色数、重複の可否を調整できます。',

  'game.fifteen.name': '15パズル',
  'game.fifteen.badge': 'スライドタイル',
  'game.fifteen.tagline': '必ず解ける 3×3・4×4・5×5 盤面で、数字タイルを順番通りに並べよう。',
  'game.fifteen.help':
    '空きマスと同じ行または列にあるタイルをクリック（または矢印キー / WASD）してスライドさせます。\n左上から昇順に数字を並べ、右下が空きマスになればクリアです。\nすべてのシャッフルは数学的に必ず解ける配置になっています。\n設定から 3×3、4×4、5×5 に挑戦し、最速タイムを更新しましょう。',

  'game.lightsout.name': 'ライツアウト',
  'game.lightsout.badge': 'トグルグリッド',
  'game.lightsout.tagline': '押したマスと上下左右が反転する盤面で、すべてのライトを消灯しよう。',
  'game.lightsout.help':
    '任意のマスをタップすると、そのマスと上下左右に隣接するライトの点灯・消灯が反転します。\n盤面のすべてのライトを消すとパズルクリアです。\n生成される盤面は必ず解けるようになっており、パー手数以内でのクリアを目指しましょう。\nヒントで次の一手を見られるほか、設定から 4×4・5×5・6×6 に切り替えられます。',

  'game.kenken.name': '賢賢（ケンケン）',
  'game.kenken.badge': '計算数独',
  'game.kenken.tagline': '行と列で数字を重複させずに、各ケージの四則演算条件を満たそう。',
  'game.kenken.help':
    'すべての行と列に 1〜N の数字を重複なく入れます。\n太線で囲まれた各ケージには目標値と演算子（+, −, ×, ÷）があり、中の数字でその計算結果を作る必要があります。\n同じ行や列で重複しなければ、ケージ内では同じ数字を使っても構いません。\nメモモードやヒントを活用でき、設定から 4×4・5×5・6×6 を選べます。',

  'game.floodit.name': 'フラッドイット',
  'game.floodit.badge': 'カラー塗りつぶし',
  'game.floodit.tagline': '左上から領域を広げ、制限手数以内に盤面全体を1色に染め上げよう。',
  'game.floodit.help':
    '塗りつぶし領域は左上のマスから始まります。\n色ボタンを選ぶ（またはその色のタイルをタップする）と、領域がその色に変わり隣接する同色タイルを吸収します。\n手数が尽きる前に盤面全体を1色へ統一すればクリアです。\n設定から 10×10・14×14・18×18 の盤面サイズを選べます。',

  'game.pegsolitaire.name': 'ペグソリティア',
  'game.pegsolitaire.badge': 'ジャンプパズル',
  'game.pegsolitaire.tagline': '縦横に隣のペグを飛び越して取り除き、最後の1本だけを残そう。',
  'game.pegsolitaire.help':
    'ペグを選び、縦横に隣接するペグを飛び越えて2マス先の空穴へ移動します。\n飛び越されたペグは盤面から取り除かれます。\n最後の1本になるまで飛び越し続けましょう。中央の穴に1本残ればパーフェクトクリアです。\n設定からイギリス式（33穴）とヨーロッパ式（37穴）を切り替えられます。',

  'game.pipes.name': 'パイプパズル',
  'game.pipes.badge': 'ネットウォーク',
  'game.pipes.tagline': 'パイプを回転させ、中央の電源からすべてのノードへ漏れなく通電しよう。',
  'game.pipes.help':
    'タイルをクリックまたはタップすると時計回りに90°回転します。右クリックでタイルを固定（ロック）できます。\n中央の電源につながったパイプはリアルタイムで光ります。\n切れ端を残さず、盤面のすべてのパイプが通電するように回転させましょう。\n設定から 5×5・7×7・9×9 のグリッドサイズを選べます。',

  'game.hanoi.name': 'ハノイの塔',
  'game.hanoi.badge': '定番ロジック',
  'game.hanoi.tagline': '円盤の塔をできるだけ少ない手数で右端の杭へ移し替えよう。',
  'game.hanoi.help':
    '移動元の杭をタップしてから移動先の杭をタップ（または 1・2・3 キー）して一番上の円盤を動かします。\n一度に動かせるのは1枚だけで、小さい円盤の上に大きい円盤を乗せることはできません。\nすべての円盤を右端の杭へ移せばクリアです。\n最短手数（2ⁿ − 1）を目指し、設定から円盤枚数（3〜8枚）を変更できます。',

  'game.pong.name': 'ポン',
  'game.pong.badge': 'アーケード対戦',
  'game.pong.tagline': '1人対AI またはローカル2人対戦で、相手のパドルを抜くショットを決めよう。',
  'game.pong.help':
    'W/S キー、上下矢印キー、またはキャンバス上のドラッグでパドルを動かします。\nパドルの端に近い位置でボールを打つと鋭い角度のショットになります。\n相手がボールを返せなければ得点です。\n設定から 1P対AI / 2Pローカルの切替や、速度・勝利点数を調整できます。',

  'game.invaders.name': 'スペースインベーダー',
  'game.invaders.badge': 'レトロシューター',
  'game.invaders.tagline': '迫りくるエイリアン編隊を迎え撃ち、トーチカで守りながらUFOを狙撃しよう。',
  'game.invaders.help':
    '左右矢印キー（または A/D）で砲台を移動し、Space で発射します（タッチ操作にも対応）。\nエイリアンが防衛ラインに到達する前に全滅させましょう。数が減るほど行進が速くなります。\n破壊可能な4つのシールドを盾にしつつ、ボーナス UFO を撃ち落として高得点を狙えます。\nウェーブをクリアして次の段階へ進み、ハイスコアを更新しましょう。',

  'game.asteroids.name': 'アステロイド',
  'game.asteroids.badge': 'ベクター宇宙',
  'game.asteroids.tagline': '旋回・推進・レーザーで分裂する小惑星を撃ち砕くベクター宇宙シューティング。',
  'game.asteroids.help':
    '左右キー（A/D）で旋回、上（W）で推進、Space でレーザー発射、H でハイパースペースワープします。\n大きな小惑星は撃つと中・小サイズへ分裂し、さらに撃つと消滅します。\n自機も弾も画面端から反対側へシームレスにつながっています。\n残機3を失う前にすべての小惑星を破壊すると次のウェーブへ進みます。',

  'game.simon.name': 'サイモンゲーム',
  'game.simon.badge': '音と光の記憶',
  'game.simon.tagline': '長くなる光と音のシーケンスを覚えて、ミスなく正確に再現しよう。',
  'game.simon.help':
    'スタートを押し、音とともに光るカラーパッドの順番をよく見ましょう。\nパッドをタップするか、1〜4 キー（または Q/W/A/S）で同じ順番を再現します。\nラウンドごとにシーケンスが1手ずつ長くなります。\n設定から高速モードや、1ミスで最初からやり直すストリクトモードを切り替えられます。',

  'game.yahtzee.name': 'ヤッツィー',
  'game.yahtzee.badge': 'ダイススコア',
  'game.yahtzee.tagline': '5個のサイコロを振って役を作り、13項目のスコアカードを埋めて高得点を狙おう。',
  'game.yahtzee.help':
    '1ターンに最大3回まで振れます。各ロールの合間にサイコロをタップしてキープ・解除できます。\n空いている役を選んで点数を確定します（スコアカード上でリアルタイムに獲得予定点が表示されます）。\n上段合計63点以上で35点ボーナス、2回目以降のヤッツィーは +100 点ボーナスが付きます。\n設定からソロでハイスコア狙いか、2人対戦かを選べます。',

  'game.battleship.name': 'バトルシップ',
  'game.battleship.badge': '海戦タクティクス',
  'game.battleship.tagline': '10×10の海域に5隻の艦隊を配置し、敵艦隊を先に全滅させよう。',
  'game.battleship.help':
    '自分の海域に5隻の艦船を手動配置（クリック配置・縦横回転）するか、自動配置を押します。\n「戦闘開始」を押し、敵海域のマスをクリックして砲撃します。\n赤が命中、白が外れです。自艦隊が沈む前に敵艦5隻をすべて撃沈すれば勝利です。\n設定から AI の難易度（初級・中級・上級）を変更できます。',

  'game.quoridor.name': 'コリドール',
  'game.quoridor.badge': '迷路レース',
  'game.quoridor.tagline': '壁を置いて相手を遠回りさせつつ、自分のコマを対岸へ最速で届けよう。',
  'game.quoridor.help':
    '自分の番では、コマを上下左右に1マス進める（隣接する相手コマを飛び越すことも可）か、壁を1枚置きます。\n持ち壁は10枚です。「移動」「横壁」「縦壁」の操作を切り替えて使います。\nどちらのプレイヤーもゴールへ到達する道を完全に塞ぐ壁の置き方はできません。\n先に反対側の辺のマスへ到達したコマの勝利です。',

  'game.xiangqi.name': 'シャンチー（中国将棋）',
  'game.xiangqi.badge': '中国将棋',
  'game.xiangqi.tagline': '楚河漢界・九宮・炮・王見王を備えた伝統の 9×10 中国将棋。',
  'game.xiangqi.help':
    '紅が先手で、駒は交点に置きます。帥/将と仕/士は3×3の九宮内のみ移動でき、帥と将が間に駒なく向かい合うことは禁止です。\n相/象は斜め2マス移動（途中に駒があると不可）で河を越えられず、傌/馬は桂馬状に動きますが進行方向の隣に駒があると塞がれます。\n炮/砲は車のように動きますが駒を取る際は必ず1つ飛び越え、兵/卒は河を越えると横にも進めます。\n相手の将を詰みまたは動けなくすれば勝利です。設定で英語表記も切り替えられます。',

  'game.shogi.name': '将棋',
  'game.shogi.badge': '本将棋',
  'game.shogi.tagline': '成り・持ち駒の打ち込みまで完全対応した本格 9×9 本将棋。',
  'game.shogi.help':
    '先手（下側）から指し、尖った駒の向きが進む方向を示します。\n敵陣3段目への進入・内部移動・脱出時に多くの駒が「成り」でパワーアップできます。\n取った相手の駒は持ち駒（駒台）に加わり、手番でほぼ任意の空きマスに打てます（二歩など禁じ手を除く）。\n相手の玉を詰ませれば勝利です。設定から英語ラベル表示も切り替えられます。',

  // 44 Games: Hub Card Highlights (3 bullets separated by \n)
  'game.2048.highlights':
    '4×4・5×5盤面 · 目標タイル設定\n矢印キー・WASD・スワイプ操作\n1手戻す & エンドレスモード',
  'game.minesweeper.highlights':
    '9×9・12×12・16×16の盤面\n初手クリックは必ず安全\nタップ旗立て & コード開け対応',
  'game.sudoku.highlights':
    '初級・中級・上級の自動生成\nメモ自動消去 & 重複チェック切替\nキーボード & タッチ数字パッド',
  'game.nonogram.highlights':
    '5×5・8×8・10×10の自動生成\n完成した列に自動で×マーク\n塗り / ×切替 + ミス判定',
  'game.snake.highlights':
    'ゆっくり・ふつう・高速の3段階\n壁あり/ワープ切替 · 3種の盤面サイズ\nスワイプ・十字キー・キーボード対応',
  'game.blocks.highlights':
    'ゴースト表示 & NEXT予告を切替\n開始レベル設定（1〜8）\nハードドロップ・壁蹴り & タッチバー',
  'game.breakout.highlights':
    '球速・パドル幅・残機をカスタマイズ\n滑らか60fps描画 + 耐久ブロック\nドラッグ・マウス・キーボード操作',
  'game.connect4.highlights':
    '初級・中級・上級のミニマックスAI\n2人対戦（ローカル）+ 待った機能\n列クリック/タップまたは1〜7キー',
  'game.reversi.highlights':
    '局面評価AI（初級・中級・上級）\n2人ローカル対戦 + 着手ヒント\n自動パス & 角取り戦略',
  'game.checkers.highlights':
    '強制連続ジャンプ & キング昇格\n初級・中級・上級のαβ探索AI\n2人ローカル対戦 + 待った機能',
  'game.mancala.highlights':
    '各ポケットの石数を3・4・5個から選択\n連続手番 & 向かい側の石取りルール\nミニマックスAI + 2人ローカル対戦',
  'game.dotsboxes.highlights':
    '4×4・5×5・6×6のマス目サイズ\n連鎖を読むAI + 2人対戦モード\n快適なタッチ判定 & 連続手番',
  'game.gomoku.highlights':
    '星付き13×13・15×15の碁盤\n脅威評価AI + 2人対戦モード\n勝利ライン強調表示 & 待った',
  'game.uttt.highlights':
    '次に打てる小盤面をハイライト表示\nαβ探索AI + 2人対戦モード\n2分で決着する濃密タクティクス',
  'game.chess.highlights':
    '白・黒選択のAI対戦 & 2人対戦\nキャスリング・アンパッサン・昇格選択\nチェック警告・持ち駒表示 & 待った',
  'game.hex.highlights':
    '7×7・9×9・11×11のひし形六角盤\nパイ・ルール（2手目交換）切替\n最短経路AI + 勝利ルート強調',
  'game.go.highlights':
    '9×9・13×13 & PC向け19×19路盤\nアゲハマ・コウ規則・中国ルール計算\n着手プレビュー・パス & 待った',
  'game.morris.highlights':
    '24交点の多重四角SVGボード\n配置・移動・フライイング（任意）\nミル成立の駒取り + AI & 2人対戦',
  'game.backgammon.highlights':
    '24ポイント・バー・ベアオフ完全対応\nピップ数表示 & 移動先ハイライト\n多手読みAI + 2人対戦モード',
  'game.hnefatafl.highlights':
    '7×7ブランドゥブ & 9×9タブルト盤\n防衛側・攻撃側を選んでAI対戦\n挟み取りルール & 四隅への脱出',
  'game.wordplay.highlights':
    'デイリー問題 + 無制限フリープレイ\nハードモード & ハイコントラスト配色\n連勝数・クリア数を自動記録',
  'game.memory.highlights':
    '4×4リラックス & 6×4チャレンジ\nカード表示時間を好みに調整\n連続コンボ得点 & タイマー',
  'game.klondike.highlights':
    '1枚めくり & 3枚めくりモード\nタップ移動・元に戻す・自動完成\n手数カウント & 最速タイム記録',
  'game.freecell.highlights':
    '複数枚のスーパー移動に対応\n安全な組札への自動移動 & 元に戻す\n最初から全52枚が見える完全情報戦',
  'game.spider.highlights':
    '1スート・2スート・4スートの難易度\n同柄K→A完成で自動クリア\n無制限の元に戻す & スコア記録',
  'game.blackjack.highlights':
    '6デック仕様 · ナチュラル3:2配当\nヒット・スタンド・ダブル・スプリット\nチップ賭け & 無料リロード対応',
  'game.mahjong.highlights':
    'タートル・ピラミッド・アリーナ配置\n必ず解ける配牌保証 + ヒント機能\n手詰まり自動検知 & シャッフル',
  'game.fifteen.highlights':
    '解ける3×3・4×4・5×5シャッフル\n複数タイル一括スライド + 矢印キー\n手数カウント & 最速タイマー',
  'game.lightsout.highlights':
    '必ず解ける4×4・5×5・6×6盤面\n最短パー手数表示 & リアルタイムヒント\n盤面リセット & 新規問題生成',
  'game.kenken.highlights':
    '4×4・5×5・6×6ケージ自動生成\nメモ機能・重複＆計算チェック\nキーボード入力・ヒント & タイマー',
  'game.floodit.highlights':
    '10×10・14×14・18×18カラー盤面\nパレットorマス直接タップ + 元に戻す\n塗りつぶし率％ & 残り手数表示',
  'game.pegsolitaire.highlights':
    '英国式（33穴）& 欧州式（37穴）盤面\n飛び先ハイライト & 自動ジャンプ\n全手順アンドゥ & 中央1本クリア',
  'game.pipes.highlights':
    '5×5・7×7・9×9全域木ネットワーク\n通電ルートがリアルタイム発光\n右クリックで確定タイルをロック',
  'game.mastermind.highlights':
    '4〜5桁コード · 6色または8色\n重複許可切替 & 数字ラベル表示\nパレット操作 + 1〜8キー対応',
  'game.hanoi.highlights':
    '円盤3〜8枚 · 最短2ⁿ−1手を表示\nポールをタップまたは1・2・3キー\n全手順アンドゥ & 鮮明な円盤配色',
  'game.pong.highlights':
    '1P対AI（3段階）& 2Pローカル\n角度スピン物理 & ボール速度設定\nキーボード + タッチ/ドラッグ操作',
  'game.invaders.highlights':
    '5×11のドット絵エイリアン編隊\n破壊できる4基のシールド & UFO\n加速する行進テンポ + タッチ操作',
  'game.asteroids.highlights':
    '360°推進・慣性 & 画面端ワープ\n大→中→小へ分裂する小惑星\nハイパースペース + モバイルボタン',
  'game.simon.highlights':
    'Web Audio合成のサウンドパッド\n通常・高速 + ストリクトモード\nタップまたは1〜4 / Q-W-A-Sキー',
  'game.yahtzee.highlights':
    '全13項目のスコア表 + ボーナス\n獲得予定点のリアルタイム表示\nソロ記録挑戦 & 2人ローカル対戦',
  'game.battleship.highlights':
    '手動回転配置 & ワンタップ自動配置\n探索・追撃AI（3段階の難易度）\nPC並列表示 & モバイルタブ切替',
  'game.quoridor.highlights':
    '9×9盤面 · 各プレイヤー壁10枚\nBFS経路チェック & 飛び越し対応\n最短経路AI + 2人対戦 & 待った',
  'game.xiangqi.highlights':
    '楚河漢界・九宮・炮など本格ルール\n漢字表記 & 英語ラベル切替\nαβ探索AI（3段階）& 2人ローカル',
  'game.shogi.highlights':
    '成り & 駒台からの打ち込み対応\n二歩・詰み判定 + 漢字/英語切替\nαβ探索AI（3段階）& 2人ローカル',

  // Extra HUD Pills
  'pill.Grid': 'グリッド',
  'pill.Hints': 'ヒント',

  // Sound Volume
  'shell.soundOff': 'オフ',
  'shell.soundSoft': '控えめ',
  'shell.soundNormal': '標準',

  // Daily Challenges
  'daily.hubTitle': '今日のチャレンジ',
  'daily.streakBadge': '{count}日連続',
  'daily.done': 'クリア済み',
  'daily.play': 'デイリーに挑戦',
  'daily.activeBanner': 'デイリーチャレンジ · {date}',
  'daily.completedBanner': 'デイリーチャレンジ達成 · {date}',

  // Stats & Backup
  'stats.button': '成績',
  'stats.openTitle': '成績とバックアップ',
  'stats.modalTitle': '成績とデータバックアップ',
  'stats.played': 'プレイ数',
  'stats.wins': '勝利数',
  'stats.winRate': '勝率',
  'stats.bestStreak': '最高連勝',
  'stats.dailyStreak': 'デイリー連続',
  'stats.gamesTried': 'プレイ済み',
  'stats.perGame': 'ゲーム別の成績',
  'stats.empty': 'ゲームをプレイすると成績が記録されます。',
  'stats.backupTitle': 'バックアップと復元',
  'stats.backupDesc': '成績・デイリー記録・お気に入り・設定をJSONファイルに書き出したり、以前のバックアップから復元できます。',
  'stats.export': 'JSONを書き出す',
  'stats.import': 'JSONを読み込む',
  'stats.reset': '成績をリセット',
  'stats.confirmReset': 'リセットを確定',
  'stats.exportDone': 'バックアップJSONをダウンロードしました。',
  'stats.importDone': '{games}件のゲーム記録と{days}日分のデイリー記録を復元しました。',
  'stats.importError': '無効なバックアップファイルです。正しいJSONファイルを選択してください。',
  'stats.resetDone': 'すべての成績とデイリー記録を消去しました。',

  // Common In-Game Controls & Actions
  'ui.undo': '元に戻す',
  'ui.hint': 'ヒント',
  'ui.notes': 'メモ',
  'ui.notesOn': 'メモ ON',
  'ui.notesOff': 'メモ OFF',
  'ui.erase': '消去',
  'ui.clear': 'クリア',
  'ui.reset': 'リセット',
  'ui.restart': 'やり直す',
  'ui.newGame': '新しいゲーム',
  'ui.newDeal': '配り直す',
  'ui.playAgain': 'もう一度遊ぶ',
  'ui.keepPlaying': '続ける',
  'ui.continue': '続ける',
  'ui.start': 'スタート',
  'ui.startGame': 'ゲーム開始',
  'ui.pause': '一時停止',
  'ui.resume': '再開',
  'ui.pass': 'パス',
  'ui.resign': '投了',
  'ui.deal': '配る',
  'ui.hit': 'ヒット',
  'ui.stand': 'スタンド',
  'ui.double': 'ダブル',
  'ui.split': 'スプリット',
  'ui.roll': '振る',
  'ui.rollDice': 'サイコロを振る',
  'ui.autoComplete': '自動完了',
  'ui.rotate': '回転',
  'ui.shuffle': 'シャッフル',
  'ui.check': 'チェック',
  'ui.submit': '決定',
  'ui.fire': '発射',
  'ui.ready': '準備完了',
  'ui.flag': '旗',
  'ui.flagMode': '旗モード',
  'ui.reveal': '開く',
  'ui.fill': '塗る',
  'ui.mark': '印',
  'ui.move': '移動',
  'ui.wall': '壁',
  'ui.placeWall': '壁を置く',
  'ui.promote': '成る',
  'ui.skip': 'スキップ',
  'ui.next': '次へ',
  'ui.nextRound': '次のラウンド',
  'ui.back': '戻る',
  'ui.confirm': '確定',
  'ui.cancel': 'キャンセル',
  'ui.on': 'オン',
  'ui.off': 'オフ',
  'ui.daily': 'デイリー',
  'ui.freePlay': 'フリープレイ',
  'ui.random': 'ランダム',
  'ui.autoPlace': '自動配置',
  'ui.drop': 'ドロップ',
  'ui.hold': 'ホールド',
  'ui.left': '左',
  'ui.right': '右',
  'ui.up': '上',
  'ui.down': '下',
  'ui.bet': 'ベット',
  'ui.allIn': 'オールイン',
  'ui.clearBet': 'ベット解除',
  'ui.rebet': '再ベット',
  'ui.score': 'スコア',
  'ui.watch': '注目…',
  'ui.repeat': 'あなたの番 — 繰り返そう！',

  // Common In-Game Settings & Modes
  'ui.difficulty': '難易度',
  'ui.easy': 'かんたん',
  'ui.medium': 'ふつう',
  'ui.hard': 'むずかしい',
  'ui.mode': 'モード',
  'ui.vsAi': '対AI',
  'ui.twoPlayers': '2人対戦',
  'ui.passAndPlay': '交互にプレイ',
  'ui.gridSize': 'グリッドサイズ',
  'ui.boardSize': '盤面サイズ',
  'ui.targetTile': '目標タイル',
  'ui.speed': 'スピード',
  'ui.slow': '遅い',
  'ui.normal': '標準',
  'ui.fast': '速い',
  'ui.drawMode': 'ドロー設定',
  'ui.draw1': '1枚引き',
  'ui.draw3': '3枚引き',
  'ui.suits': 'スート数',
  'ui.suit1': '1スート',
  'ui.suit2': '2スート',
  'ui.suit4': '4スート',
  'ui.showHints': 'ヒントを表示',
  'ui.showLegalMoves': '合法手を表示',
  'ui.showConflicts': '重複をハイライト',
  'ui.highlightMatching': '同じ数字をハイライト',
  'ui.autoClearNotes': 'メモを自動消去',
  'ui.autoCross': '完成ラインを自動×印',
  'ui.showMistakes': 'ミスをハイライト',
  'ui.chordClick': '数字タップで周囲を開く',
  'ui.ghostPiece': 'ゴースト表示',
  'ui.wrapWalls': '壁を通り抜ける',
  'ui.hardMode': 'ハードモード',
  'ui.playAs': '担当側',
  'ui.firstPlayer': '先攻',
  'ui.dealerHitsSoft17': 'ディーラーはソフト17でヒット',
  'ui.allowDuplicates': '重複カラーを許可',
  'ui.discs': '円盤の数',
  'ui.layout': 'レイアウト',
  'ui.startingLevel': '開始レベル',
  'ui.komi': 'コミ',
  'ui.sound': 'サウンド',

  // Sides / Colors / Roles
  'ui.white': '白',
  'ui.black': '黒',
  'ui.red': '赤',
  'ui.blue': '青',
  'ui.yellow': '黄',
  'ui.green': '緑',
  'ui.orange': '橙',
  'ui.dark': '黒',
  'ui.light': '白',
  'ui.you': 'あなた',
  'ui.ai': 'AI',
  'ui.player1': 'プレイヤー1',
  'ui.player2': 'プレイヤー2',
  'ui.dealer': 'ディーラー',
  'ui.sente': '先手',
  'ui.gote': '後手',
  'ui.defenders': '防衛側',
  'ui.attackers': '攻撃側',

  // Status & Win/Loss Banners
  'ui.youWin': '勝利！',
  'ui.youLost': '敗北',
  'ui.victory': '勝利！',
  'ui.defeat': '敗北',
  'ui.gameOver': 'ゲームオーバー',
  'ui.draw': '引き分け！',
  'ui.stalemate': 'ステイルメイト！',
  'ui.push': 'プッシュ — 引き分け',
  'ui.blackjack': 'ブラックジャック！',
  'ui.bust': 'バースト！',
  'ui.inCheck': 'チェック！',
  'ui.checkmate': 'チェックメイト！',
  'ui.yourTurn': 'あなたの番',
  'ui.aiThinking': 'AIが思考中…',
  'ui.aiWins': 'AIの勝利！',
  'ui.winnerWins': '{winner}の勝利！',
  'ui.turnOf': '{player}の番',
  'ui.puzzleSolved': 'パズルクリア！',
  'ui.levelComplete': 'レベルクリア！',
  'ui.newBest': '自己ベスト更新！',
  'ui.paused': '一時停止中',
  'ui.tapToStart': 'タップまたはスペースキーで開始',
  'ui.readyToPlay': 'プレイ準備完了',
  'ui.noMovesLeft': '動かせる手がありません',
  'ui.solvedIn': '{time}でクリア',
  'ui.finalScore': 'スコア: {score}',
  'ui.movesCount': '{moves}手',
  'ui.choosePromotion': '昇格する駒を選択',
  'ui.promoteQuestion': '成りますか？',
  'ui.yes': 'はい',
  'ui.no': 'いいえ',
  'ui.placeShips': '艦隊を配置してください',
  'ui.battlePhase': '敵海域を砲撃しよう',
  'ui.hitResult': '命中！',
  'ui.missResult': 'ハズレ',
  'ui.sunkShip': '撃沈！',
  'ui.enterLetters': '5文字入力してください',
  'ui.wordWas': '正解は {word} でした',
};
