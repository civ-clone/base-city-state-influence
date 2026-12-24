import Game from '@civ-clone/core-game/Game';
/** The ids of the rules `registerCityStateInfluence` adds. */
export declare const influenceRuleIds: {
  readonly actions: 'base-city-state-influence:player/action/city-states';
  readonly fell: 'base-city-state-influence:city/lost/city-state-fell';
  readonly met: 'base-city-state-influence:interaction/created/met-city-state';
  readonly spawn: 'base-city-state-influence:player/spawn/deal-type';
  readonly turn: 'base-city-state-influence:player/turn-start/influence';
};
/**
 * What `game` needs for its city states to have friends and allies, once however many times it is asked:
 *
 * - each city state is dealt a type as it starts, or as the game is loaded where it was saved before there were types;
 * - as a player's turn starts, they pay for having ended the last on a city state's land (`OnLand`), their influence
 *   drifts back towards 0, and which of their cities get what they're given is
 *   settled. That is after everything else that happens as a turn starts, so what those cities make then is by what was
 *   settled the turn before;
 * - a city state that loses its city, and a player who is out of the game, end the influence between them and others;
 * - a player whose units are on a city state's land as their turn starts is told what that costs, before it costs
 *   them anything (`reviewLand`), if a rule set hasn't had them told as they got there (`tellOfLand`);
 * - a player who meets a city state is given what the rules say (`Rules/Present`), and is told of, with that, by the
 *   engine's event `city-state:met`;
 * - a player can send gifts, and ask for peace, while there is a city state to take them.
 *
 * The numbers are left to rules (`InfluenceNumber`, `GiftWorth`, `GiftsOffered`, `BonusGrowth`), as is what peace is
 *  (`AtPeace`, `PeaceMade`): with none, no one gains any influence. With no city state in the game, none of it changes
 *  anything.
 */
export declare const registerCityStateInfluence: (game: Game) => void;
export default registerCityStateInfluence;
