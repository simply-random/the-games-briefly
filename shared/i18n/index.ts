import { useEffect, useState, useSyncExternalStore } from 'react';
import type { GameId } from '../stats';
import { messages as english, type MessageKey, type Messages } from './en';

export type { MessageKey, Messages } from './en';

/** Languages the app is translated into, named in their own language. */
export const LANGUAGES = [
  { id: 'en', name: 'English' },
  { id: 'de', name: 'Deutsch' },
  { id: 'es', name: 'Español' },
  { id: 'fr', name: 'Français' },
  { id: 'it', name: 'Italiano' },
  { id: 'pt', name: 'Português' },
  { id: 'zh', name: '简体中文' },
  { id: 'ja', name: '日本語' },
  { id: 'ko', name: '한국어' },
] as const;

export type Language = (typeof LANGUAGES)[number]['id'];
/** What the user picked; `auto` follows the device. */
export type LanguageSetting = Language | 'auto';

const LANG_KEY = 'the-games-briefly-lang';

const LOADERS: Record<Exclude<Language, 'en'>, () => Promise<{ messages: Messages }>> = {
  de: () => import('./de'),
  es: () => import('./es'),
  fr: () => import('./fr'),
  it: () => import('./it'),
  pt: () => import('./pt'),
  zh: () => import('./zh'),
  ja: () => import('./ja'),
  ko: () => import('./ko'),
};

export function isLanguageSetting(v: unknown): v is LanguageSetting {
  return v === 'auto' || LANGUAGES.some((l) => l.id === v);
}

export function deviceLocales(): readonly string[] {
  return globalThis.navigator?.languages ?? [];
}

const baseOf = (locale: string) => locale.toLowerCase().split('-')[0];

/** The language to show for a setting: for `auto`, the first of the device's languages the app has. */
export function resolveLanguage(setting: LanguageSetting, locales: readonly string[] = deviceLocales()): Language {
  if (setting !== 'auto') return setting;
  for (const locale of locales) {
    const match = LANGUAGES.find((l) => l.id === baseOf(locale));
    if (match) return match.id;
  }
  return 'en';
}

export function loadLanguageSetting(): LanguageSetting {
  try {
    const raw = localStorage.getItem(LANG_KEY);
    return isLanguageSetting(raw) ? raw : 'auto';
  } catch {
    return 'auto';
  }
}

export function saveLanguageSetting(setting: LanguageSetting): void {
  try {
    localStorage.setItem(LANG_KEY, setting);
  } catch {
    // ignore storage errors
  }
}

let currentSetting: LanguageSetting = 'auto';
let language: Language = 'en';
let messages: Messages = english;
let latestRequest = 0;
const listeners = new Set<() => void>();

function notify(): void {
  listeners.forEach((l) => l());
}

/** Switch language. Its text is downloaded first; if that fails the current one stays. */
export async function setLanguage(setting: LanguageSetting): Promise<void> {
  currentSetting = setting;
  saveLanguageSetting(setting);
  const next = resolveLanguage(setting);
  latestRequest += 1;
  const request = latestRequest;
  const loaded = next === 'en' ? { messages: english } : await LOADERS[next]();
  if (request !== latestRequest) return;
  messages = loaded.messages;
  language = next;
  if (typeof document !== 'undefined') {
    document.documentElement.lang = next === 'zh' ? 'zh-Hans' : next;
  }
  notify();
}

export function currentLanguage(): Language {
  return language;
}

export function currentLanguageSetting(): LanguageSetting {
  return currentSetting;
}

function subscribe(onChange: () => void): () => void {
  listeners.add(onChange);
  return () => listeners.delete(onChange);
}

/** Re-renders the calling component when the active language changes. */
export function useLanguage(): Language {
  return useSyncExternalStore(subscribe, currentLanguage, currentLanguage);
}

/** Convenience hook for components that need `t()` and should re-render on language change. */
export function useT(): typeof t {
  useLanguage();
  return t;
}

/** Hook for reading and updating the persisted language setting across tabs/games. */
export function useLanguageSetting(): [LanguageSetting, (next: LanguageSetting) => void] {
  useLanguage();
  const [setting, setSettingState] = useState<LanguageSetting>(() => loadLanguageSetting());

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === LANG_KEY || e.key === null) {
        const next = loadLanguageSetting();
        setSettingState(next);
        void setLanguage(next);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const update = (next: LanguageSetting) => {
    setSettingState(next);
    void setLanguage(next);
  };

  return [setting, update];
}

/** Text in the current language, with `{name}` placeholders filled in. */
export function t(key: MessageKey, values?: Record<string, string | number>): string {
  const text = messages[key] ?? english[key];
  return values ? text.replace(/\{(\w+)\}/g, (whole, name) => String(values[name] ?? whole)) : text;
}

/** For text chosen dynamically by a key; undefined when there is no translation key. */
export function tOptional(key: string): string | undefined {
  return (messages as Record<string, string>)[key];
}

