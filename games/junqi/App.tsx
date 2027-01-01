import { useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { currentLanguage, useT } from '../../shared/i18n';
import {
  Banner, Btn, Row, Seg, Status, svgButton, useDelayed, usePrefs, useResult, VersusSettings, winsPill, type VersusPrefs,
} from '../../shared/kit';
import { sfx } from '../../shared/sound';
import { useSave, useSaved } from '../../shared/save';
import { range } from '../../shared/util';
import {
  BOMB, FLAG, MINE, RAILS, ROADS, isCamp, isHQ, junqiAI, junqiMoves, moveJunqi, newDark, newFlip, postOf, randomLayout, swapLayout, validLayout,
  type JunqiMove, type JunqiState, type Layout, type Mode, type Piece, type Side,
} from './engine';

interface Prefs extends VersusPrefs {
  variant: Mode;
  labels: 'zh' | 'num';
  /** The player's latest setup for hidden mode. */
  layout: Layout;
}

const ZH = ['军旗', '工兵', '排长', '连长', '营长', '团长', '旅长', '师长', '军长', '司令', '炸弹', '地雷'];
const STEP = 0.66;
const RIVER = 0.34;
const HEIGHT = 12 * STEP + RIVER;
const xOf = (i: number) => (i % 5) + 0.5;
const yOf = (i: number) => (Math.floor(i / 5) + 0.5) * STEP + (i >= 30 ? RIVER : 0);

/** Each connection once, as [from, to, railway]. */
const LINES = range(60).flatMap((i) => [
  ...RAILS[i].filter((j) => j > i).map((j) => [i, j, true] as const),
  ...ROADS[i].filter((j) => j > i && !RAILS[i].includes(j)).map((j) => [i, j, false] as const),
]);

function Mark({ k, labels }: { k: number; labels: Prefs['labels'] }) {
  if (labels === 'zh') return <text y="0.1" fontSize="0.29">{ZH[k]}</text>;
  if (k === FLAG) return <path className="glyph" d="M-.11 .18V-.18L.15 -.08L-.11 .03" />;
  if (k === BOMB)
    return (
      <g className="glyph">
        <circle cx="-.02" cy=".05" r=".13" />
        <path d="M.07 -.05L.14 -.14L.2 -.1" fill="none" />
      </g>
    );
  if (k === MINE) return <path className="glyph" d="M-.1 0A.1 .1 0 0 1 .1 0A.1 .1 0 0 1 -.1 0M0 -.17V.17M-.17 0H.17M-.12 -.12L.12 .12M.12 -.12L-.12 .12" />;
  return <text y="0.13" fontSize="0.36">{k}</text>;
}

/** What is known about a hidden piece: its kind, or the lowest rank it can have. */
function Clue({ mask, labels }: { mask: number; labels: Prefs['labels'] }) {
  const kinds = range(12).filter((k) => (mask >> k) & 1);
  if (kinds.length === 1) return <Mark k={kinds[0]} labels={labels} />;
  const low = kinds.find((k) => k >= 1 && k <= 9) ?? 0;
  if (low < 2 || kinds.includes(BOMB) || kinds.includes(FLAG)) return null;
  return (
    <text y="0.1" fontSize="0.26">
      {labels === 'zh' ? ZH[low] : low}+
    </text>
  );
}

export function AppJunqi() {
  const t = useT();
  const [prefs, setPrefs] = usePrefs<Prefs>('junqi', {
    mode: 'ai', level: 2, variant: 'flip', labels: currentLanguage() === 'zh' ? 'zh' : 'num', layout: [],
  });
  const ai = prefs.mode === 'ai';
  const dark = prefs.variant === 'dark';
  const firstLayout = () => (validLayout(prefs.layout) ? prefs.layout : randomLayout());

  const saved = useSaved('junqi');
  // Without a state, the players are still setting up.
  const [s, setS] = useState<JunqiState | null>(() => saved.get('s', () => (dark ? null : newFlip())));
  const [red, setRed] = useState<Layout | null>(null);
  const [draft, setDraft] = useState<Layout>(firstLayout);
  const [sel, setSel] = useState(-1);
  const [cover, setCover] = useState(() => saved.found && dark && !ai);

  const over = !!s && s.result > 0;
  const human: Side = s && s.starter === 2 ? 2 : 1;
  const aiTurn = !!s && ai && !over && s.starter > 0 && s.turn !== human;
  const side: Side = s ? s.turn : red ? 2 : 1;
  const passing = dark && !ai;
  useResult('junqi', over && ai, () => ({ won: s!.result === human }));

  const play = (m: JunqiMove) => {
    if (!s) return;
    const next = moveJunqi(s, m);
    if (m.from === m.to) sfx.flip();
    else if (next.last?.out) sfx.capture();
    else sfx.place();
    setS(next);
    setSel(-1);
    if (passing && !next.result) setCover(true);
  };
  useDelayed(aiTurn, s?.last?.out ? 1100 : 500, s, () => play(junqiAI(s!, prefs.level)));

  const start = (variant: Mode) => {
    setS(variant === 'dark' ? null : newFlip());
    setRed(null);
    setDraft(firstLayout());
    setSel(-1);
    setCover(false);
  };
  const restart = () => {
    sfx.tap();
    start(prefs.variant);
  };
  const ready = () => {
    sfx.tap();
    setSel(-1);
    if (ai) setPrefs({ layout: draft });
    if (ai) setS(newDark(draft, randomLayout()));
    else if (!red) {
      setRed(draft);
      setDraft(randomLayout());
      setCover(true);
    } else {
      setS(newDark(red, draft));
      setCover(true);
    }
  };

  const names = t('ui.junqi.pieces').split('\n');
  const color = (p: number) => t(p === 1 ? 'ui.red' : 'ui.blue');
  const moves = !s || aiTurn || over || cover ? [] : junqiMoves(s);
  const targets = new Set(moves.filter((m) => m.from === sel && m.to !== sel).map((m) => m.to));
  const usable = new Set(moves.map((m) => m.from));

  const tap = (i: number) => {
    if (!s) {
      const spot = side === 1 ? i - 30 : 29 - i;
      const next = sel >= 0 && sel !== spot ? swapLayout(draft, sel, spot) : null;
      if (next) {
        sfx.place();
        setDraft(next);
        setSel(-1);
      } else {
        sfx.tap();
        setSel(sel === spot ? -1 : spot);
      }
    } else if (targets.has(i)) play({ from: sel, to: i });
    else if (!s.cells[i]!.up && !dark) play({ from: i, to: i });
    else {
      sfx.tap();
      setSel(sel === i ? -1 : i);
    }
  };

  const cells: readonly (Piece | null)[] = s
    ? s.cells
    : range(60).map((i) => {
        const spot = side === 1 ? i - 30 : 29 - i;
        return spot >= 0 && spot < 30 && draft[spot] >= 0 ? { o: side, k: draft[spot], up: false, mask: 0 } : null;
      });
  const faceUp = (p: Piece) => p.up || over || (dark && !cover && p.o === (ai ? 1 : side));
  const selected = sel < 0 ? -1 : s ? sel : postOf(side, sel);
  // Two players with hidden pieces each look from their own end of the board.
  const turned = passing && !over && side === 2;
  const place = (i: number) => (turned ? 59 - i : i);

  /** The latest fight as `viewer` saw it. */
  const report = (viewer: Side) => {
    const last = s?.last;
    if (!last?.out) return '';
    const attacked = last.by === viewer;
    const lostOwn = last.out === 'none' || last.out === (attacked ? 'd' : 'a');
    const own = names[attacked ? last.attacker : last.defender!];
    const text = !lostOwn ? t('ui.junqi.won') : t(last.out === 'none' ? 'ui.junqi.both' : 'ui.junqi.lost', { piece: own });
    return last.flagShown ? `${text} ${t('ui.junqi.flagShown')}` : text;
  };
  const news = s && (ai || dark) && s.starter ? report(ai ? human : side) : '';
  const status = over || cover
    ? ''
    : selected >= 0 && cells[selected]
      ? names[cells[selected]!.k]
      : !s
        ? `${ai ? '' : `${color(side)}: `}${t('ui.junqi.setup')}`
        : news || (aiTurn ? t('ui.aiThinking') : !s.starter ? t('ui.junqi.flipFirst') : ai ? t('ui.junqi.youAre', { player: color(human) }) : t('ui.turnOf', { player: color(side) }));

  const label = (p: Piece | null) => (!p ? '–' : faceUp(p) ? `${color(p.o)}, ${names[p.k]}` : dark ? `${color(p.o)}, ?` : '?');
  const canTap = (i: number) => (s ? targets.has(i) || usable.has(i) : !cover && !!cells[i]);
  const count = (o: number) => cells.filter((p) => p?.o === o).length;

  useSave('junqi', !!s && !over && s.last !== null, { s });
  return (
    <GameShell
      title="Luzhanqi"
      accent="#b45309"
      iconUrl="./icon.svg"
      pills={[
        { label: 'Turn', value: s && !s.starter ? '–' : color(side) },
        { label: 'Pieces', value: s && s.starter ? `${count(1)} : ${count(2)}` : '25 : 25' },
        winsPill('junqi'),
      ]}
      onRestart={restart}
      settingsContent={
        <>
          <Seg
            label={t('ui.junqi.variant')}
            value={prefs.variant}
            options={[
              ['flip', t('ui.junqi.flip')],
              ['dark', t('ui.junqi.dark')],
            ]}
            onChange={(variant) => {
              setPrefs({ variant });
              start(variant);
            }}
          />
          <VersusSettings
            prefs={prefs}
            onChange={(patch) => {
              setPrefs(patch);
              restart();
            }}
          />
          <Seg
            label={t('ui.junqi.labels')}
            value={prefs.labels}
            options={[
              ['num', '1–9'],
              ['zh', '中文'],
            ]}
            onChange={(labels) => setPrefs({ labels })}
          />
        </>
      }
      helpContent={null}
    >
      {!s && !cover && (
        <Row>
          <Btn
            onClick={() => {
              sfx.tap();
              setDraft(randomLayout());
              setSel(-1);
            }}
          >
            {t('ui.shuffle')}
          </Btn>
          <Btn primary onClick={ready}>
            {t('ui.ready')}
          </Btn>
        </Row>
      )}
      <Status>{status}</Status>
      <div className="k-panel jq-panel">
        <svg viewBox={`0 0 5 ${HEIGHT}`}>
          {LINES.map(([i, j, rail]) => (
            <g key={`${i}-${j}`} className={rail ? 'rail' : 'road'}>
              <line x1={xOf(i)} y1={yOf(i)} x2={xOf(j)} y2={yOf(j)} />
              {rail && <line className="ties" x1={xOf(i)} y1={yOf(i)} x2={xOf(j)} y2={yOf(j)} />}
            </g>
          ))}
          {range(60).map((n) => {
            const i = place(n);
            const p = cells[i];
            const moved = !cover && s?.last && (s.last.from === i || s.last.to === i);
            const target = targets.has(i);
            return (
              <g
                key={n}
                transform={`translate(${xOf(n)} ${yOf(n)})`}
                {...svgButton(`${Math.floor(n / 5) + 1}, ${(n % 5) + 1}: ${label(p)}`, canTap(i) ? () => tap(i) : undefined)}
              >
                {isCamp[i] ? (
                  <circle r="0.31" className={`post camp${moved ? ' last' : ''}`} />
                ) : (
                  <rect x="-0.43" y="-0.27" width="0.86" height="0.54" rx={isHQ[i] ? 0.27 : 0.07} className={`post${isHQ[i] ? ' hq' : ''}${moved ? ' last' : ''}`} />
                )}
                {p && (
                  <g className={`unit${faceUp(p) ? ` o${p.o}` : dark ? ` back o${p.o}` : ' back'}${selected === i ? ' sel' : ''}`}>
                    <rect x="-0.38" y="-0.22" width="0.76" height="0.44" rx="0.06" />
                    {faceUp(p) ? <Mark k={p.k} labels={prefs.labels} /> : dark && !cover && <Clue mask={p.mask} labels={prefs.labels} />}
                  </g>
                )}
                {target && (p ? <rect x="-0.42" y="-0.26" width="0.84" height="0.52" rx="0.09" className="aim" /> : <circle r="0.11" className="dot" />)}
              </g>
            );
          })}
        </svg>
        {cover && (
          <Banner title={t('ui.junqi.passTo', { player: color(side) })} sub={s?.last ? report(s.last.by) : undefined}>
            <Btn primary onClick={() => setCover(false)}>
              {t('ui.ready')}
            </Btn>
          </Banner>
        )}
        {over && (
          <Banner
            title={
              s.result === 3 ? t('ui.draw') : ai ? t(s.result === human ? 'ui.youWin' : 'ui.youLost') : t('ui.winnerWins', { winner: color(s.result) })
            }
          >
            <Btn primary onClick={restart}>
              {t('ui.playAgain')}
            </Btn>
          </Banner>
        )}
      </div>
    </GameShell>
  );
}
