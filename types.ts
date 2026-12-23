import { CityStateTypeClass, cityStateTypes } from './CityStateType';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import { cityStateAffairs } from './CityStateAffairs';
import { cityStates } from '@civ-clone/base-city-state/CityState';
import { forgetBonuses } from './bonuses';

/** `cityState`'s type, or null before it's dealt one. */
export const typeOf = (
  game: Game,
  cityState: Player
): CityStateTypeClass | null =>
  game.extension(cityStateAffairs).byCityState(cityState)?.type() ?? null;

/** Makes `cityState` one of `Type`: as it was picked for it, before the game starts. */
export const chooseType = (
  game: Game,
  cityState: Player,
  Type: CityStateTypeClass
): void => {
  game.extension(cityStateAffairs).forCityState(cityState).setType(Type);

  game.players.entries().forEach((player) => forgetBonuses(game, player));
};

/**
 * Deals a type to each city state without one: one of those fewest have, those picked included, so each is dealt once before
 *  any is dealt twice. A game with none to deal, or no city state, draws no random number.
 */
export const dealTypes = (game: Game): void =>
  game
    .extension(cityStates)
    .entries()
    .map((cityState) => cityState.player())
    .filter((cityState) => typeOf(game, cityState) === null)
    .forEach((cityState): void => {
      const types = game.extension(cityStateTypes).entries(),
        dealt = game
          .extension(cityStateAffairs)
          .entries()
          .map((affairs) => affairs.type()),
        times = (Type: CityStateTypeClass): number =>
          dealt.filter((other) => other === Type).length,
        fewest = Math.min(...types.map(times)),
        left = types.filter((Type) => times(Type) === fewest);

      if (left.length > 0) {
        chooseType(game, cityState, left[Math.floor(game.rng() * left.length)]);
      }
    });
