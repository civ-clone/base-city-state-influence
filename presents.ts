import { goldTreasury, hasFallen, seeksInfluence } from './standing';
import Contact from '@civ-clone/base-diplomacy-interaction-contact/Contact';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import PresentRule from './Rules/Present';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import { isCityState } from '@civ-clone/base-city-state/cityStateOf';

/**
 * Why a city state gives something, an open list. `met`, as they meet, is the only one this package has: it comes again
 *  should a rule set have two forget each other and meet anew. A package with one of its own calls `givePresents` with it,
 *  and its rules answer for it (`Rules/Present`).
 */
export type Occasion = 'met' | (string & {});

/** Something a city state gives a player: gold (`goldPresent`), or whatever else a rule can hand over. */
export interface Present {
  /** What it is, for a notice to name: `Gold`, say. */
  readonly kind: string;
  readonly amount: number;
  /** Hands it over. */
  give(): void;
}

/** A present of `amount` gold, or null when `player` has no treasury to put it in. It isn't taken from the city state's. */
export const goldPresent = (
  game: Game,
  player: Player,
  amount: number
): Present | null => {
  const treasury = goldTreasury(game, player);

  return treasury === null || !(amount > 0)
    ? null
    : { kind: 'Gold', amount, give: () => treasury.add(amount) };
};

/**
 * How many others had met `cityState` before `player`: 0 when they're the first. Those since out of the game count, and other
 *  city states and the Barbarians don't.
 */
export const metEarlier = (
  game: Game,
  player: Player,
  cityState: Player
): number =>
  new Set(
    game.interactions
      .getByPlayer(cityState)
      .filter((interaction) => interaction instanceof Contact)
      .flatMap((interaction) => interaction.players())
      .filter(
        (other) =>
          other !== player &&
          other !== cityState &&
          !isBarbarian(other) &&
          !isCityState(game, other)
      )
  ).size;

/** Hands over what `givePresents` does, and answers with it, for a caller with something to tell of first. */
export const handOverPresents = (
  game: Game,
  occasion: Occasion,
  player: Player,
  cityState: Player
): Present[] => {
  if (!seeksInfluence(game, player) || hasFallen(game, cityState)) {
    return [];
  }

  const presents = game.rules
    .process(PresentRule, occasion, player, cityState)
    .filter((present: Present | null): present is Present => present !== null);

  presents.forEach((present: Present): void => present.give());

  return presents;
};

/** Tells of `presents`, each with the engine's event `city-state:present`: the player, the city state, the occasion and it. */
export const tellOfPresents = (
  game: Game,
  occasion: Occasion,
  player: Player,
  cityState: Player,
  presents: Present[]
): void =>
  presents.forEach((present: Present): void => {
    game.engine.emit(
      'city-state:present',
      player,
      cityState,
      occasion,
      present
    );
  });

/**
 * `cityState` gives `player` what the rules say it does on `occasion` (`Rules/Present`), tells of it (`tellOfPresents`), and
 *  answers with it. One that has fallen gives nothing.
 */
export const givePresents = (
  game: Game,
  occasion: Occasion,
  player: Player,
  cityState: Player
): Present[] => {
  const presents = handOverPresents(game, occasion, player, cityState);

  tellOfPresents(game, occasion, player, cityState, presents);

  return presents;
};
