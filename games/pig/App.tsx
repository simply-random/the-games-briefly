import { useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import {
  Banner, Btn, Die, Row, Seg, Status, useDelayed, useKeys, usePrefs, useResult, VersusSettings, winsPill, type VersusPrefs,
} from '../../shared/kit';
import { sfx } from '../../shared/sound';
import { useSave, useSaved } from '../../shared/save';
import { holdPig, newPig, pigRolls, rollPig } from './engine';

interface Prefs extends VersusPrefs {
  target: number;
}

export function AppPig() {
  const t = useT();
  const [prefs, setPrefs] = usePrefs<Prefs>('pig', { mode: 'ai', level: 2, target: 100 });
  const saved = useSaved('pig');
  const [s, setS] = useState(() => saved.get('s', () => newPig(prefs.target)));
  const ai = prefs.mode === 'ai';
  const over = s.winner >= 0;
  const aiTurn = ai && s.turn === 1 && !over;
  useResult('pig', over && ai, () => ({ won: s.winner === 0, score: s.scores[0] }));

  const restart = (target = prefs.target) => {
    sfx.tap();
    setS(newPig(target));
  };
  const roll = () => {
    const next = rollPig(s);
    if (next.bust) sfx.error();
    else sfx.dice();
    setS(next);
  };
  const hold = () => {
    sfx.place();
    setS(holdPig(s));
  };
  useDelayed(aiTurn, 900, s, () => (pigRolls(s, prefs.level) ? roll() : hold()));
  const canHold = !over && !aiTurn && s.pot > 0;
  useKeys((key) => {
    if (over || aiTurn) return false;
    if (key === ' ' || key === 'r') roll();
    else if (key === 'h' && canHold) hold();
    else return false;
    return true;
  });
  const names = ai ? [t('ui.you'), t('ui.ai')] : [t('ui.player1'), t('ui.player2')];

  useSave('pig', !over && (s.pot > 0 || s.turn > 0 || s.scores.some((x) => x > 0)), { s });
  return (
    <GameShell
      title="Pig"
      accent="#f472b6"
      iconUrl="./icon.svg"
      pills={[{ label: 'Target', value: s.target }, winsPill('pig')]}
      onRestart={() => restart()}
      settingsContent={
        <>
          <VersusSettings
            prefs={prefs}
            onChange={(patch) => {
              setPrefs(patch);
              restart();
            }}
          />
          <Seg
            label={t('ui.pointLimit')}
            value={prefs.target}
            options={[
              [50, '50'],
              [100, '100'],
            ]}
            onChange={(target) => {
              setPrefs({ target });
              restart(target);
            }}
          />
        </>
      }
      helpContent={null}
    >
      <div className="k-panel pi-panel">
        <div className="pi-scores">
          {names.map((n, p) => (
            <div key={p} className={s.turn === p && !over ? 'on' : ''}>
              {n}
              <strong>{s.scores[p]}</strong>
              <progress max={s.target} value={Math.min(s.target, s.scores[p] + (s.turn === p ? s.pot : 0))} />
            </div>
          ))}
        </div>
        <div className="pi-die">
          <Die value={s.die || 6} dim={!s.die || s.bust} />
          <span>+{s.pot}</span>
        </div>
        <Status>
          {!over && `${s.bust ? `${t('ui.bust')} ` : ''}${(ai && s.turn === 0 ? t('ui.yourTurn') : t('ui.turnOf', { player: names[s.turn] }))}`}
        </Status>
        <Row>
          <Btn primary disabled={over || aiTurn} onClick={roll}>
            {t('ui.roll')}
          </Btn>
          <Btn disabled={!canHold} onClick={hold}>
            {t('ui.keep')}
          </Btn>
        </Row>
        {over && (
          <Banner title={ai && s.winner === 0 ? t('ui.youWin') : t('ui.winnerWins', { winner: names[s.winner] })} sub={s.scores.join(' – ')}>
            <Btn primary onClick={() => restart()}>
              {t('ui.playAgain')}
            </Btn>
          </Banner>
        )}
      </div>
    </GameShell>
  );
}
