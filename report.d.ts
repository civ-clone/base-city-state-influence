import { Gift, Standing } from './standing';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
/** What a city state gives of a yield: in each of how many cities, or in the capital (null). */
export type ReportedBonus = {
  yield: string;
  friend: {
    amount: number;
    cities: number | null;
  };
  ally: {
    amount: number;
    cities: number | null;
  };
};
/** A city state a player has met, as they are told of it: plain data, for a page to word. */
export type ReportedCityState = {
  /** The city state's player, by id: what a gift says it's for. */
  id: string;
  /** Its civilization, and its type, each by its class's name. */
  civilization: string;
  type: string | null;
  influence: number;
  /** How much that changes as their next turn starts, as things are now. */
  change: number;
  standing: Standing;
  /** The influence each standing needs. */
  friendAt: number;
  allyAt: number;
  /** The most influence they can have, or null for no limit. */
  most: number | null;
  /** The influence each turn that ends with units of theirs on its land costs them, and whether any are there now. */
  landCost: number;
  onLand: boolean;
  /** Its ally: the player, another they've met (by civilization), or one they haven't. */
  ally: {
    own: boolean;
    civilization: string | null;
  } | null;
  bonuses: ReportedBonus[];
  gifts: Gift[];
  /** How many turns of quiet it wants before it makes peace, or null when they aren't in a war they began with it. */
  peaceIn: number | null;
};
/** Every city state `player` has met that still stands. Rivals' influence isn't told, nor is an ally they haven't met. */
export declare const cityStateReport: (
  game: Game,
  player: Player
) => ReportedCityState[];
/** The city state with player id `id`, among those `player` has met. */
export declare const cityStateById: (
  game: Game,
  player: Player,
  id: unknown
) => Player | null;
export default cityStateReport;
