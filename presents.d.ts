import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
/**
 * Why a city state gives something, an open list. `met`, as they meet, is the only one this package has: it comes again
 *  should a rule set have two forget each other and meet anew. A package with one of its own calls `givePresents` with it,
 *  and its rules answer for it (`Rules/Present`).
 */
export type Occasion = 'met' | (string & {});
/** Something a city state gives a player: gold (`goldPresent`), or whatever else a rule can hand over. */
export interface Present {
  /** What it is, for a notice to name: `Gold`, say. */
  readonly kind: string;
  readonly amount: number;
  /** Hands it over. */
  give(): void;
}
/** A present of `amount` gold, or null when `player` has no treasury to put it in. It isn't taken from the city state's. */
export declare const goldPresent: (
  game: Game,
  player: Player,
  amount: number
) => Present | null;
/**
 * How many others had met `cityState` before `player`: 0 when they're the first. Those since out of the game count, and other
 *  city states and the Barbarians don't.
 */
export declare const metEarlier: (
  game: Game,
  player: Player,
  cityState: Player
) => number;
/** Hands over what `givePresents` does, and answers with it, for a caller with something to tell of first. */
export declare const handOverPresents: (
  game: Game,
  occasion: Occasion,
  player: Player,
  cityState: Player
) => Present[];
/** Tells of `presents`, each with the engine's event `city-state:present`: the player, the city state, the occasion and it. */
export declare const tellOfPresents: (
  game: Game,
  occasion: Occasion,
  player: Player,
  cityState: Player,
  presents: Present[]
) => void;
/**
 * `cityState` gives `player` what the rules say it does on `occasion` (`Rules/Present`), tells of it (`tellOfPresents`), and
 *  answers with it. One that has fallen gives nothing.
 */
export declare const givePresents: (
  game: Game,
  occasion: Occasion,
  player: Player,
  cityState: Player
) => Present[];
