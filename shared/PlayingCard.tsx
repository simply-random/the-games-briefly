import type { CSSProperties, ReactNode } from 'react';
import { BIG_JOKER, cardName, isJoker, isRed, rankName, suitOf, SUITS, type Card } from './cards';
import { range } from './util';

/** One card; `card` undefined draws an empty slot, `back` the reverse side. */
export function CardView({
  card,
  back,
  onClick,
  disabled,
  dim,
  up,
  glow,
  className = '',
  style,
  label,
}: {
  card?: Card;
  back?: boolean;
  onClick?: () => void;
  disabled?: boolean;
  dim?: boolean;
  up?: boolean;
  glow?: boolean;
  className?: string;
  style?: CSSProperties;
  label?: string;
}) {
  const face = card !== undefined && !back;
  const cls = [
    'pc',
    back && 'back',
    card === undefined && !back && 'slot',
    face && isRed(card) && 'red',
    dim && 'dim',
    up && 'up',
    glow && 'glow',
    className,
  ]
    .filter(Boolean)
    .join(' ');
  const inner: ReactNode = face && isJoker(card) ? (
    <>
      <span className="pc-corner pc-joker">JOKER</span>
      <span className="pc-suit">{card === BIG_JOKER ? '★' : '☆'}</span>
    </>
  ) : face && (
    <>
      <span className="pc-corner">
        {rankName(card)}
        <i>{SUITS[suitOf(card)]}</i>
      </span>
      <span className="pc-suit">{SUITS[suitOf(card)]}</span>
    </>
  );
  const name = label ?? (face ? cardName(card) : '');
  if (!onClick) {
    return (
      <div className={cls} style={style} role={name ? 'img' : undefined} aria-label={name || undefined}>
        {inner}
      </div>
    );
  }
  return (
    <button type="button" className={cls} style={style} onClick={onClick} disabled={disabled} aria-label={name} aria-pressed={up}>
      {inner}
    </button>
  );
}

export interface Seat {
  name: string;
  info: string;
}

/** Four players around a trick; seat 0 is the human at the bottom and play passes clockwise. */
export function TrickTable({
  seats,
  trick,
  leader,
  turn,
  by,
  children,
}: {
  seats: readonly Seat[];
  trick: readonly Card[];
  leader: number;
  turn: number;
  /** Who played each card, when not every seat takes part. */
  by?: readonly number[];
  children?: ReactNode;
}) {
  return (
    <div className="tt">
      {seats.map((seat, i) => (
        <div key={i} className={`tt-seat${turn === i ? ' on' : ''}`} style={{ gridArea: ['s', 'w', 'n', 'e'][i] }}>
          {seat.name}
          <small>{seat.info}</small>
        </div>
      ))}
      <div className="tt-center">
        {trick.map((c, i) => (
          <CardView key={c} card={c} className={`p${by ? by[i] : (leader + i) % 4}`} />
        ))}
      </div>
      {children}
    </div>
  );
}

/** A hand that wraps to more rows when it is too long to read in one. */
export function HandRows({ cards, draw }: { cards: readonly Card[]; draw: (c: Card) => ReactNode }) {
  const rows = cards.length > 26 ? 3 : cards.length > 13 ? 2 : 1;
  const size = Math.ceil(cards.length / rows);
  return (
    <>
      {range(rows).map((r) => (
        <div key={r} className="pc-hand" style={handStyle(size)}>
          {cards.slice(r * size, (r + 1) * size).map(draw)}
        </div>
      ))}
    </>
  );
}

/** Overlap that keeps a hand of `count` cards inside the panel on any screen. */
export const handStyle = (count: number): CSSProperties =>
  ({
    '--cw': 'clamp(44px, 13vw, 62px)',
    '--overlap': `min(6px, calc((min(100vw, 700px) - 52px - var(--cw)) / ${Math.max(1, count - 1)} - var(--cw)))`,
  }) as CSSProperties;
