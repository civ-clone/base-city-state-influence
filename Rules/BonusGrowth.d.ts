import Player from '@civ-clone/core-player/Player';
import Rule from '@civ-clone/core-rule/Rule';
/**
 * How many times over what a city state gives `player` is added to it again: 0 for what it starts at, 4 for five times
 *  that. The answers are added up.
 */
export declare class BonusGrowth extends Rule<[player: Player], number> {
}
export default BonusGrowth;
