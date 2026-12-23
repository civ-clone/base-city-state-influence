import Player from '@civ-clone/core-player/Player';
import Rule from '@civ-clone/core-rule/Rule';

/** The gifts of gold `player` can send `cityState`: every answer's are offered. */
export class GiftsOffered extends Rule<
  [player: Player, cityState: Player],
  number[]
> {}

export default GiftsOffered;
