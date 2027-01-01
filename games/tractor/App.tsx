import { useState } from 'react';
import { SUITS } from '../../shared/cards';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { Banner, Btn, Row, Seg, Status, useDelayed, usePrefs, useResult, winsPill } from '../../shared/kit';
import { CardView, HandRows } from '../../shared/PlayingCard';
import { useSave, useSaved } from '../../shared/save';
import { sfx } from '../../shared/sound';
import {
  bestPlay, bidsFor, bury, chooseBury, chooseTractor, chooseTractorBid, collectTractor, face, KITTY, levelName, makeBid, mayPlay, newTractor,
  nextTractor, playTractor, type Tile, type TractorState,
} from './engine';

export function AppTractor() {
  const t = useT();
  const [prefs, setPrefs] = usePrefs('tractor', { target: 3 });
  const saved = useSaved('tractor');
  const [s, setS] = useState(() => saved.get('s', () => newTractor(prefs.target)));
  const [sel, setSel] = useState<readonly Tile[]>([]);
  const names = [t('ui.you'), t('ui.west'), t('ui.north'), t('ui.east')];
  const over = s.phase === 'over';
  const ended = over || s.phase === 'handEnd';
  const won = s.result?.team === 0;
  useResult('tractor', over, () => ({ won }));

  const act = (next: TractorState) => {
    sfx.card();
    setS(next);
    setSel([]);
  };
  const restart = (target = prefs.target) => act(newTractor(target));
  const resting = s.phase === 'trickEnd';
  // Without anything to bid the player passes automatically.
  const mine = !ended && !resting && s.turn === 0 && (s.phase !== 'bid' || bidsFor(s).length > 0);
  useDelayed(!ended && !mine, resting ? 1300 : s.phase === 'bid' ? 800 : 500, s, () =>
    act(
      resting
        ? collectTractor(s)
        : s.phase === 'bid'
          ? makeBid(s, chooseTractorBid(s))
          : s.phase === 'bury'
            ? bury(s, chooseBury(s))
            : playTractor(s, chooseTractor(s)),
    ),
  );
  const hand = s.hands[0];
  const picked = sel.filter((c) => hand.includes(c));
  const bidding = s.phase === 'bid';
  const burying = mine && s.phase === 'bury';
  const playing = mine && s.phase === 'play';
  const ok = burying ? picked.length === KITTY : playing && mayPlay(s, picked);
  const suitName = (suit: number) => (suit < 0 ? t('ui.bridge.nt') : SUITS[suit]);
  const best = s.trick.length ? (s.leader + bestPlay(s.trump, s.trick)) % 4 : -1;
  const shown = bidding && s.bid ? { [s.bid.seat]: s.bid.cards } : Object.fromEntries(s.trick.map((x, i) => [(s.leader + i) % 4, x]));
  const team = (k: number) => t(k ? 'ui.canasta.them' : 'ui.canasta.us');

  useSave('tractor', !over && (!bidding || s.bid !== null || s.levels.some((l) => l > 0)), { s });
  return (
    <GameShell
      title="Tractor"
      accent="#b91c1c"
      iconUrl="./icon.svg"
      pills={[
        { label: 'Level', value: s.levels.map(levelName).join(' : ') },
        { label: 'Trump', value: bidding ? (s.bid ? suitName(s.bid.suit) : '–') : suitName(s.trump.suit) },
        { label: 'Score', value: `${s.points}/80` },
        winsPill('tractor'),
      ]}
      onRestart={() => restart()}
      settingsContent={
        <Seg
          label={t('ui.tractor.target')}
          value={prefs.target}
          options={[
            [3, '5'],
            [8, '10'],
            [12, 'A'],
          ]}
          onChange={(target) => {
            setPrefs({ target });
            restart(target);
          }}
        />
      }
      helpContent={null}
    >
      <div className="k-panel tr">
        <div className="tt">
          {names.map((name, p) => (
            <div key={p} className={`tt-seat${!ended && !resting && s.turn === p ? ' on' : ''}`} style={{ gridArea: ['s', 'w', 'n', 'e'][p] }}>
              {name}
              <small>
                {s.hands[p].length}
                {s.banker === p && ` · ${t('ui.tractor.banker')}`}
              </small>
            </div>
          ))}
          <div className="tt-center">
            {names.map((_, p) =>
              shown[p] ? (
                <div key={p} className={`tr-play p${p}${best === p ? ' best' : ''}`}>
                  {shown[p].map((c) => (
                    <CardView key={c} card={face(c)} />
                  ))}
                </div>
              ) : null,
            )}
          </div>
        </div>
        <Status>
          {bidding
            ? mine
              ? t('ui.tractor.bid', { level: levelName(s.trump.level) })
              : s.turn === 0
                ? t('ui.pass')
                : t('ui.turnOf', { player: names[s.turn] })
            : burying
              ? `${t('ui.tractor.bury')} (${picked.length}/${KITTY})`
              : playing
                ? t(s.trick.length ? 'ui.yourTurn' : 'ui.tractor.lead')
                : !ended && !resting && t('ui.turnOf', { player: names[s.turn] })}
        </Status>
        {bidding && mine && (
          <Row>
            {bidsFor(s).map((b) => (
              <Btn key={`${b.suit}-${b.strength}`} primary onClick={() => act(makeBid(s, b))}>
                {b.suit < 0 ? `${suitName(-1)} ${b.strength === 4 ? '★★' : '☆☆'}` : `${levelName(s.trump.level)}${SUITS[b.suit]}`.repeat(b.strength)}
              </Btn>
            ))}
            <Btn onClick={() => act(makeBid(s, null))}>{t('ui.pass')}</Btn>
          </Row>
        )}
        <HandRows
          cards={hand}
          draw={(c) => (
            <CardView
              key={c}
              card={face(c)}
              up={picked.includes(c)}
              onClick={() => {
                sfx.tap();
                setSel(picked.includes(c) ? picked.filter((x) => x !== c) : [...picked, c]);
              }}
            />
          )}
        />
        {!bidding && (
          <div style={{ marginTop: 12 }}>
            <Row>
              <Btn primary disabled={!ok} onClick={() => act(burying ? bury(s, picked) : playTractor(s, picked))}>
                {t(burying ? 'ui.confirm' : 'ui.play')}
              </Btn>
              <Btn
                disabled={!mine}
                onClick={() => {
                  sfx.tap();
                  setSel(burying ? chooseBury(s) : chooseTractor(s));
                }}
              >
                {t('ui.hint')}
              </Btn>
              <Btn disabled={!picked.length} onClick={() => setSel([])}>
                {t('ui.clear')}
              </Btn>
            </Row>
          </div>
        )}
        {ended && s.result && (
          <Banner
            title={over ? t(won ? 'ui.youWin' : 'ui.youLost') : `${team(s.result.team)} +${s.result.steps}`}
            sub={
              <>
                {t('ui.tractor.points', { points: s.points })}
                {s.result.kitty > 0 && ` (${t('ui.tractor.kitty')} +${s.result.kitty})`}
                <br />
                {s.levels.map(levelName).join(' : ')}
              </>
            }
          >
            <Btn primary onClick={() => (over ? restart() : act(nextTractor(s)))}>
              {over ? t('ui.playAgain') : t('ui.nextRound')}
            </Btn>
          </Banner>
        )}
      </div>
    </GameShell>
  );
}
