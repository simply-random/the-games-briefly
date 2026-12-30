import type { Messages } from './en';

export const messages: Messages = {
  // Brand & Hub
  'app.title': 'The Games, Briefly',
  'hub.subtitle': '가볍게 한 판 · 오프라인 지원 {count}개 게임 · 전적 및 설정 공유',
  'hub.statsSummary': ' · {wins}승 / {played}판',
  'hub.footer': '© 2026 simply-random. All rights reserved.',
  'hub.group.puzzle': '퍼즐 — 숫자와 그리드',
  'hub.group.card': '카드 & 솔리테어 — 클래식 덱',
  'hub.group.arcade': '아케이드 — 반사 신경과 리듬',
  'hub.group.tabletop': '보드게임 — AI 또는 2인 대전',
  'hub.group.logic': '퀵 로직 — 단어와 기억력',
  'hub.stat.bestTime': '최고 {time} · {wins}승',
  'hub.stat.wins': '{wins}승',
  'hub.stat.winsStreak': '{wins}승 · {streak}연승',
  'hub.stat.bestScore': '최고 {score}',
  'hub.stat.played': '{played}판',
  'hub.searchPlaceholder': '게임 검색…',
  'hub.searchClear': '검색 지우기',
  'hub.filter.all': '전체',
  'hub.filter.favorites': '즐겨찾기',
  'hub.filter.puzzle': '퍼즐',
  'hub.filter.card': '카드',
  'hub.filter.arcade': '아케이드',
  'hub.filter.tabletop': '보드',
  'hub.filter.logic': '로직',
  'hub.view.compact': '간단 보기',
  'hub.view.detailed': '자세히 보기',
  'hub.random': '랜덤',
  'hub.randomTitle': '랜덤 게임 실행',
  'hub.recent': '최근 플레이',
  'hub.favoriteAdd': '즐겨찾기에 고정',
  'hub.favoriteRemove': '즐겨찾기 해제',
  'hub.empty': '조건에 맞는 게임이 없습니다.',
  'hub.emptyFavorites': '즐겨찾기가 아직 없습니다 — 게임의 ★ 버튼을 눌러 고정하세요.',
  'hub.resetFilters': '모든 게임 보기',

  // Theme & Language
  'theme': '테마',
  'theme.auto': '자동',
  'theme.light': '라이트',
  'theme.dark': '다크',
  'language': '언어',
  'language.auto': '자동',

  // GameShell & Modal
  'shell.allGames': '모든 게임',
  'shell.mute': '음소거',
  'shell.unmute': '소리 켜기',
  'shell.settings': '설정',
  'shell.howToPlay': '게임 방법',
  'shell.newGame': '새 게임',
  'shell.helpTitle': '{title} 게임 방법',
  'shell.settingsTitle': '{title} 설정',
  'shell.gameOptions': '게임 옵션',
  'shell.appearanceFeedback': '화면 및 피드백',
  'shell.soundEffects': '효과음',
  'shell.haptics': '진동 피드백 (모바일)',
  'shell.highContrast': '고대비 색상',
  'modal.close': '닫기',
  'modal.gotIt': '확인',

  // Common HUD Pill Labels
  'pill.Score': '점수',
  'pill.Best': '최고',
  'pill.Wins': '승리',
  'pill.Time': '시간',
  'pill.Moves': '이동',
  'pill.Level': '레벨',
  'pill.Lines': '라인',
  'pill.Lives': '목숨',
  'pill.Mines': '지뢰',
  'pill.Flags': '깃발',
  'pill.Streak': '연승',
  'pill.Solved': '완료',
  'pill.Pairs': '짝',
  'pill.Mistakes': '실수',
  'pill.Dark': '어두움',
  'pill.Light': '밝음',
  'pill.Black': '흑',
  'pill.White': '백',
  'pill.Red': '빨강',
  'pill.Yellow': '노랑',
  'pill.Blue': '파랑',
  'pill.Orange': '주황',
  'pill.You': '나',
  'pill.AI': 'AI',
  'pill.P1': 'P1',
  'pill.P2': 'P2',
  'pill.Turn': '차례',
  'pill.Captures': '따낸 돌',
  'pill.Pips': '핍',
  'pill.Defenders': '수비',
  'pill.Attackers': '공격',
  'pill.Stones': '돌',
  'pill.Boxes': '상자',
  'pill.Left': '남음',
  'pill.Target': '목표',
  'pill.Phase': '단계',
  'pill.Board': '보드',
  'pill.Mode': '모드',
  'pill.Round': '라운드',
  'pill.Bankroll': '보유금',
  'pill.Bet': '베팅',
  'pill.Runs': '완성',
  'pill.Par': '기준',
  'pill.Pegs': '페그',
  'pill.Optimal': '최적',
  'pill.Wave': '웨이브',
  'pill.Walls': '벽',
  'pill.Ships': '함선',
  'pill.Rolls': '굴림',
  'pill.Flooded': '영역',
  'pill.Powered': '전원',
  'pill.Hand': '핸드',
  'pill.Dealer': '딜러',
  'pill.Sente': '선수',
  'pill.Gote': '후수',
  'pill.Foundations': '기초',
  'pill.Free': '빈 칸',
  'pill.Stock': '덱',

  // 44 Games: Name, Badge, Tagline & Instructions (help)
  'game.2048.name': '2048',
  'game.2048.badge': '슬라이드 퍼즐',
  'game.2048.tagline': '4×4 또는 5×5 격자에서 같은 숫자 타일을 밀어 합쳐 2048과 그 이상에 도전하세요.',
  'game.2048.help':
    '방향키, WASD 또는 스와이프로 보드의 모든 타일을 한쪽으로 밉니다.\n같은 숫자의 타일이 부딪히면 합쳐져 두 배의 숫자가 됩니다.\n목표 타일(기본 2048)을 만들면 승리하며, 무한 모드로 계속 도전할 수 있습니다.\n되돌리기로 한 수 무를 수 있고, 설정에서 보드 크기와 목표 숫자를 바꿀 수 있습니다.',

  'game.minesweeper.name': '지뢰찾기',
  'game.minesweeper.badge': '클래식 그리드',
  'game.minesweeper.tagline': '안전한 칸을 열고 숨겨진 지뢰에 깃발을 꽂아 최대한 빠르게 판을 비우세요.',
  'game.minesweeper.help':
    '칸을 클릭하거나 탭해 엽니다. 첫 번째 선택은 항상 안전합니다.\n숫자는 해당 칸 주변 8방향에 인접한 지뢰의 개수를 뜻합니다.\n우클릭(또는 깃발 모드 전환)으로 지뢰로 의심되는 칸에 깃발을 표시하세요.\n열린 숫자 주변에 숫자만큼 깃발을 꽂았다면, 숫자를 클릭해 나머지 인접 칸을 한 번에 열 수 있습니다.',

  'game.sudoku.name': '스도쿠',
  'game.sudoku.badge': '숫자 로직',
  'game.sudoku.tagline': '매번 새로 생성되는 9×9 논리 퍼즐. 메모, 중복 강조, 힌트를 지원합니다.',
  'game.sudoku.help':
    '모든 가로줄, 세로줄, 3×3 박스에 1부터 9까지의 숫자를 중복 없이 채우세요.\n칸을 선택한 뒤 숫자를 탭하거나 키보드 1–9를 누르세요(Backspace로 지우기).\n메모 모드를 켜면 칸 안에 후보 숫자를 적어둘 수 있습니다.\n막히면 힌트를 사용하고, 설정에서 난이도와 중복 강조 기능을 조절하세요.',

  'game.nonogram.name': '노노그램',
  'game.nonogram.badge': '피크로스',
  'game.nonogram.tagline': '행과 열의 숫자 힌트로 칸을 채워 숨겨진 픽셀 그림을 완성하세요.',
  'game.nonogram.help':
    '각 숫자 힌트는 해당 행이나 열에서 연속으로 칠해지는 칸의 길이를 나타냅니다.\n연속된 묶음 사이에는 최소 한 칸 이상의 빈칸이 있어야 합니다.\n탭해서 칸을 칠하고, × 표시 모드(또는 우클릭)로 빈칸을 표시해 제외할 수 있습니다.\n필요한 모든 칸을 칠하면 숨겨진 픽셀 그림이 완성됩니다.',

  'game.snake.name': '스네이크',
  'game.snake.badge': '레트로 아케이드',
  'game.snake.tagline': '네온 뱀을 조종해 빛나는 사과를 먹으며 벽이나 몸에 부딪히지 않고 길어지세요.',
  'game.snake.help':
    '방향키, WASD, 스와이프 또는 화면의 방향 패드로 뱀을 조종합니다.\n빛나는 사과를 먹으면 점수가 오르고 몸이 길어집니다.\n자신의 꼬리에 부딪히지 마세요(벽 통과 모드가 꺼져 있으면 벽에도 주의하세요).\n설정에서 속도, 격자 크기, 벽 동작 방식을 바꿀 수 있습니다.',

  'game.blocks.name': '블록',
  'game.blocks.badge': '낙하 블록',
  'game.blocks.tagline': '떨어지는 테트로미노를 회전하고 쌓아 줄을 지우고 콤보 보너스를 얻으세요.',
  'game.blocks.help':
    '좌우 방향키나 A/D로 이동, 위/W로 회전, 아래/S로 빠르게 내리기, Space로 즉시 내리기를 합니다.\n가로 한 줄을 빈틈없이 채우면 줄이 사라지며 콤보 보너스를 얻습니다.\n한 번에 여러 줄을 지울수록 높은 점수를 받고 레벨과 속도가 올라갑니다.\n설정에서 고스트 블록 미리보기와 시작 레벨을 조정할 수 있습니다.',

  'game.breakout.name': '벽돌깨기',
  'game.breakout.badge': '브릭 브레이커',
  'game.breakout.tagline': '패들로 공을 튕겨 여러 층의 벽돌을 부수고 다음 레벨로 올라가세요.',
  'game.breakout.help':
    '마우스, 터치 드래그 또는 좌우 방향키로 패들을 움직입니다.\n공을 튕겨 모든 벽돌을 부수세요. 강화 벽돌은 여러 번 맞혀야 깨집니다.\n패들 양쪽 끝부분으로 공을 받아내면 더 날카로운 각도로 튕겨 나갑니다.\n목숨을 모두 잃기 전에 벽돌을 다 깨면 다음 레벨로 진행합니다.',

  'game.connect4.name': '커넥트 4',
  'game.connect4.badge': '테이블탑 AI',
  'game.connect4.tagline': '7개 열에 디스크를 떨어뜨려 상대보다 먼저 4개를 일렬로 연결하세요.',
  'game.connect4.help':
    '번갈아 가며 7개 열 중 원하는 곳에 색깔 디스크를 떨어뜨립니다(클릭 또는 1–7 키).\n디스크는 해당 열의 가장 아래 빈칸으로 떨어집니다.\n가로, 세로 또는 대각선으로 먼저 4개를 연결하는 플레이어가 승리합니다.\n설정에서 AI 난이도나 2인 로컬 대전 모드를 선택할 수 있습니다.',

  'game.reversi.name': '리버시',
  'game.reversi.badge': '전략 AI',
  'game.reversi.tagline': '상대의 돌을 양쪽에서 감싸 뒤집으며 8×8 보드를 장악하세요.',
  'game.reversi.help':
    '상대의 돌 하나 이상을 가로, 세로 또는 대각선 일직선으로 양쪽에서 감쌀 수 있는 위치에 돌을 놓습니다.\n감싸인 상대의 돌은 모두 내 색깔로 뒤집힙니다.\n둘 수 있는 곳이 없으면 차례가 자동으로 넘어갑니다.\n보드가 가득 차거나 양쪽 모두 둘 곳이 없을 때 돌이 더 많은 쪽이 승리합니다.',

  'game.checkers.name': '체커',
  'game.checkers.badge': '클래식 보드',
  'game.checkers.tagline': '클래식 8×8 보드에서 점프, 연속 잡기, 킹 승급으로 승부를 가리세요.',
  'game.checkers.help':
    '말은 어두운 칸을 따라 대각선 앞으로 한 칸씩 이동합니다.\n인접한 상대 말 너머가 비어 있으면 뛰어넘어 잡을 수 있으며, 잡기와 연속 잡기는 의무입니다.\n상대쪽 끝줄에 도달하면 킹으로 승급해 앞뒤 대각선 모두 이동하고 잡을 수 있습니다.\n상대의 모든 말을 잡거나 움직일 수 없게 만들면 승리합니다.',

  'game.mancala.name': '만칼라',
  'game.mancala.badge': '구멍과 돌',
  'game.mancala.tagline': '칼라 구멍에 돌을 뿌려 추가 턴을 얻고 맞은편 상대의 돌을 가져오세요.',
  'game.mancala.help':
    '내 쪽 6개 구멍 중 하나를 고르면 돌을 반시계 방향으로 한 개씩 뿌립니다(상대 저장소는 건너뜁니다).\n마지막 돌이 내 저장소에 들어가면 추가 턴을 얻습니다.\n마지막 돌이 내 쪽 빈 구멍에 들어가면 그 돌과 맞은편 상대 구멍의 돌을 모두 가져옵니다.\n한쪽 구멍이 모두 비면 남은 돌은 각 소유자의 저장소로 들어가며, 돌이 더 많은 쪽이 승리합니다.',

  'game.dotsboxes.name': '점과 상자',
  'game.dotsboxes.badge': '영역 그리드',
  'game.dotsboxes.tagline': '선을 그어 상자를 완성해 보너스 턴을 얻고 연쇄 종반전에서 상대를 이기세요.',
  'game.dotsboxes.help':
    '인접한 두 점 사이의 빈 선분을 탭해 선을 긋습니다.\n1×1 상자의 네 번째 변을 완성하면 그 상자를 차지하고 즉시 보너스 턴을 얻습니다.\n긴 연쇄 구간을 조심하세요 — 때로는 두 상자를 양보해 더 큰 연쇄를 차지할 수 있습니다.\n모든 선이 그어졌을 때 상자를 더 많이 차지한 플레이어가 승리합니다.',

  'game.gomoku.name': '오목',
  'game.gomoku.badge': '오목',
  'game.gomoku.tagline': '나무 바둑판에 돌을 놓아 상대보다 먼저 다섯 개를 한 줄로 연결하세요.',
  'game.gomoku.help':
    '흑이 먼저 두며, 번갈아 가며 빈 교차점에 돌을 놓습니다.\n상대의 위협을 막으면서 열린 3과 4를 만들어 공격하세요.\n가로, 세로 또는 대각선으로 5개 이상의 돌을 끊김 없이 먼저 연결하면 승리합니다.\n설정에서 13×13 또는 15×15 보드 크기와 2인 대전 모드를 선택할 수 있습니다.',

  'game.uttt.name': '얼티밋 틱택토',
  'game.uttt.badge': '메타 전략',
  'game.uttt.tagline': '작은 3×3 보드를 이겨 큰 보드를 차지하세요 — 나의 한 수가 상대의 다음 보드를 결정합니다.',
  'game.uttt.help':
    '9개의 작은 3×3 틱택토 보드가 모여 하나의 큰 3×3 메타 보드를 이룹니다.\n내가 둔 작은 칸의 위치에 따라 상대가 다음에 두어야 할 작은 보드가 결정됩니다.\n지정된 작은 보드가 이미 끝났거나 가득 찼다면, 상대는 열려 있는 어느 작은 보드에나 둘 수 있습니다.\n큰 메타 보드에서 작은 보드 3개를 한 줄로 먼저 이기면 승리합니다.',

  'game.chess.name': '체스',
  'game.chess.badge': '정식 규칙 AI',
  'game.chess.tagline': '캐슬링, 앙파상, 프로모션까지 완벽 지원하는 정통 8×8 전략 대결.',
  'game.chess.help':
    '기물을 클릭하면 이동 가능한 칸이 표시되며, 강조된 칸을 클릭해 이동합니다.\n캐슬링, 앙파상, 폰 프로모션, 체크, 체크메이트, 스테일메이트, 50수 규칙 및 기물 부족 무승부를 모두 지원합니다.\n내 킹을 지키면서 상대 킹을 체크메이트하면 승리합니다.\n설정에서 진영, AI 난이도, 2인 대전 모드를 선택할 수 있습니다.',

  'game.hex.name': '헥스',
  'game.hex.badge': '연결 전략',
  'game.hex.tagline': '육각 격자에서 마주 보는 내 색깔 변을 연결하세요 — 무승부가 없는 순수 전략 게임.',
  'game.hex.help':
    '번갈아 가며 빈 육각형 칸에 자기 색깔의 돌을 놓습니다.\n마주 보는 내 색깔의 두 변을 끊기지 않는 돌의 연결로 이으면 승리합니다.\n파이 규칙이 켜져 있으면 후공이 2턴째에 진영을 맞바꾸어 선공 유리함을 균형 맞출 수 있습니다.\n헥스는 무승부가 절대 나오지 않으며 반드시 한쪽이 연결에 성공합니다.',

  'game.go.name': '바둑',
  'game.go.badge': '9×9 – 19×19',
  'game.go.tagline': '9×9, 13×13부터 정식 19×19 바둑판까지, 집을 짓고 돌을 따내며 겨루세요.',
  'game.go.help':
    '흑이 먼저 두며, 교차점에 돌을 놓아 빈 영역을 둘러싸 집을 짓고 상대 돌을 따냅니다.\n인접한 빈 교차점(활로)이 하나도 남지 않은 돌 무리는 따내어져 판에서 제거됩니다.\n자충수와 직전 국면을 바로 반복하는 패(Ko)는 금지됩니다.\n더 둘 곳이 없으면 패스하며, 양쪽 연속 패스 시 종료되어 집과 돌을 합산합니다(중국 규칙, 덤 6.5).',

  'game.morris.name': '나인 멘스 모리스',
  'game.morris.badge': '고대 클래식',
  'game.morris.tagline': '배치, 이동, 비행 단계를 거치며 3목 밀을 만들어 상대의 돌을 제거하세요.',
  'game.morris.help':
    '1단계(배치): 번갈아 가며 9개의 돌을 빈 교차점에 놓습니다.\n2단계(이동): 선을 따라 인접한 빈 점으로 돌을 옮깁니다. 돌이 3개 남으면 어느 빈 점으로나 날아갈 수 있습니다(설정 시).\n일직선 3목(밀)을 완성하면 밀에 속하지 않은 상대 돌 1개를 제거할 수 있습니다(모두 밀이면 아무 돌이나 가능).\n상대 돌을 2개로 줄이거나 움직일 수 없게 만들면 승리합니다.',

  'game.backgammon.name': '백개먼',
  'game.backgammon.badge': '주사위 레이스',
  'game.backgammon.tagline': '주사위를 굴려 홀로 선 말을 잡고 봉쇄를 세워 15개 말을 먼저 빼내세요.',
  'game.backgammon.help':
    '주사위 두 개를 굴려 홈 보드 방향으로 말을 이동합니다(더블이 나오면 4번 이동).\n상대 말이 하나만 있는 칸(블롯)에 도착하면 그 말을 바로 보내며, 바에 있는 말은 가장 먼저 복귀해야 합니다.\n상대 말이 두 개 이상 쌓인 칸에는 들어갈 수 없습니다.\n15개 말이 모두 홈 보드에 들어오면 베어오프를 시작해 먼저 모두 빼내는 쪽이 승리합니다.',

  'game.hnefatafl.name': '흐네파타플',
  'game.hnefatafl.badge': '바이킹 체스',
  'game.hnefatafl.tagline': '비대칭 바이킹 체스 — 왕을 모서리 피난처로 호위하거나 포위해 사로잡으세요.',
  'game.hnefatafl.help':
    '모든 말은 상하좌우로 빈칸을 원하는 만큼 이동합니다(체스의 룩과 동일). 중앙 왕좌와 네 모서리에는 왕만 들어갈 수 있습니다.\n일반 말은 내 말 둘 사이(또는 내 말과 적대적 모서리·빈 왕좌 사이)에 끼워 넣으면 잡힙니다.\n수비 측은 왕을 네 모서리 칸 중 하나로 이동시키면 승리합니다.\n공격 측은 왕의 4면(또는 3면과 왕좌·판 끝)을 모두 포위하면 승리합니다.',

  'game.wordplay.name': '워드플레이',
  'game.wordplay.badge': '데일리 & 자유',
  'game.wordplay.tagline': '색상 피드백을 참고해 6번의 기회 안에 숨겨진 5글자 영단어를 맞히세요.',
  'game.wordplay.help':
    '유효한 5글자 영단어를 입력하고 Enter를 누르세요. 기회는 총 6번입니다.\n초록은 위치와 글자 모두 정확, 노랑은 단어에 포함되지만 위치가 다름, 회색은 포함되지 않음을 뜻합니다.\n설정에서 오늘의 단어와 무제한 자유 플레이를 전환할 수 있습니다.\n하드 모드를 켜면 밝혀진 모든 힌트를 다음 추측에 반드시 사용해야 합니다.',

  'game.memory.name': '기억력 게임',
  'game.memory.badge': '시각 기억',
  'game.memory.tagline': '카드를 뒤집어 짝을 맞추고 최소 이동과 콤보 배수로 최고 점수를 노리세요.',
  'game.memory.help':
    '뒤집힌 카드 두 장을 탭해 열어 보세요.\n같은 그림의 짝을 찾으면 열린 상태로 유지되며 콤보 배수가 올라갑니다.\n짝이 맞지 않으면 잠시 보여준 뒤 다시 뒤집힙니다.\n최소한의 이동과 시간으로 모든 짝을 찾아내세요.',

  // 22 New Games
  'game.klondike.name': '클론다이크 솔리테어',
  'game.klondike.badge': '클래식 덱',
  'game.klondike.tagline': '1장 뽑기 또는 3장 뽑기 규칙으로 A부터 K까지 4개 무늬의 기초 더미를 쌓으세요.',
  'game.klondike.help':
    '7개의 테이블 열에 빨강과 검정 색상을 번갈아 가며 내림차순으로 카드를 쌓습니다.\n에이스(A)를 4개의 기초 더미로 옮겨 각 무늬별로 A부터 K까지 순서대로 올리세요.\n덱을 탭해 1장 또는 3장을 뽑고(설정에서 변경 가능), 빈 열에는 K를 놓을 수 있습니다.\n카드를 탭해 선택·이동하며, 숨겨진 카드가 모두 열리면 자동 완성 기능을 사용할 수 있습니다.',

  'game.freecell.name': '프리셀',
  'game.freecell.badge': '오픈 솔리테어',
  'game.freecell.tagline': '52장 모두 공개 — 4개의 빈 칸을 전략적으로 활용해 모든 무늬를 정리하세요.',
  'game.freecell.help':
    '52장의 카드가 8개 열에 모두 앞면으로 놓입니다. 4개의 기초 더미에 무늬별로 A부터 K까지 쌓으세요.\n테이블 카드는 색상을 번갈아 가며 내림차순으로 쌓을 수 있습니다.\n4개의 프리셀은 카드 한 장씩 임시 보관하는 공간이며, 빈 셀과 빈 열이 많을수록 더 큰 묶음을 한 번에 옮길 수 있습니다.\n거의 모든 배치가 신중한 계획으로 해결 가능합니다.',

  'game.spider.name': '스파이더 솔리테어',
  'game.spider.badge': '1–4 무늬',
  'game.spider.tagline': '10개 열에서 K부터 A까지 같은 무늬의 완성 줄 8개를 모두 만드세요.',
  'game.spider.help':
    '10개 열에 내림차순으로 카드를 쌓습니다. 무늬와 관계없이 한 단계 높은 카드 위에 올릴 수 있지만, 같은 무늬로 이어진 묶음만 함께 이동합니다.\n같은 무늬로 K부터 A까지 한 줄을 완성하면 자동으로 정리됩니다.\n덱을 탭하면 모든 열에 새 카드가 한 장씩 놓입니다(먼저 빈 열을 채워야 합니다).\n설정에서 1무늬, 2무늬, 4무늬 난이도를 선택하세요.',

  'game.blackjack.name': '블랙잭',
  'game.blackjack.badge': '카지노 21',
  'game.blackjack.tagline': '히트, 스탠드, 더블 다운, 스플릿과 보유금 관리로 딜러와 21 대결을 펼치세요.',
  'game.blackjack.help':
    '베팅 금액을 정하고 딜(Deal)을 눌러 딜러의 공개 카드에 맞서 두 장의 카드를 받습니다.\n숫자 카드는 액면가 그대로, 그림 카드는 10, 에이스(A)는 1 또는 11로 계산합니다.\n히트로 카드를 더 받고, 스탠드로 멈추며, 더블로 베팅을 두 배로 올려 마지막 한 장을 받거나 같은 페어를 스플릿할 수 있습니다.\n21을 넘지 않고 딜러를 이기면 승리하며, 내추럴 블랙잭은 3:2 배당을 받습니다.',

  'game.mahjong.name': '마작 솔리테어',
  'game.mahjong.badge': '타일 매치',
  'game.mahjong.tagline': '클래식 배열로 쌓인 타일 피라미드에서 자유로운 같은 패 짝을 찾아 모두 비우세요.',
  'game.mahjong.help':
    '선택 가능한 동일한 패 두 개를 골라 보드에서 제거합니다.\n위에 다른 패가 없고 왼쪽이나 오른쪽 중 최소 한 면이 열려 있어야 선택할 수 있습니다.\n계절 패는 계절 패끼리, 꽃 패는 꽃 패끼리 자유롭게 짝을 이룹니다.\n막히면 힌트나 섞기를 사용하고, 설정에서 거북이·피라미드·아레나 배열을 전환하세요.',

  'game.mastermind.name': '마스터마인드',
  'game.mastermind.badge': '암호 해독',
  'game.mastermind.tagline': '정확한 위치와 어긋난 위치 피드백 페그를 활용해 숨겨진 색상 암호를 푸세요.',
  'game.mastermind.help':
    '팔레트에서 색상을 고르거나(또는 1–8 키) 한 줄을 채운 뒤 제출을 누릅니다.\n검은색 페그는 색상과 위치가 모두 맞음을, 흰색 페그는 색상은 맞지만 위치가 다름을 의미합니다.\n기회가 다 떨어지기 전에 숨겨진 정확한 암호를 추리해 내세요.\n설정에서 암호 길이, 색상 수, 중복 허용 여부를 조정할 수 있습니다.',

  'game.fifteen.name': '15 퍼즐',
  'game.fifteen.badge': '슬라이딩 타일',
  'game.fifteen.tagline': '반드시 풀리는 3×3, 4×4, 5×5 보드에서 숫자 타일을 순서대로 밀어 정렬하세요.',
  'game.fifteen.help':
    '빈칸과 같은 행이나 열에 있는 타일을 클릭해 밀어 움직입니다(방향키 / WASD도 가능).\n왼쪽 위부터 오름차순으로 숫자를 정렬하고 오른쪽 아래에 빈칸이 오면 완성입니다.\n모든 섞기 배치는 수학적으로 반드시 풀 수 있도록 보장됩니다.\n설정에서 3×3, 4×4, 5×5 보드에 도전해 최고 기록을 경신하세요.',

  'game.lightsout.name': '라이츠 아웃',
  'game.lightsout.badge': '토글 그리드',
  'game.lightsout.tagline': '탭할 때마다 인접 칸까지 함께 반전되는 보드에서 모든 불빛을 끄세요.',
  'game.lightsout.help':
    '아무 칸이나 탭하면 해당 칸과 상하좌우 인접 칸의 불빛이 함께 켜지거나 꺼집니다.\n보드의 모든 불빛을 끄면 퍼즐을 해결합니다.\n생성되는 모든 보드는 해법이 보장되어 있으니 기준 이동 횟수 이내로 클리어해 보세요.\n막히면 힌트를 쓰고, 설정에서 4×4, 5×5, 6×6 격자를 선택할 수 있습니다.',

  'game.kenken.name': '켄켄',
  'game.kenken.badge': '연산 스도쿠',
  'game.kenken.tagline': '행과 열에 숫자가 겹치지 않도록 각 사칙연산 케이지 조건을 만족시키세요.',
  'game.kenken.help':
    '모든 행과 열에 1부터 N까지의 숫자를 중복 없이 채우세요.\n굵은 선으로 묶인 각 케이지에는 목표 숫자와 연산자(+, −, ×, ÷)가 있으며, 안의 숫자로 그 결과를 만들어야 합니다.\n같은 행이나 열에만 중복되지 않으면 케이지 안에서는 같은 숫자가 반복될 수 있습니다.\n후보용 메모 모드와 힌트를 활용하고, 설정에서 4×4, 5×5, 6×6 크기를 고르세요.',

  'game.floodit.name': '플러드 잇',
  'game.floodit.badge': '색상 채우기',
  'game.floodit.tagline': '왼쪽 위에서 시작해 제한 횟수 안에 보드 전체를 하나의 색으로 통일하세요.',
  'game.floodit.help':
    '채우기 영역은 왼쪽 위 모서리에서 시작합니다.\n색상 버튼을 고르거나 해당 색의 타일을 탭하면 내 영역이 그 색으로 바뀌며 인접한 같은 색 타일을 흡수합니다.\n이동 횟수가 다 떨어지기 전에 보드 전체를 한 색으로 채우세요.\n설정에서 10×10, 14×14, 18×18 보드 크기를 선택할 수 있습니다.',

  'game.pegsolitaire.name': '페그 솔리테어',
  'game.pegsolitaire.badge': '점프 퍼즐',
  'game.pegsolitaire.tagline': '상하좌우로 이웃한 페그를 뛰어넘어 제거하고 단 하나의 페그만 남기세요.',
  'game.pegsolitaire.help':
    '페그를 선택한 뒤 상하좌우로 인접한 페그를 뛰어넘어 두 칸 떨어진 빈 구멍으로 이동합니다.\n뛰어넘은 페그는 보드에서 제거됩니다.\n페그가 딱 하나만 남을 때까지 계속 점프하세요 — 중앙 구멍에 하나를 남기면 완벽한 승리입니다!\n설정에서 영국식(33구멍)과 유럽식(37구멍) 보드를 전환할 수 있습니다.',

  'game.pipes.name': '파이프',
  'game.pipes.badge': '네트워크 그리드',
  'game.pipes.tagline': '파이프 타일을 회전시켜 중앙 전원에서 모든 노드로 누수 없이 전력을 연결하세요.',
  'game.pipes.help':
    '타일을 클릭하거나 탭하면 시계 방향으로 90° 회전합니다. 우클릭으로 타일을 고정할 수 있습니다.\n빛나는 중앙 전원에 연결된 파이프는 실시간으로 불이 들어옵니다.\n끊어진 끝부분 없이 보드의 모든 파이프에 전원이 들어오도록 회전시키세요.\n설정에서 5×5, 7×7, 9×9 보드를 선택할 수 있습니다.',

  'game.hanoi.name': '하노이의 탑',
  'game.hanoi.badge': '클래식 로직',
  'game.hanoi.tagline': '최소한의 이동으로 원판 탑 전체를 오른쪽 기둥으로 옮기세요.',
  'game.hanoi.help':
    '출발 기둥과 도착 기둥을 차례로 탭하거나(또는 1, 2, 3 키) 맨 위 원판을 옮깁니다.\n한 번에 원판 하나만 옮길 수 있으며, 작은 원판 위에 큰 원판을 올릴 수 없습니다.\n탑 전체를 맨 오른쪽 기둥으로 옮기면 승리합니다.\n최적 이동 횟수(2ⁿ − 1)에 도전하고, 설정에서 원판 수(3–8개)를 조절하세요.',

  'game.pong.name': '퐁',
  'game.pong.badge': '아케이드 듀얼',
  'game.pong.tagline': '1인 AI 대전 또는 로컬 2인 대전에서 상대를 뚫고 공을 넘기세요.',
  'game.pong.help':
    'W/S 키, 위아래 방향키 또는 캔버스 직접 드래그로 패들을 조작합니다.\n패들 끝부분에 공을 맞히면 더 날카로운 각도로 샷을 보낼 수 있습니다.\n상대가 공을 놓치면 점수를 얻습니다.\n설정에서 1인 vs AI와 2인 로컬 모드를 전환하거나 속도와 승리 점수를 조절하세요.',

  'game.invaders.name': '스페이스 인베이더',
  'game.invaders.badge': '레트로 슈터',
  'game.invaders.tagline': '행진하는 외계인 편대로부터 지구를 지키고 벙커 뒤에 숨어 UFO를 저격하세요.',
  'game.invaders.help':
    '좌우 방향키(또는 A/D)로 레이저 포를 움직이고 Space로 발사하거나 터치 조작을 사용합니다.\n외계인이 벙커에 닿기 전에 모든 열을 격추하세요. 수가 줄어들수록 행진 속도가 빨라집니다.\n파괴 가능한 4개의 방어막 뒤에 숨어 보너스 UFO를 격추해 추가 점수를 노리세요.\n웨이브를 정리해 다음 단계로 진출하며 최고 점수에 도전하세요.',

  'game.asteroids.name': '아스테로이드',
  'game.asteroids.badge': '벡터 스페이스',
  'game.asteroids.tagline': '회전하고 추진하며 사방이 이어진 벡터 우주에서 분열하는 소행성을 격파하세요.',
  'game.asteroids.help':
    '좌우(A/D)로 기체를 회전하고, 위(W)로 추진, Space로 레이저 발사, H로 하이퍼스페이스 워프를 사용합니다.\n큰 소행성은 맞으면 중간·작은 바위로 쪼개진 뒤 완전히 파괴됩니다.\n기체와 레이저는 화면 가장자리 반대편으로 자연스럽게 이어집니다.\n목숨 3개를 모두 잃기 전에 모든 소행성을 파괴해 다음 웨이브로 넘어가세요.',

  'game.simon.name': '사이먼 세즈',
  'game.simon.badge': '음향 기억력',
  'game.simon.tagline': '점점 길어지는 빛과 음의 순서를 보고 들은 뒤 실수 없이 따라 누르세요.',
  'game.simon.help':
    '시작을 누르고 음악 음과 함께 불이 켜지는 색상 패드의 순서를 지켜보세요.\n패드를 탭하거나 1–4 키(또는 Q/W/A/S)를 눌러 정확한 순서를 반복합니다.\n매 라운드마다 순서가 한 단계씩 길어집니다.\n설정에서 빠른 속도나 한 번 틀리면 처음부터 시작하는 엄격 모드를 켤 수 있습니다.',

  'game.yahtzee.name': '야찌',
  'game.yahtzee.badge': '주사위 점수판',
  'game.yahtzee.tagline': '주사위 다섯 개를 굴려 원하는 눈을 유지하고 13개 항목을 채워 최고 점수를 기록하세요.',
  'game.yahtzee.help':
    '한 턴에 최대 3번까지 굴릴 수 있으며, 굴림 사이에 주사위를 탭해 고정하거나 해제합니다.\n점수판에서 빈 항목을 골라 점수를 확정하세요(각 항목의 예상 점수가 실시간 표시됩니다).\n상단 합계 63점 이상이면 35점 보너스, 추가 야찌마다 +100점 보너스를 얻습니다.\n설정에서 솔로 최고 점수 도전 또는 2인 번갈아 플레이를 선택할 수 있습니다.',

  'game.battleship.name': '배틀쉽',
  'game.battleship.badge': '해전 전술',
  'game.battleship.tagline': '10×10 해역에 5척의 함대를 배치하고 적 함대를 먼저 모두 격침하세요.',
  'game.battleship.help':
    '내 해역에 함선 5척을 직접 배치(클릭 배치, 가로/세로 회전)하거나 자동 배치를 누릅니다.\n전투 시작을 누른 뒤 적 해역의 칸을 클릭해 포격을 가하세요.\n빨간색은 명중, 흰색은 빗나감입니다. 내 함대가 침몰하기 전에 적 함선 5척을 모두 격침하세요.\n설정에서 AI 난이도(쉬움, 보통, 어려움)를 조절할 수 있습니다.',

  'game.quoridor.name': '쿼리도',
  'game.quoridor.badge': '미로 레이스',
  'game.quoridor.tagline': '벽을 세워 상대를 우회시키면서 내 말을 반대편 끝줄까지 먼저 도달시키세요.',
  'game.quoridor.help':
    '자기 차례에 말을 상하좌우로 1칸 이동하거나(인접한 상대 말을 뛰어넘기 가능) 벽을 1개 배치합니다.\n벽은 총 10개이며, 이동·가로 벽·세로 벽 모드를 전환해 사용합니다.\n어느 플레이어의 목표 줄로 가는 길도 완전히 막는 벽은 놓을 수 없습니다.\n반대편 끝줄의 아무 칸에나 먼저 도착하는 말이 승리합니다.',

  'game.xiangqi.name': '샹치 (중국 장기)',
  'game.xiangqi.badge': '중국 장기',
  'game.xiangqi.tagline': '초하한계, 궁성, 포, 장군 대면 규칙이 살아 있는 클래식 9×10 중국 장기.',
  'game.xiangqi.help':
    '홍(빨강)이 먼저 두며 기물은 교차점에 놓입니다. 장수와 사는 3×3 궁성 안에서만 움직이며, 양 장수는 사이에 기물 없이 마주 볼 수 없습니다.\n상은 대각선 2칸 이동(중간에 기물이 있으면 불가)하며 강을 넘지 못하고, 마는 날일자로 이동하되 길목이 막히면 못 갑니다.\n포는 차처럼 움직이지만 잡을 때 정확히 기물 하나를 넘어야 하며, 병/졸은 강을 넘은 뒤 좌우로도 움직입니다.\n상대 장수를 외통수로 몰거나 움직일 수 없게 만들면 승리합니다. 설정에서 영문 표기를 켤 수 있습니다.',

  'game.shogi.name': '쇼기 (일본 장기)',
  'game.shogi.badge': '일본 장기',
  'game.shogi.tagline': '기물 승급과 잡은 말 다시 놓기를 완벽 지원하는 정통 9×9 일본 장기.',
  'game.shogi.help':
    '선수(아래쪽)가 먼저 두며, 뾰족한 기물 끝이 전진 방향을 가리킵니다.\n상대 진영 끝 3줄로 들어가거나 그 안에서 이동·이탈할 때 대부분의 기물을 승급(나리)해 강화할 수 있습니다.\n잡은 상대 기물은 내 보유 말(코마다이)이 되어 내 차례에 거의 모든 빈칸에 다시 놓을 수 있습니다(같은 줄 이보 금지).\n상대 왕을 체크메이트하면 승리합니다. 설정에서 영문 라벨을 켤 수 있습니다.',

  // 44 Games: Hub Card Highlights (3 bullets separated by \n)
  'game.2048.highlights':
    '4×4·5×5 보드 · 목표 타일 설정\n방향키·WASD·터치 스와이프 지원\n1수 되돌리기 & 무한 모드',
  'game.minesweeper.highlights':
    '9×9·12×12·16×16 보드 지원\n첫 클릭은 항상 안전\n탭 깃발 꽂기 & 코드 클릭 지원',
  'game.sudoku.highlights':
    '쉬움·보통·어려움 자동 생성\n메모 자동 지우기 & 충돌 표시 설정\n키보드 & 터치 숫자 패드',
  'game.nonogram.highlights':
    '5×5·8×8·10×10 퍼즐 자동 생성\n완성된 줄 자동 × 표시\n채우기 / × 표시 모드 + 실수 체크',
  'game.snake.highlights':
    '여유·보통·빠름 3단계 속도\n벽 충돌/반대편 통과 · 3가지 맵 크기\n스와이프·방향패드·키보드 조작',
  'game.blocks.highlights':
    '고스트 미리보기 & 다음 블록 표시\n시작 레벨 설정 (1–8)\n하드 드롭·벽 차기 & 터치 바',
  'game.breakout.highlights':
    '공 속도·패들 너비·목숨 커스텀\n부드러운 60fps 캔버스 + 강화 벽돌\n드래그·마우스·키보드 조작',
  'game.connect4.highlights':
    '쉬움·보통·어려움 미니맥스 AI\n2인 로컬 대전 + 무르기\n열 클릭/탭 또는 1–7 키 입력',
  'game.reversi.highlights':
    '위치 평가 AI (쉬움 / 보통 / 어려움)\n2인 로컬 모드 + 착수 힌트\n자동 패스 & 모서리 전략',
  'game.checkers.highlights':
    '강제 연속 점프 & 킹 승급\n쉬움·보통·어려움 알파-베타 AI\n2인 로컬 모드 + 무르기',
  'game.mancala.highlights':
    '구멍당 돌 3·4·5개 선택\n추가 턴 & 맞은편 돌 포획 규칙\n미니맥스 AI + 2인 로컬 대전',
  'game.dotsboxes.highlights':
    '4×4·5×5·6×6 박스 그리드\n연쇄 계산 AI + 2인 모드\n정확한 터치 판정 & 보너스 턴',
  'game.gomoku.highlights':
    '화점 포함 13×13·15×15 바둑판\n위협 평가 AI + 2인 모드\n승리 라인 강조 표시 & 무르기',
  'game.uttt.highlights':
    '착수 가능한 보드 하이라이트\n알파-베타 AI + 2인 모드\n빠른 2분 전술 대결',
  'game.chess.highlights':
    '백/흑 선택 AI 대전 & 2인 모드\n캐슬링·앙파상·프로모션 선택\n체크 알림·잡은 기물 표시 & 무르기',
  'game.hex.highlights':
    '7×7·9×9·11×11 마름모 육각 보드\n파이 규칙(2수째 교체) 선택\n최단 경로 AI + 승리 경로 강조',
  'game.go.highlights':
    '9×9·13×13 & 데스크톱 19×19 바둑판\n따내기·패 규칙 & 중국식 계가\n착수 미리보기·패스 & 무르기',
  'game.morris.highlights':
    '24교점 동심 사각형 SVG 보드\n배치·이동 & 플라잉(선택) 단계\n밀 포획 규칙 + AI & 2인 대전',
  'game.backgammon.highlights':
    '24포인트·바·베어오프 완벽 지원\n실시간 핍 카운트 & 이동 위치 표시\n다수 예측 AI + 2인 대전',
  'game.hnefatafl.highlights':
    '7×7 브란두브 & 9×9 타블루트 보드\n수비군/공격군 선택 AI 대전\n양쪽 포위 잡기 & 모서리 탈출',
  'game.wordplay.highlights':
    '오늘의 단어 + 무제한 자유 플레이\n하드 모드 & 고대비 색상\n연승 기록 & 해결 횟수 추적',
  'game.memory.highlights':
    '4×4 여유 & 6×4 챌린지 보드\n카드 확인 시간 커스텀 설정\n연속 콤보 점수 & 타이머',
  'game.klondike.highlights':
    '1장 뽑기 & 3장 뽑기 모드\n탭 이동·되돌리기·자동 완성\n이동 횟수 & 최고 기록 추적',
  'game.freecell.highlights':
    '여러 장 동시 이동(슈퍼무브) 지원\n안전한 홈 셀 자동 이동 & 되돌리기\n첫 턴부터 52장 전체 공개',
  'game.spider.highlights':
    '1무늬·2무늬·4무늬 난이도\n같은 무늬 K→A 완성 시 자동 제거\n전체 되돌리기 & 점수 기록',
  'game.blackjack.highlights':
    '6덱 슈 · 내추럴 3:2 배당\n히트·스탠드·더블 다운·스플릿\n칩 베팅 & 무료 잔액 리필',
  'game.mahjong.highlights':
    '거북이·피라미드·아레나 배열\n해결 보장 패 분배 + 힌트\n진행 불가 자동 감지 & 섞기',
  'game.fifteen.highlights':
    '해결 가능한 3×3·4×4·5×5 셔플\n행/열 다중 슬라이드 + 방향키\n이동 횟수 & 최고 기록 타이머',
  'game.lightsout.highlights':
    '해결 가능한 4×4·5×5·6×6 보드\n정확한 기준 수(Par) & 실시간 힌트\n보드 초기화 & 새 퍼즐 생성',
  'game.kenken.highlights':
    '4×4·5×5·6×6 케이지 자동 생성\n연필 메모·충돌 및 연산 검사\n키보드 입력·힌트 & 타이머',
  'game.floodit.highlights':
    '10×10·14×14·18×18 컬러 보드\n색상 버튼/칸 직접 탭 + 되돌리기\n실시간 점령률(%) & 남은 횟수',
  'game.pegsolitaire.highlights':
    '영국식(33) & 유럽식(37) 보드\n점프 위치 하이라이트 & 자동 점프\n전체 되돌리기 & 중앙 1개 승리',
  'game.pipes.highlights':
    '5×5·7×7·9×9 신장 트리 그리드\n실시간 전력 흐름 발광 표시\n우클릭으로 완료 타일 고정',
  'game.mastermind.highlights':
    '4·5칸 암호 · 6색 또는 8색\n중복 허용 설정 & 숫자 라벨\n팔레트 클릭 + 1–8 키 입력',
  'game.hanoi.highlights':
    '원반 3–8개 · 최적 2ⁿ−1 수 표시\n기둥 탭 또는 1·2·3 키 조작\n전체 되돌리기 & 선명한 원반 색상',
  'game.pong.highlights':
    '1인 vs AI (3단계) & 2인 로컬\n각도 스핀 물리 & 속도 커스텀\n키보드 + 터치/포인터 드래그',
  'game.invaders.highlights':
    '5×11 픽셀 외계인 웨이브\n파괴 가능한 방어막 4개 & 보너스 UFO\n점점 빨라지는 템포 + 터치 조작',
  'game.asteroids.highlights':
    '360° 추진·관성 & 화면 끝 연결\n대 → 중 → 소 소행성 분열\n하이퍼스페이스 워프 + 모바일 버튼',
  'game.simon.highlights':
    'Web Audio 합성 사운드 패드\n보통·빠름 속도 + 엄격 모드\n패드 탭 또는 1–4 / Q-W-A-S 키',
  'game.yahtzee.highlights':
    '전체 13항목 점수표 + 보너스\n예상 점수 실시간 미리보기\n솔로 최고 점수 & 2인 로컬 대전',
  'game.battleship.highlights':
    '수동 회전 배치 & 자동 배치 지원\n탐색·추격 AI (3단계 난이도)\n데스크톱 병렬 화면 & 모바일 탭',
  'game.quoridor.highlights':
    '9×9 보드 · 플레이어당 벽 10개\nBFS 경로 안전 검증 & 뛰어넘기\n최단 경로 AI + 2인 로컬 & 무르기',
  'game.xiangqi.highlights':
    '초하한계·궁성·포 정통 규칙 완벽 구현\n전통 한자 & 영문 표기 전환\n알파-베타 AI (3단계) & 2인 로컬',
  'game.shogi.highlights':
    '승급(나리) & 잡은 말 다시 놓기 지원\n이보 금지·체크메이트 + 한자/영문\n알파-베타 AI (3단계) & 2인 로컬',

  // Extra HUD Pills
  'pill.Grid': '그리드',
  'pill.Hints': '힌트',

  // Sound Volume
  'shell.soundOff': '끔',
  'shell.soundSoft': '작게',
  'shell.soundNormal': '보통',

  // Daily Challenges
  'daily.hubTitle': '오늘의 챌린지',
  'daily.streakBadge': '{count}일 연속',
  'daily.done': '완료됨',
  'daily.play': '데일리 도전',
  'daily.activeBanner': '데일리 챌린지 · {date}',
  'daily.completedBanner': '데일리 챌린지 완료 · {date}',

  // Stats & Backup
  'stats.button': '전적',
  'stats.openTitle': '전적 및 백업',
  'stats.modalTitle': '전적 및 저장 데이터 백업',
  'stats.played': '플레이',
  'stats.wins': '승리',
  'stats.winRate': '승률',
  'stats.bestStreak': '최고 연승',
  'stats.dailyStreak': '데일리 연속',
  'stats.gamesTried': '플레이한 게임',
  'stats.perGame': '게임별 기록',
  'stats.empty': '게임을 플레이하면 전적이 기록됩니다.',
  'stats.backupTitle': '백업 및 복원',
  'stats.backupDesc': '전적, 데일리 연속 기록, 즐겨찾기, 설정을 JSON 파일로 내보내거나 이전 백업을 복원할 수 있습니다.',
  'stats.export': 'JSON 내보내기',
  'stats.import': 'JSON 가져오기',
  'stats.reset': '전적 초기화',
  'stats.confirmReset': '초기화 확인',
  'stats.exportDone': '백업 JSON 파일을 다운로드했습니다.',
  'stats.importDone': '게임 기록 {games}개와 데일리 챌린지 {days}일치를 복원했습니다.',
  'stats.importError': '유효하지 않은 백업 파일입니다. 올바른 JSON 백업 파일을 선택해 주세요.',
  'stats.resetDone': '모든 전적과 데일리 기록을 초기화했습니다.',

  // Common In-Game Controls & Actions
  'ui.undo': '되돌리기',
  'ui.hint': '힌트',
  'ui.notes': '메모',
  'ui.notesOn': '메모 켜짐',
  'ui.notesOff': '메모 꺼짐',
  'ui.erase': '지우기',
  'ui.clear': '비우기',
  'ui.reset': '초기화',
  'ui.restart': '다시 시작',
  'ui.newGame': '새 게임',
  'ui.newDeal': '새로 배분',
  'ui.playAgain': '다시 플레이',
  'ui.keepPlaying': '계속하기',
  'ui.continue': '계속',
  'ui.start': '시작',
  'ui.startGame': '게임 시작',
  'ui.pause': '일시정지',
  'ui.resume': '재개',
  'ui.pass': '패스',
  'ui.resign': '기권',
  'ui.deal': '딜',
  'ui.hit': '히트',
  'ui.stand': '스탠드',
  'ui.double': '더블',
  'ui.split': '스플릿',
  'ui.roll': '굴리기',
  'ui.rollDice': '주사위 굴리기',
  'ui.autoComplete': '자동 완성',
  'ui.rotate': '회전',
  'ui.shuffle': '섞기',
  'ui.check': '확인',
  'ui.submit': '제출',
  'ui.fire': '발사',
  'ui.ready': '준비 완료',
  'ui.flag': '깃발',
  'ui.flagMode': '깃발 모드',
  'ui.reveal': '열기',
  'ui.fill': '채우기',
  'ui.mark': '표시',
  'ui.move': '이동',
  'ui.wall': '벽',
  'ui.placeWall': '벽 놓기',
  'ui.promote': '승급',
  'ui.skip': '건너뛰기',
  'ui.next': '다음',
  'ui.nextRound': '다음 라운드',
  'ui.back': '뒤로',
  'ui.confirm': '확인',
  'ui.cancel': '취소',
  'ui.on': '켜짐',
  'ui.off': '꺼짐',
  'ui.daily': '데일리',
  'ui.freePlay': '자유 플레이',
  'ui.random': '랜덤',
  'ui.autoPlace': '자동 배치',
  'ui.drop': '드롭',
  'ui.hold': '홀드',
  'ui.left': '왼쪽',
  'ui.right': '오른쪽',
  'ui.up': '위',
  'ui.down': '아래',
  'ui.bet': '베팅',
  'ui.allIn': '올인',
  'ui.clearBet': '베팅 취소',
  'ui.rebet': '재베팅',
  'ui.score': '점수',
  'ui.watch': '지켜보세요…',
  'ui.repeat': '내 차례 — 따라 누르세요!',

  // Common In-Game Settings & Modes
  'ui.difficulty': '난이도',
  'ui.easy': '쉬움',
  'ui.medium': '보통',
  'ui.hard': '어려움',
  'ui.mode': '모드',
  'ui.vsAi': 'vs AI',
  'ui.twoPlayers': '2인 대전',
  'ui.passAndPlay': '번갈아 플레이',
  'ui.gridSize': '그리드 크기',
  'ui.boardSize': '보드 크기',
  'ui.targetTile': '목표 타일',
  'ui.speed': '속도',
  'ui.slow': '느림',
  'ui.normal': '보통',
  'ui.fast': '빠름',
  'ui.drawMode': '뽑기 모드',
  'ui.draw1': '1장 뽑기',
  'ui.draw3': '3장 뽑기',
  'ui.suits': '무늬 수',
  'ui.suit1': '1무늬',
  'ui.suit2': '2무늬',
  'ui.suit4': '4무늬',
  'ui.showHints': '힌트 표시',
  'ui.showLegalMoves': '가능한 수 표시',
  'ui.showConflicts': '충돌 강조 표시',
  'ui.highlightMatching': '같은 숫자 강조',
  'ui.autoClearNotes': '메모 자동 지우기',
  'ui.autoCross': '완성 줄 자동 X 표시',
  'ui.showMistakes': '실수 강조 표시',
  'ui.chordClick': '숫자 클릭으로 주변 열기',
  'ui.ghostPiece': '고스트 블록 표시',
  'ui.wrapWalls': '벽 통과 허용',
  'ui.hardMode': '하드 모드',
  'ui.playAs': '플레이 진영',
  'ui.firstPlayer': '선공',
  'ui.dealerHitsSoft17': '딜러 소프트 17 히트',
  'ui.allowDuplicates': '중복 색상 허용',
  'ui.discs': '원반 수',
  'ui.layout': '배열',
  'ui.startingLevel': '시작 레벨',
  'ui.komi': '덤',
  'ui.sound': '사운드',

  // Sides / Colors / Roles
  'ui.white': '백',
  'ui.black': '흑',
  'ui.red': '빨강',
  'ui.blue': '파랑',
  'ui.yellow': '노랑',
  'ui.green': '초록',
  'ui.orange': '주황',
  'ui.dark': '어두움',
  'ui.light': '밝음',
  'ui.you': '나',
  'ui.ai': 'AI',
  'ui.player1': '플레이어 1',
  'ui.player2': '플레이어 2',
  'ui.dealer': '딜러',
  'ui.sente': '선수',
  'ui.gote': '후수',
  'ui.defenders': '수비',
  'ui.attackers': '공격',

  // Status & Win/Loss Banners
  'ui.youWin': '승리!',
  'ui.youLost': '패배',
  'ui.victory': '승리!',
  'ui.defeat': '패배',
  'ui.gameOver': '게임 오버',
  'ui.draw': '무승부!',
  'ui.stalemate': '스테일메이트!',
  'ui.push': '푸시 — 무승부',
  'ui.blackjack': '블랙잭!',
  'ui.bust': '버스트!',
  'ui.inCheck': '체크!',
  'ui.checkmate': '체크메이트!',
  'ui.yourTurn': '내 차례',
  'ui.aiThinking': 'AI 생각 중…',
  'ui.aiWins': 'AI 승리!',
  'ui.winnerWins': '{winner} 승리!',
  'ui.turnOf': '{player}의 차례',
  'ui.puzzleSolved': '퍼즐 완료!',
  'ui.levelComplete': '레벨 완료!',
  'ui.newBest': '신기록 달성!',
  'ui.paused': '일시정지됨',
  'ui.tapToStart': '탭하거나 스페이스바를 눌러 시작',
  'ui.readyToPlay': '플레이 준비 완료',
  'ui.noMovesLeft': '남은 수가 없습니다',
  'ui.solvedIn': '{time} 만에 완료',
  'ui.finalScore': '점수: {score}',
  'ui.movesCount': '{moves}회 이동',
  'ui.choosePromotion': '승급할 기물 선택',
  'ui.promoteQuestion': '승급하시겠습니까?',
  'ui.yes': '예',
  'ui.no': '아니오',
  'ui.placeShips': '함선을 배치하세요',
  'ui.battlePhase': '적 해역을 포격하세요',
  'ui.hitResult': '명중!',
  'ui.missResult': '빗나감',
  'ui.sunkShip': '격침!',
  'ui.enterLetters': '5글자를 입력하세요',
  'ui.wordWas': '정답은 {word}였습니다',
};
