import { InfluenceNumberName } from './Rules/InfluenceNumber';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import PlayerTreasury from '@civ-clone/core-treasury/PlayerTreasury';
/** How a player stands with a city state. Its ally is its friend too. */
export type Standing = 'none' | 'friend' | 'ally';
/** One of the numbers influence works by, for `player` and `cityState` (`InfluenceNumber`). */
export declare const influenceNumber: (
  game: Game,
  name: InfluenceNumberName,
  player: Player,
  cityState: Player
) => number;
/** The most influence `player` can have with `cityState`: as much as they can win, unless a rule sets a limit (`most`). */
export declare const mostInfluence: (
  game: Game,
  player: Player,
  cityState: Player
) => number;
/** Whether `cityState` still stands: in the game, with its city. */
export declare const stands: (game: Game, cityState: Player) => boolean;
/** The city states of `game` that still stand. */
export declare const standingCityStates: (game: Game) => Player[];
/** Whether `player` can have influence at all: not the Barbarians, nor a city state itself. */
export declare const seeksInfluence: (game: Game, player: Player) => boolean;
/** Whether the two have made contact. */
export declare const haveMet: (
  game: Game,
  player: Player,
  other: Player
) => boolean;
/** The influence `player` has with `cityState`. */
export declare const influenceOf: (
  game: Game,
  player: Player,
  cityState: Player
) => number;
/** `cityState`'s ally, or null. */
export declare const allyOf: (game: Game, cityState: Player) => Player | null;
export declare const standingWith: (
  game: Game,
  player: Player,
  cityState: Player
) => Standing;
/** Whether `player` is in a war with `cityState` that they began. */
export declare const atWarWith: (
  game: Game,
  player: Player,
  cityState: Player
) => boolean;
export declare const atPeaceWith: (
  game: Game,
  player: Player,
  cityState: Player
) => boolean;
/**
 * Changes influence with `cityState` by `change`, then settles who its ally is. Everyone whose standing with it changed is
 *  told of by the engine's event `city-state:standing-changed`: the player, the city state, their standing now and
 *  before, and who is its ally now.
 */
export declare const changeAffairs: (
  game: Game,
  cityState: Player,
  change: () => void
) => void;
/** Gives `player` `amount` more influence with `cityState`, or less, up to the most they can have (`mostInfluence`). */
export declare const addInfluence: (
  game: Game,
  player: Player,
  cityState: Player,
  amount: number
) => void;
/** Whether `player` has a unit on `cityState`'s land (`OnLand`). */
export declare const isOnLand: (
  game: Game,
  player: Player,
  cityState: Player
) => boolean;
/**
 * The influence a turn that ends with `player`'s units on `cityState`'s land costs them: nothing for its friends and its
 *  ally, who come and go freely, nor in a war, which has cost them already, nor before they've met.
 */
export declare const landCost: (
  game: Game,
  player: Player,
  cityState: Player
) => number;
/** How many turns pass before a player whose units come and go is told again what a city state's land costs. */
export declare const TOLD_FOR = 10;
/** Whether `player` has been told of the units they have on `cityState`'s land now, as `tellOfLand` does. */
export declare const knowsOfLand: (
  player: Player,
  cityState: Player
) => boolean;
/**
 * `player` has units on `cityState`'s land: where that costs them anything, they pay from the end of this turn, and
 *  unless they've been told lately, the engine's event `city-state:on-land` tells them (the player, the city state, what each
 *  turn costs).
 */
export declare const tellOfLand: (
  game: Game,
  player: Player,
  cityState: Player
) => void;
/**
 * As `player`'s turn starts, tells them of each city state whose land they have come to pay for without a move: they've
 *  met, or made peace, or are friends no longer, or its land has grown around their units.
 */
export declare const reviewLand: (game: Game, player: Player) => void;
/**
 * How much `player`'s influence with `cityState` changes as their next turn starts, as things are: what ending this one on
 *  its land costs them (`chargeForLand`), then a turn's drift (`driftInfluence`).
 */
export declare const influenceChange: (
  game: Game,
  player: Player,
  cityState: Player
) => number;
/**
 * `player` loses influence with each city state they've ended a turn on the land of (`landCost`), however many units they
 *  have there, once they've been told. It takes them no lower than `on-land-least`: a trespasser, not an enemy.
 */
export declare const chargeForLand: (game: Game, player: Player) => void;
/** Moves the influence `player` has with every city state a turn back towards 0. */
export declare const driftInfluence: (game: Game, player: Player) => void;
/** Whether `player` can send `cityState` gifts that count: they've met, and are at peace. */
export declare const mayGive: (
  game: Game,
  player: Player,
  cityState: Player
) => boolean;
/** How many gifts `cityState` has had of `player`'s that another now would soon follow, each worth less than the last. */
export declare const giftsLately: (
  game: Game,
  player: Player,
  cityState: Player
) => number;
/** A gift of gold a player can send, and the influence it would bring them now. */
export type Gift = {
  gold: number;
  worth: number;
};
/**
 * The gifts `player` can send `cityState`, whether or not they have the gold: those that would bring them any influence, up
 *  to the most they can have, and more than a cheaper one does. Each `gold` is what `player` pays (`GiftPrice`).
 */
export declare const giftsFor: (
  game: Game,
  player: Player,
  cityState: Player
) => Gift[];
/** `player`'s treasury of gold, if they have one. */
export declare const goldTreasury: (
  game: Game,
  player: Player
) => PlayerTreasury | null;
/**
 * `player` sends `cityState` a gift of `gold` for the influence it's worth: `worth`, if that's given (what the player was
 *  shown). Whether it was sent. The gold is spent: in the city state's treasury, a trade could have it back.
 */
export declare const giveGift: (
  game: Game,
  player: Player,
  cityState: Player,
  gold: number,
  worth?: number | null
) => boolean;
/** Whether `cityState` has lost its city, or is out of the game: not one that has yet to found it. */
export declare const hasFallen: (game: Game, cityState: Player) => boolean;
/** `player` has fought `cityState`: in a war they began, that puts off its peace (`peace-after`). Nothing else changes. */
export declare const fought: (
  game: Game,
  player: Player,
  cityState: Player
) => void;
/**
 * `player` has gone to war with `cityState`: attacked it, or broken its peace, however the rule set has them do it. Their
 *  influence with it falls, and with every other city state they've met. In a war already begun, they've only fought on
 *  (`fought`). One that fell to the attack that broke its peace has no more to do with them, but the others still know.
 */
export declare const wrong: (
  game: Game,
  player: Player,
  cityState: Player
) => void;
/** How many more turns of quiet `cityState` wants before it makes peace with `player`, or null when they aren't at war. */
export declare const turnsToPeace: (
  game: Game,
  player: Player,
  cityState: Player
) => number | null;
/** The war `player` began with `cityState` is over, however that came about. */
export declare const endWar: (
  game: Game,
  player: Player,
  cityState: Player
) => void;
/** `player` asks `cityState` to end the war they began. Whether it did (`turnsToPeace`). */
export declare const makePeace: (
  game: Game,
  player: Player,
  cityState: Player
) => boolean;
/**
 * `cityState` has lost its city: all influence with it ends. Taken by `player` without a war (from a ship, or by a
 *  Diplomat's bribe, under rules that let it be), every other city state thinks as little of it.
 */
export declare const cityStateFell: (
  game: Game,
  cityState: Player,
  player: Player | null
) => void;
/** Ends the influence of players who are out of the game, and with city states that are. */
export declare const dropDefeated: (game: Game) => void;
