import Player from '@civ-clone/core-player/Player';
import Rule from '@civ-clone/core-rule/Rule';
/** `cityState` has agreed to end the war `player` began (`makePeace`): the rule set makes the peace its own way. */
export declare class PeaceMade extends Rule<[
    player: Player,
    cityState: Player
], void> {
}
export default PeaceMade;
