import { useCallback, useEffect, useMemo, useState } from 'react';
import { GameShell } from '../../shared/GameShell';
import { useT } from '../../shared/i18n';
import { loadGamePrefs, saveGamePrefs, vibrate } from '../../shared/prefs';
import { sfx } from '../../shared/sound';
import { loadGameStat, recordGameResult } from '../../shared/stats';
import { useSave, useSaved } from '../../shared/save';
import {
  BOARD_SIZE,
  FLEET_SPECS,
  applyEnemyShot,
  applyPlayerShot,
  canPlaceShip,
  createBattleshipState,
  createEmptyBoard,
  getShipCells,
  isFleetComplete,
  placeShip,
  randomizeFleet,
  startBattle,
  type BattleshipDifficulty,
  type BattleshipState,
  type Orientation,
  type PlacedShip,
  type ShipId,
} from './engine';

interface BattleshipPrefs {
  difficulty: BattleshipDifficulty;
}

const COL_LABELS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'];
const ROW_LABELS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];

export function AppBattleship() {
  const t = useT();
  const [prefs, setPrefs] = useState<BattleshipPrefs>(() =>
    loadGamePrefs<BattleshipPrefs>('battleship', { difficulty: 'medium' }),
  );
  const saved = useSaved('battleship');
  const [state, setState] = useState<BattleshipState>(() => saved.get<BattleshipState>('state', () =>
    createBattleshipState(prefs.difficulty)));
  const [selectedShipId, setSelectedShipId] = useState<ShipId | null>(FLEET_SPECS[0].id);
  const [orientation, setOrientation] = useState<Orientation>('H');
  const [hoverCell, setHoverCell] = useState<[number, number] | null>(null);
  const [mobileTab, setMobileTab] = useState<'enemy' | 'player'>('enemy');

  const updatePrefs = (patch: Partial<BattleshipPrefs>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    saveGamePrefs('battleship', next);
    if (patch.difficulty) {
      setState((curr) => ({ ...curr, difficulty: patch.difficulty! }));
    }
  };

  const restart = useCallback(() => {
    setState(createBattleshipState(prefs.difficulty));
    setSelectedShipId(FLEET_SPECS[0].id);
    setOrientation('H');
    setHoverCell(null);
    setMobileTab('enemy');
    sfx.tap();
  }, [prefs.difficulty]);

  const toggleOrientation = useCallback(() => {
    setOrientation((o) => (o === 'H' ? 'V' : 'H'));
    sfx.tap();
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (state.phase !== 'setup') return;
      if (e.key === 'r' || e.key === 'R') {
        toggleOrientation();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [state.phase, toggleOrientation]);

  const handleAutoPlace = () => {
    if (state.phase !== 'setup') return;
    const fleet = randomizeFleet();
    setState((curr) => ({
      ...curr,
      player: fleet,
      lastMessage: 'Fleet deployed! Adjust any ship or press Start Battle.',
    }));
    setSelectedShipId(null);
    sfx.flip();
    vibrate(12);
  };

  const handleClearFleet = () => {
    if (state.phase !== 'setup') return;
    setState((curr) => ({
      ...curr,
      player: createEmptyBoard(),
      lastMessage: 'Board cleared. Select a ship and click to place it.',
    }));
    setSelectedShipId(FLEET_SPECS[0].id);
    sfx.tap();
  };

  const handleStartBattle = () => {
    if (!isFleetComplete(state.player)) return;
    setState((curr) => startBattle(curr));
    setHoverCell(null);
    setMobileTab('enemy');
    sfx.clear();
    vibrate(18);
  };

  const selectedSpec = useMemo(
    () => FLEET_SPECS.find((s) => s.id === selectedShipId) ?? null,
    [selectedShipId],
  );

  const previewMap = useMemo(() => {
    const map = new Map<string, 'valid' | 'invalid'>();
    if (state.phase !== 'setup' || !selectedSpec || !hoverCell) return map;
    const [hr, hc] = hoverCell;
    const ok = canPlaceShip(
      state.player,
      selectedSpec.id,
      hr,
      hc,
      selectedSpec.length,
      orientation,
    );
    for (const [r, c] of getShipCells(hr, hc, selectedSpec.length, orientation)) {
      if (r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE) {
        map.set(`${r},${c}`, ok ? 'valid' : 'invalid');
      }
    }
    return map;
  }, [state.phase, state.player, selectedSpec, hoverCell, orientation]);

  const handleSetupCellClick = (r: number, c: number) => {
    if (state.phase !== 'setup') return;

    // If no ship selected, clicking an existing ship selects it for relocation
    if (!selectedSpec) {
      const existingId = state.player.grid[r][c];
      if (existingId) {
        setSelectedShipId(existingId);
        sfx.tap();
      }
      return;
    }

    const updated = placeShip(state.player, selectedSpec, r, c, orientation);
    if (!updated) {
      sfx.lose();
      return;
    }

    sfx.flip();
    vibrate(10);

    const nextUnplaced = FLEET_SPECS.find(
      (spec) => !updated.ships.some((s) => s.id === spec.id),
    );
    setSelectedShipId(nextUnplaced ? nextUnplaced.id : null);
    setState((curr) => ({
      ...curr,
      player: updated,
      lastMessage: nextUnplaced
        ? `Placed ${selectedSpec.name}. Next: ${nextUnplaced.name} (${nextUnplaced.length}).`
        : 'All ships placed! Press Start Battle when ready.',
    }));
  };

  const finishGame = useCallback((next: BattleshipState) => {
    if (next.phase !== 'over') return;
    const won = next.winner === 'player';
    const accuracy =
      next.playerShots > 0 ? Math.round((next.playerHits / next.playerShots) * 100) : 0;
    if (won) {
      sfx.win();
      vibrate([30, 40, 60]);
    } else {
      sfx.lose();
    }
    recordGameResult('battleship', { won, score: accuracy });
  }, []);

  const handleEnemyCellClick = (r: number, c: number) => {
    if (state.phase !== 'battle' || state.turn !== 'player') return;
    const { state: next, result } = applyPlayerShot(state, r, c);
    if (result === 'invalid') return;

    setState(next);
    if (result === 'sunk') {
      sfx.clear();
      vibrate([20, 30, 40]);
    } else if (result === 'hit') {
      sfx.merge();
      vibrate(16);
    } else {
      sfx.tap();
    }
    finishGame(next);
  };

  useEffect(() => {
    if (state.phase !== 'battle' || state.turn !== 'enemy') return;
    const id = window.setTimeout(() => {
      setState((curr) => {
        if (curr.phase !== 'battle' || curr.turn !== 'enemy') return curr;
        const { state: next, result } = applyEnemyShot(curr);
        if (result === 'sunk') {
          sfx.lose();
          vibrate([25, 35]);
        } else if (result === 'hit') {
          sfx.merge();
        } else {
          sfx.tap();
        }
        finishGame(next);
        return next;
      });
    }, 460);
    return () => window.clearTimeout(id);
  }, [state.phase, state.turn, finishGame]);

  const playerShipsAfloat = state.player.ships.filter((s) => s.hits < s.length).length;
  const enemyShipsAfloat = state.enemy.ships.filter((s) => s.hits < s.length).length;
  const accuracy =
    state.playerShots > 0 ? Math.round((state.playerHits / state.playerShots) * 100) : 0;
  const wins = loadGameStat('battleship').wins;
  const fleetReady = isFleetComplete(state.player);

  const diffLabel = (d: BattleshipDifficulty) =>
    d === 'easy' ? t('ui.easy') : d === 'medium' ? t('ui.medium') : t('ui.hard');

  const renderShipBadges = (ships: PlacedShip[], showRemainingOnly = false) => (
    <div className="bs-ship-badges">
      {FLEET_SPECS.map((spec) => {
        const placed = ships.find((s) => s.id === spec.id);
        const isSunk = placed ? placed.hits >= placed.length : false;
        return (
          <span
            key={spec.id}
            className={`bs-badge${isSunk ? ' sunk' : ''}`}
            title={`${spec.name} (${spec.length})`}
          >
            <span className="bs-badge-name">{spec.name}</span>
            <span className="bs-badge-pips" aria-hidden="true">
              {Array.from({ length: spec.length }, (_, i) => (
                <span
                  key={i}
                  className={`bs-pip${isSunk || (!showRemainingOnly && placed && i < placed.hits) ? ' hit' : ''}`}
                />
              ))}
            </span>
          </span>
        );
      })}
    </div>
  );

  useSave('battleship', state.phase === 'battle', { state });
  return (
    <GameShell
      title="Battleship"
      accent="#2563eb"
      iconUrl="./icon.svg"
      pills={
        state.phase === 'setup'
          ? [
              { label: 'Placed', value: `${state.player.ships.length}/5` },
              { label: 'Wins', value: wins },
            ]
          : [
              { label: 'Enemy', value: `${enemyShipsAfloat}/5` },
              { label: 'Yours', value: `${playerShipsAfloat}/5` },
              { label: 'Accuracy', value: `${accuracy}%` },
              { label: 'Wins', value: wins },
            ]
      }
      controls={
        <div className="seg-group" role="group" aria-label={t('ui.difficulty')}>
          {(['easy', 'medium', 'hard'] as BattleshipDifficulty[]).map((d) => (
            <button
              key={d}
              type="button"
              className="seg-btn"
              aria-pressed={prefs.difficulty === d}
              onClick={() => updatePrefs({ difficulty: d })}
            >
              {diffLabel(d)}
            </button>
          ))}
        </div>
      }
      onRestart={restart}
      settingsContent={
        <div className="setting-row">
          <span>{t('ui.difficulty')}</span>
          <div className="seg-group" role="group" aria-label={t('ui.difficulty')}>
            {(['easy', 'medium', 'hard'] as BattleshipDifficulty[]).map((d) => (
              <button
                key={d}
                type="button"
                className="seg-btn"
                aria-pressed={prefs.difficulty === d}
                onClick={() => updatePrefs({ difficulty: d })}
              >
                {diffLabel(d)}
              </button>
            ))}
          </div>
        </div>
      }
      helpContent={
        <>
          <p>
            Deploy your 5-ship fleet on the 10×10 grid, then take turns firing salvos to sink the
            enemy fleet before yours is destroyed.
          </p>
          <ul>
            <li>
              <strong>Fleet Setup:</strong> Select a ship and click to place it, press{' '}
              <strong>Rotate</strong> (or R) to flip Horizontal/Vertical, or click{' '}
              <strong>Auto-Place</strong> to randomize.
            </li>
            <li>
              <strong>Battle:</strong> Click any uncharted square in <strong>Enemy Waters</strong>{' '}
              to fire. Red markers indicate hits, white dots are misses, and dark crimson marks sunk
              ships.
            </li>
            <li>
              <strong>AI Difficulty:</strong> Easy fires randomly; Medium hunts in checkerboard
              parity and targets adjacent hits; Hard uses a probability density map.
            </li>
          </ul>
        </>
      }
    >
      <div className="bs-status">{state.lastMessage}</div>

      {state.phase === 'setup' ? (
        <div className="bs-setup-layout">
          <div className="bs-board-card">
            <div className="bs-board-header">
              <h2>{t('ui.placeShips')}</h2>
              <span className="bs-orient-pill">
                {orientation === 'H' ? 'Horizontal →' : 'Vertical ↓'}
              </span>
            </div>

            <div
              className="bs-grid-frame"
              onMouseLeave={() => setHoverCell(null)}
            >
              <div className="bs-col-headers">
                <span />
                {COL_LABELS.map((col) => (
                  <span key={col}>{col}</span>
                ))}
              </div>
              <div className="bs-grid-body">
                <div className="bs-row-headers">
                  {ROW_LABELS.map((row) => (
                    <span key={row}>{row}</span>
                  ))}
                </div>
                <div className="bs-grid">
                  {Array.from({ length: BOARD_SIZE }, (_, r) =>
                    Array.from({ length: BOARD_SIZE }, (_, c) => {
                      const shipId = state.player.grid[r][c];
                      const preview = previewMap.get(`${r},${c}`);
                      return (
                        <button
                          key={`${r}-${c}`}
                          type="button"
                          className={`bs-cell${shipId ? ' ship' : ''}${preview ? ` preview-${preview}` : ''}`}
                          onClick={() => handleSetupCellClick(r, c)}
                          onMouseEnter={() => setHoverCell([r, c])}
                          aria-label={`${ROW_LABELS[r]}${c + 1}${shipId ? `, ${shipId}` : ''}`}
                        />
                      );
                    }),
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="bs-dock">
            <h3>Your Ships</h3>
            <div className="bs-ship-list">
              {FLEET_SPECS.map((spec) => {
                const isPlaced = state.player.ships.some((s) => s.id === spec.id);
                const isSelected = selectedShipId === spec.id;
                return (
                  <button
                    key={spec.id}
                    type="button"
                    className={`bs-ship-btn${isSelected ? ' selected' : ''}${isPlaced ? ' placed' : ''}`}
                    onClick={() => {
                      setSelectedShipId(spec.id);
                      sfx.tap();
                    }}
                  >
                    <span className="bs-ship-label">
                      {spec.name} ({spec.length})
                    </span>
                    <span className="bs-ship-blocks" aria-hidden="true">
                      {Array.from({ length: spec.length }, (_, i) => (
                        <span key={i} className="bs-ship-block" />
                      ))}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="bs-dock-actions">
              <button type="button" className="btn-secondary" onClick={toggleOrientation}>
                {t('ui.rotate')} ({orientation})
              </button>
              <button type="button" className="btn-secondary" onClick={handleAutoPlace}>
                {t('ui.autoPlace')}
              </button>
              <button type="button" className="btn-secondary" onClick={handleClearFleet}>
                {t('ui.clear')}
              </button>
            </div>

            <button
              type="button"
              className="btn-primary bs-start-btn"
              onClick={handleStartBattle}
              disabled={!fleetReady}
            >
              {t('ui.startGame')}
            </button>
          </div>
        </div>
      ) : (
        <div className="bs-battle-wrap">
          <div className="bs-mobile-tabs">
            <div className="seg-group" role="tablist" aria-label="Board view">
              <button
                type="button"
                role="tab"
                className="seg-btn"
                aria-pressed={mobileTab === 'enemy'}
                onClick={() => setMobileTab('enemy')}
              >
                Enemy Waters ({enemyShipsAfloat})
              </button>
              <button
                type="button"
                role="tab"
                className="seg-btn"
                aria-pressed={mobileTab === 'player'}
                onClick={() => setMobileTab('player')}
              >
                Your Fleet ({playerShipsAfloat})
              </button>
            </div>
          </div>

          <div className="bs-dual-boards">
            <section
              className={`bs-board-card bs-enemy-card${mobileTab !== 'enemy' ? ' mobile-hidden' : ''}`}
            >
              <div className="bs-board-header">
                <h2>{t('ui.battlePhase')}</h2>
                <span className={`bs-turn-tag${state.turn === 'player' && state.phase === 'battle' ? ' active' : ''}`}>
                  {state.phase === 'over'
                    ? state.winner === 'player'
                      ? t('ui.victory')
                      : t('ui.defeat')
                    : state.turn === 'player'
                      ? t('ui.yourTurn')
                      : t('ui.aiThinking')}
                </span>
              </div>

              <div className="bs-grid-frame">
                <div className="bs-col-headers">
                  <span />
                  {COL_LABELS.map((col) => (
                    <span key={col}>{col}</span>
                  ))}
                </div>
                <div className="bs-grid-body">
                  <div className="bs-row-headers">
                    {ROW_LABELS.map((row) => (
                      <span key={row}>{row}</span>
                    ))}
                  </div>
                  <div className="bs-grid">
                    {Array.from({ length: BOARD_SIZE }, (_, r) =>
                      Array.from({ length: BOARD_SIZE }, (_, c) => {
                        const shot = state.enemy.shots[r][c];
                        const revealShip = state.phase === 'over' && state.enemy.grid[r][c] !== null;
                        const canFire =
                          state.phase === 'battle' &&
                          state.turn === 'player' &&
                          shot === 'unknown';
                        return (
                          <button
                            key={`${r}-${c}`}
                            type="button"
                            className={`bs-cell bs-target ${shot}${revealShip && shot === 'unknown' ? ' reveal-ship' : ''}`}
                            onClick={() => handleEnemyCellClick(r, c)}
                            disabled={!canFire}
                            aria-label={`Enemy ${ROW_LABELS[r]}${c + 1}: ${shot}`}
                          >
                            {shot === 'miss' && <span className="bs-marker-miss" />}
                            {(shot === 'hit' || shot === 'sunk') && (
                              <span className="bs-marker-hit" />
                            )}
                          </button>
                        );
                      }),
                    )}
                  </div>
                </div>
              </div>

              {renderShipBadges(state.enemy.ships, true)}
            </section>

            <section
              className={`bs-board-card bs-player-card${mobileTab !== 'player' ? ' mobile-hidden' : ''}`}
            >
              <div className="bs-board-header">
                <h2>Your Fleet</h2>
                <span className="bs-orient-pill">{playerShipsAfloat} afloat</span>
              </div>

              <div className="bs-grid-frame">
                <div className="bs-col-headers">
                  <span />
                  {COL_LABELS.map((col) => (
                    <span key={col}>{col}</span>
                  ))}
                </div>
                <div className="bs-grid-body">
                  <div className="bs-row-headers">
                    {ROW_LABELS.map((row) => (
                      <span key={row}>{row}</span>
                    ))}
                  </div>
                  <div className="bs-grid">
                    {Array.from({ length: BOARD_SIZE }, (_, r) =>
                      Array.from({ length: BOARD_SIZE }, (_, c) => {
                        const shipId = state.player.grid[r][c];
                        const shot = state.player.shots[r][c];
                        return (
                          <div
                            key={`${r}-${c}`}
                            className={`bs-cell${shipId ? ' ship' : ''} ${shot}`}
                            aria-label={`Your ${ROW_LABELS[r]}${c + 1}: ${shot}`}
                          >
                            {shot === 'miss' && <span className="bs-marker-miss" />}
                            {(shot === 'hit' || shot === 'sunk') && (
                              <span className="bs-marker-hit" />
                            )}
                          </div>
                        );
                      }),
                    )}
                  </div>
                </div>
              </div>

              {renderShipBadges(state.player.ships, false)}
            </section>
          </div>

          {state.phase === 'over' && (
            <div className="board-banner">
              <h2>{state.winner === 'player' ? t('ui.victory') : t('ui.defeat')}</h2>
              <p>
                {state.winner === 'player'
                  ? `Enemy fleet sunk in ${state.playerShots} shots (${accuracy}% accuracy).`
                  : `Your fleet was sunk after ${state.enemyShots} enemy salvos.`}
              </p>
              <div className="board-banner-actions">
                <button type="button" className="btn-primary" onClick={restart}>
                  {t('ui.playAgain')}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </GameShell>
  );
}
