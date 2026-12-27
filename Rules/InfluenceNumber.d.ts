import Player from '@civ-clone/core-player/Player';
import Rule from '@civ-clone/core-rule/Rule';
/**
 * - `friend`, `ally`: the influence a player needs to be a city state's friend, or its ally;
 * - `most`: the most influence a player can have, with no limit where no rule answers;
 * - `drift`: how far influence above 0 fades each turn;
 * - `recovery`: how far influence below 0 comes back towards it each turn, as `drift` where no rule answers;
 * - `gift-window`: how many turns after a gift another counts as following it;
 * - `wronged`: what influence falls to with a city state the player goes to war with;
 * - `wronged-others`: how much they lose with every other city state they've met;
 * - `peace-after`: how many turns must pass without a battle before a city state makes peace again;
 * - `on-land`: how much each turn a player's units end on its land costs them, unless they're its friend;
 * - `on-land-least`: the influence that takes them no lower than.
 */
export type InfluenceNumberName =
  | 'friend'
  | 'ally'
  | 'most'
  | 'drift'
  | 'recovery'
  | 'gift-window'
  | 'wronged'
  | 'wronged-others'
  | 'peace-after'
  | 'on-land'
  | 'on-land-least';
/**
 * One of the numbers influence works by, for a player and a city state. The answers are added up, so a package can move
 *  one without taking its rule's place: a shared religion that slows the drift, say.
 */
export declare class InfluenceNumber extends Rule<
  [name: InfluenceNumberName, player: Player, cityState: Player],
  number
> {}
export default InfluenceNumber;
