import { CityStateTypeClass } from './CityStateType';
import { Standing } from './standing';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import Yield from '@civ-clone/core-yield/Yield';
import YieldModifier from '@civ-clone/core-city/Rules/YieldModifier';
/**
 * Which of a player's cities get what a city state gives: the capital (the largest, with none), or the largest few, more of
 *  them for its ally.
 */
export type BonusCities =
  | {
      kind: 'capital';
    }
  | {
      kind: 'largest';
      friend: number;
      ally: number;
    };
/** What a type gives, in each of `cities`, to a friend and to the ally. */
export type YieldBonus = {
  YieldType: typeof Yield;
  friend: number;
  ally: number;
  cities: BonusCities;
};
/** What city states give `player` is worked out again when it's next asked for: their standing with one changed. */
export declare const forgetBonuses: (game: Game, player: Player) => void;
/**
 * As `forgetBonuses`, and so is which of their cities get it. Those are kept for a turn, so that a bonus doesn't move, and
 *  set off disorder, part-way through one, unless one of the cities is lost, or the game is loaded.
 */
export declare const settleBonuses: (game: Game, player: Player) => void;
/** What a type gives in this game (`yieldBonus`), as registered: nothing for one whose effect isn't a yield. */
export declare const bonusesOf: (
  game: Game,
  Type: CityStateTypeClass
) => YieldBonus[];
/** How much of `bonus` `player` gets in each city, at `standing`, with what they know now. */
export declare const bonusSize: (
  game: Game,
  player: Player,
  bonus: YieldBonus,
  standing: Exclude<Standing, 'none'>
) => number;
/**
 * The rules by which city states of `Type` give a yield. It's added as it is, once the city's improvements and Wonders have
 *  added their shares (Civilization's last are at 4000), and before its citizens' moods are worked out. Two city
 *  states of one type each give theirs. `id` tells it from others a type gives.
 */
export declare const yieldBonus: (
  game: Game,
  Type: CityStateTypeClass,
  YieldType: typeof Yield,
  given: Omit<YieldBonus, 'YieldType'>,
  id?: string
) => YieldModifier[];
export default yieldBonus;
