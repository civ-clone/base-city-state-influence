import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';

/**
 * A player can send a city state a gift, offered as one action for all of them: which, and how much, whoever takes it
 *  says. Not mandatory, so a computer player isn't held up by it; its strategies send its gifts.
 */
export class GiveGift extends PlayerAction<null> {
  constructor(player: Player) {
    super(player, null);
  }
}

/** A player can ask a city state they went to war with for peace. Which, whoever takes it says. */
export class MakePeace extends PlayerAction<null> {
  constructor(player: Player) {
    super(player, null);
  }
}
