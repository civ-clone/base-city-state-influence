import Player from '@civ-clone/core-player/Player';
import Rule from '@civ-clone/core-rule/Rule';
/**
 * Whether `player` and `cityState` are at peace, as the rule set has peace. They are unless a rule answers `false`, but
 *  never in a war the player began (`wrong`). Only then do gifts count.
 */
export declare class AtPeace extends Rule<[
    player: Player,
    cityState: Player
], boolean> {
}
export default AtPeace;
