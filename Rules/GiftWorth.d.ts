import Player from '@civ-clone/core-player/Player';
import Rule from '@civ-clone/core-rule/Rule';
/**
 * The influence a gift of `gold` brings `player` with `cityState`, which has had `lately` gifts of theirs, each soon after
 *  the last (`gift-window`). The answers are added up, and rounded down.
 */
export declare class GiftWorth extends Rule<[
    gold: number,
    lately: number,
    player: Player,
    cityState: Player
], number> {
}
export default GiftWorth;
