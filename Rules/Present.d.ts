import { Occasion, Present as Given } from '../presents';
import Player from '@civ-clone/core-player/Player';
import Rule from '@civ-clone/core-rule/Rule';
/**
 * What `cityState` gives `player` on `occasion` (`givePresents`), or null for nothing. Every rule's is given. With no such
 *  rule, a city state gives nothing but what its friends and its ally get each turn.
 */
export declare class Present extends Rule<
  [occasion: Occasion, player: Player, cityState: Player],
  Given | null
> {}
export default Present;
