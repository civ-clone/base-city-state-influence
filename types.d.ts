import { CityStateTypeClass } from './CityStateType';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
/** `cityState`'s type, or null before it's dealt one. */
export declare const typeOf: (
  game: Game,
  cityState: Player
) => CityStateTypeClass | null;
/** Makes `cityState` one of `Type`: as it was picked for it, before the game starts. */
export declare const chooseType: (
  game: Game,
  cityState: Player,
  Type: CityStateTypeClass
) => void;
/**
 * Deals a type to each city state without one: one of those fewest have, those picked included, so each is dealt once before
 *  any is dealt twice. A game with none to deal, or no city state, draws no random number.
 */
export declare const dealTypes: (game: Game) => void;
