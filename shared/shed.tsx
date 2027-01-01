import { useState, type ReactNode } from 'react';
import type { Card } from './cards';
import { useT } from './i18n';
import { Btn, Row } from './kit';
import { CardView, HandRows } from './PlayingCard';
import { sfx } from './sound';

/** What a seat did last; null = nothing yet in this round. */
export type LastPlay = readonly Card[] | 'pass' | null;
export interface ShedSeat {
  name: string;
  count: number;
  /** Role or score under the name. */
  info?: ReactNode;
  play: LastPlay;
  on: boolean;
  /** Whether this play has to be beaten. */
  best: boolean;
}

/** Opponents side by side with their latest plays, and the player's own play below. */
export function ShedTable({ seats }: { seats: readonly ShedSeat[] }) {
  const t = useT();
  const shown = ({ play, best }: ShedSeat, own = false) => (
    <div className={`shed-play${own ? ' mine' : ''}${best ? ' best' : ''}`}>
      {play === 'pass' ? <span className="shed-pass">{t('ui.pass')}</span> : play?.map((c) => <CardView key={c} card={c} />)}
    </div>
  );
  return (
    <div className="shed" style={{ gridTemplateColumns: `repeat(${seats.length - 1}, minmax(0, 1fr))` }}>
      {seats.slice(1).map((seat, k) => (
        <div key={k} className={`shed-seat${seat.on ? ' on' : ''}`}>
          <div className="shed-name">
            {seat.name} · <b>{seat.count}</b>
            {seat.info !== undefined && <div>{seat.info}</div>}
          </div>
          {shown(seat)}
        </div>
      ))}
      {shown(seats[0], true)}
    </div>
  );
}

/** The player's hand: tap cards to pick them, then play, pass or ask for a hint. */
export function ShedHand({
  hand,
  active,
  canPass,
  check,
  hint,
  onPlay,
  onPass,
}: {
  hand: readonly Card[];
  active: boolean;
  canPass: boolean;
  /** Whether these cards may be played now. */
  check: (cards: Card[]) => boolean;
  /** A suggested play; null suggests passing. */
  hint: () => readonly Card[] | null;
  onPlay: (cards: Card[]) => void;
  onPass: () => void;
}) {
  const t = useT();
  const [sel, setSel] = useState<readonly Card[]>([]);
  const picked = sel.filter((c) => hand.includes(c));
  return (
    <div className="shed-hand">
      <HandRows
        cards={hand}
        draw={(c) => (
          <CardView
            key={c}
            card={c}
            up={picked.includes(c)}
            onClick={() => {
              sfx.tap();
              setSel(picked.includes(c) ? picked.filter((x) => x !== c) : [...picked, c]);
            }}
          />
        )}
      />
      <div style={{ marginTop: 12 }}>
        <Row>
          <Btn
            primary
            disabled={!active || !check(picked)}
            onClick={() => {
              setSel([]);
              onPlay(picked);
            }}
          >
            {t('ui.play')}
          </Btn>
          <Btn
            disabled={!active || !canPass}
            onClick={() => {
              setSel([]);
              onPass();
            }}
          >
            {t('ui.pass')}
          </Btn>
          <Btn
            disabled={!active}
            onClick={() => {
              sfx.tap();
              const cards = hint();
              if (cards) setSel(cards);
              else {
                setSel([]);
                onPass();
              }
            }}
          >
            {t('ui.hint')}
          </Btn>
          <Btn disabled={!picked.length} onClick={() => setSel([])}>
            {t('ui.clear')}
          </Btn>
        </Row>
      </div>
    </div>
  );
}
