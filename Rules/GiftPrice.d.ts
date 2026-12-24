import Player from '@civ-clone/core-player/Player';
import Rule from '@civ-clone/core-rule/Rule';
/**
 * What the gold of a gift listed at `gold` (`GiftsOffered`) is multiplied by for `player`, who pays that much for what the
 *  listed gift is worth (`GiftWorth`). The answers are multiplied together, and what's paid is rounded to the nearest whole
 *  number. With none, it costs what's listed. A dearer gift has to stay dearer: they're
 *  known by their prices, and offered in the listed order.
 */
export declare class GiftPrice extends Rule<
  [gold: number, player: Player, cityState: Player],
  number
> {}
export default GiftPrice;
