import type { Messages } from './en';

export const messages: Messages = {
  // Brand & Hub
  'app.title': 'The Games, Briefly',
  'hub.subtitle': '가볍게 한 판 · 오프라인 지원 {count}개 게임 · 전적 및 설정 공유',
  'hub.statsSummary': ' · {wins}승 / {played}판',
  'hub.footer': '© 2026 simply-random · The Games, Briefly · 100% 클라이언트 PWA 게임 모음',
  'hub.group.puzzle': '퍼즐 — 숫자와 그리드',
  'hub.group.arcade': '아케이드 — 반사 신경과 리듬',
  'hub.group.tabletop': '보드게임 — AI 또는 2인 대전',
  'hub.group.logic': '퀵 로직 — 단어와 기억력',
  'hub.stat.bestTime': '최고 {time} · {wins}승',
  'hub.stat.wins': '{wins}승',
  'hub.stat.winsStreak': '{wins}승 · {streak}연승',
  'hub.stat.bestScore': '최고 {score}',
  'hub.stat.played': '{played}판',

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

  // 22 Games: Name, Badge, Tagline
  'game.2048.name': '2048',
  'game.2048.badge': '슬라이드 퍼즐',
  'game.2048.tagline': '4×4 또는 5×5 격자에서 같은 숫자 타일을 밀어 합쳐 2048과 그 이상에 도전하세요.',

  'game.minesweeper.name': '지뢰찾기',
  'game.minesweeper.badge': '클래식 그리드',
  'game.minesweeper.tagline': '안전한 칸을 열고 숨겨진 지뢰에 깃발을 꽂아 최대한 빠르게 판을 비우세요.',

  'game.sudoku.name': '스도쿠',
  'game.sudoku.badge': '숫자 로직',
  'game.sudoku.tagline': '매번 새로 생성되는 9×9 논리 퍼즐. 메모, 중복 강조, 힌트를 지원합니다.',

  'game.nonogram.name': '노노그램',
  'game.nonogram.badge': '피크로스',
  'game.nonogram.tagline': '행과 열의 숫자 힌트로 칸을 채워 숨겨진 픽셀 그림을 완성하세요.',

  'game.snake.name': '스네이크',
  'game.snake.badge': '레트로 아케이드',
  'game.snake.tagline': '네온 뱀을 조종해 빛나는 사과를 먹으며 벽이나 몸에 부딪히지 않고 길어지세요.',

  'game.blocks.name': '블록',
  'game.blocks.badge': '낙하 블록',
  'game.blocks.tagline': '떨어지는 테트로미노를 회전하고 쌓아 줄을 지우고 콤보 보너스를 얻으세요.',

  'game.breakout.name': '벽돌깨기',
  'game.breakout.badge': '브릭 브레이커',
  'game.breakout.tagline': '패들로 공을 튕겨 여러 층의 벽돌을 부수고 다음 레벨로 올라가세요.',

  'game.connect4.name': '커넥트 4',
  'game.connect4.badge': '테이블탑 AI',
  'game.connect4.tagline': '7개 열에 디스크를 떨어뜨려 상대보다 먼저 4개를 일렬로 연결하세요.',

  'game.reversi.name': '리버시',
  'game.reversi.badge': '전략 AI',
  'game.reversi.tagline': '상대의 돌을 양쪽에서 감싸 뒤집으며 8×8 보드를 장악하세요.',

  'game.checkers.name': '체커',
  'game.checkers.badge': '클래식 보드',
  'game.checkers.tagline': '클래식 8×8 보드에서 점프, 연속 잡기, 킹 승급으로 승부를 가리세요.',

  'game.mancala.name': '만칼라',
  'game.mancala.badge': '구멍과 돌',
  'game.mancala.tagline': '칼라 구멍에 돌을 뿌려 추가 턴을 얻고 맞은편 상대의 돌을 가져오세요.',

  'game.dotsboxes.name': '점과 상자',
  'game.dotsboxes.badge': '영역 그리드',
  'game.dotsboxes.tagline': '선을 그어 상자를 완성해 보너스 턴을 얻고 연쇄 종반전에서 상대를 이기세요.',

  'game.gomoku.name': '오목',
  'game.gomoku.badge': '오목',
  'game.gomoku.tagline': '나무 바둑판에 돌을 놓아 상대보다 먼저 다섯 개를 한 줄로 연결하세요.',

  'game.uttt.name': '얼티밋 틱택토',
  'game.uttt.badge': '메타 전략',
  'game.uttt.tagline': '작은 3×3 보드를 이겨 큰 보드를 차지하세요 — 나의 한 수가 상대의 다음 보드를 결정합니다.',

  'game.chess.name': '체스',
  'game.chess.badge': '정식 규칙 AI',
  'game.chess.tagline': '캐슬링, 앙파상, 프로모션까지 완벽 지원하는 정통 8×8 전략 대결.',

  'game.hex.name': '헥스',
  'game.hex.badge': '연결 전략',
  'game.hex.tagline': '육각 격자에서 마주 보는 내 색깔 변을 연결하세요 — 무승부가 없는 순수 전략 게임.',

  'game.go.name': '바둑',
  'game.go.badge': '9×9 – 19×19',
  'game.go.tagline': '9×9, 13×13부터 정식 19×19 바둑판까지, 집을 짓고 돌을 따내며 겨루세요.',

  'game.morris.name': '나인 멘스 모리스',
  'game.morris.badge': '고대 클래식',
  'game.morris.tagline': '배치, 이동, 비행 단계를 거치며 3목 밀을 만들어 상대의 돌을 제거하세요.',

  'game.backgammon.name': '백개먼',
  'game.backgammon.badge': '주사위 레이스',
  'game.backgammon.tagline': '주사위를 굴려 홀로 선 말을 잡고 봉쇄를 세워 15개 말을 먼저 빼내세요.',

  'game.hnefatafl.name': '흐네파타플',
  'game.hnefatafl.badge': '바이킹 체스',
  'game.hnefatafl.tagline': '비대칭 바이킹 체스 — 왕을 모서리 피난처로 호위하거나 포위해 사로잡으세요.',

  'game.wordplay.name': '워드플레이',
  'game.wordplay.badge': '데일리 & 자유',
  'game.wordplay.tagline': '색상 피드백을 참고해 6번의 기회 안에 숨겨진 5글자 영단어를 맞히세요.',

  'game.memory.name': '기억력 게임',
  'game.memory.badge': '시각 기억',
  'game.memory.tagline': '카드를 뒤집어 짝을 맞추고 최소 이동과 콤보 배수로 최고 점수를 노리세요.',
};