/** Maps an English game title (as passed to GameShell) to its game ID if available. */
const ENGLISH_TITLE_TO_ID: Record<string, GameId> = {
  '2048': '2048',
  'Minesweeper': 'minesweeper',
  'Sudoku': 'sudoku',
  'Nonogram': 'nonogram',
  'Snake': 'snake',
  'Blocks': 'blocks',
  'Breakout': 'breakout',
  'Connect 4': 'connect4',
  'Reversi': 'reversi',
  'Checkers': 'checkers',
  'Mancala': 'mancala',
  'Dots & Boxes': 'dotsboxes',
  'Gomoku': 'gomoku',
  'Ultimate Tic-Tac-Toe': 'uttt',
  'Chess': 'chess',
  'Hex': 'hex',
  'Go': 'go',
  "Nine Men's Morris": 'morris',
  'Nine Men’s Morris': 'morris',
  'Backgammon': 'backgammon',
  'Hnefatafl': 'hnefatafl',
  'Wordplay': 'wordplay',
  'Memory Match': 'memory',
  'Klondike Solitaire': 'klondike',
  'FreeCell': 'freecell',
  'Spider Solitaire': 'spider',
  'Blackjack': 'blackjack',
  'Mahjong Solitaire': 'mahjong',
  'Mastermind': 'mastermind',
  '15-Puzzle': 'fifteen',
  'Lights Out': 'lightsout',
  'KenKen': 'kenken',
  'Flood-It': 'floodit',
  'Peg Solitaire': 'pegsolitaire',
  'Pipes': 'pipes',
  'Towers of Hanoi': 'hanoi',
  'Pong': 'pong',
  'Space Invaders': 'invaders',
  'Asteroids': 'asteroids',
  'Simon Says': 'simon',
  'Yahtzee': 'yahtzee',
  'Battleship': 'battleship',
  'Quoridor': 'quoridor',
  'Xiangqi': 'xiangqi',
  'Shogi': 'shogi',
  'Sokoban': 'sokoban',
  'Slitherlink': 'slitherlink',
  'Kakuro': 'kakuro',
  'Hashi': 'hashi',
  'Futoshiki': 'futoshiki',
  'Nurikabe': 'nurikabe',
  'Hitori': 'hitori',
  'Star Battle': 'starbattle',
  'Binairo': 'binairo',
  'Killer Sudoku': 'killersudoku',
  'Water Sort': 'watersort',
  'Block Fit': 'blockfit',
  'Tangram': 'tangram',
  'Hearts': 'hearts',
  'Spades': 'spades',
  'Gin Rummy': 'ginrummy',
  'Crazy Eights': 'crazyeights',
  'Cribbage': 'cribbage',
  'Pyramid': 'pyramid',
  'TriPeaks': 'tripeaks',
  'Golf Solitaire': 'golf',
  'Video Poker': 'videopoker',
  'Gem Match': 'match3',
  'Bubble Shooter': 'bubbles',
  'Maze Chase': 'mazechase',
  'Road Hopper': 'roadhop',
  'Meteor Defense': 'missiles',
  'Mole Bop': 'moles',
  'Dominoes': 'dominoes',
  'Chinese Checkers': 'chinesecheckers',
  'Pentago': 'pentago',
  'Fox & Geese': 'foxgeese',
  'Ludo': 'ludo',
  'Pig': 'pig',
  "Liar's Dice": 'liarsdice',
  'Liar’s Dice': 'liarsdice',
  'Word Search': 'wordsearch',
  'Hangman': 'hangman',
  'Anagrams': 'anagrams',
  'Letter Grid': 'lettergrid',
  'Reaction Test': 'reaction',
  'Number Link': 'numberlink',
  'Light Up': 'akari',
  'Skyscrapers': 'skyscrapers',
  'Tents': 'tents',
  'Masyu': 'masyu',
  'Yukon': 'yukon',
  'Euchre': 'euchre',
  'Durak': 'durak',
  'Texas Hold’em': 'holdem',
  'Royal Game of Ur': 'ur',
  'Lines of Action': 'loa',
  'Lunar Lander': 'lunar',
  'Shikaku': 'shikaku',
  'Go Fish': 'gofish',
  'Konane': 'konane',
  'Tower Stack': 'stack',
  'Luzhanqi': 'junqi',
  'Jungle': 'jungle',
  'Banqi': 'banqi',
  'Ataxx': 'ataxx',
  'Traffic Jam': 'trafficjam',
  'Fillomino': 'fillomino',
  'Heyawake': 'heyawake',
  'Oh Hell': 'ohhell',
  'Big Two': 'bigtwo',
  'Dou Dizhu': 'doudizhu',
  'Tile Rummy': 'tilerummy',
  'Mahjong': 'mahjong4',
  'Bridge': 'bridge',
  'Cryptogram': 'cryptogram',
  'Koi-Koi': 'koikoi',
  'Tractor': 'tractor',
  'Amazons': 'amazons',
  'Galaxies': 'galaxies',
  'Canasta': 'canasta',
  'Scopa': 'scopa',
  'President': 'president',
  'Yut Nori': 'yutnori',
  'Yajilin': 'yajilin',
  'Jigsaw Sudoku': 'jigsawsudoku',
  'Forty Thieves': 'fortythieves',
  "Texas Hold'em": 'holdem',
};

export const titleToId = (title: string): GameId | undefined => ENGLISH_TITLE_TO_ID[title];

export function translateTitle(title: string): string {
  const id = ENGLISH_TITLE_TO_ID[title];
  return id ? (tOptional(`game.${id}.name`) ?? title) : title;
}

export function translateHelp(title: string): string | undefined {
  const id = ENGLISH_TITLE_TO_ID[title];
  return id ? tOptional(`game.${id}.help`) : undefined;
}

export function translatePillLabel(label: string): string {
  return tOptional(`pill.${label}`) ?? label;
}

// Auto-initialize from localStorage / device locales on browser load
if (typeof window !== 'undefined') {
  const initial = loadLanguageSetting();
  currentSetting = initial;
  if (resolveLanguage(initial) !== 'en') {
    void setLanguage(initial);
  } else if (typeof document !== 'undefined') {
    document.documentElement.lang = 'en';
  }
}
