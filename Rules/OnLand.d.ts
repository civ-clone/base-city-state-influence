import Player from '@civ-clone/core-player/Player';
import Rule from '@civ-clone/core-rule/Rule';
/**
 * Whether `player` has a unit on `cityState`'s land, as the rule set has land. They have when any rule answers `true`. A turn
 *  that ends so costs them influence (`landCost`).
 */
export declare class OnLand extends Rule<
  [player: Player, cityState: Player],
  boolean
> {}
export default OnLand;
