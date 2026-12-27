import {
  Gift,
  Standing,
  allyOf,
  giftsFor,
  haveMet,
  influenceChange,
  influenceNumber,
  influenceOf,
  isOnLand,
  landCost,
  mostInfluence,
  seeksInfluence,
  standingCityStates,
  standingWith,
  turnsToPeace,
} from './standing';
import { bonusSize, bonusesOf } from './bonuses';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import { typeNameOf } from '@civ-clone/core-data-object/DataObject';
import { typeOf } from './types';

/** What a city state gives of a yield: in each of how many cities, or in the capital (null). */
export type ReportedBonus = {
  yield: string;
  friend: { amount: number; cities: number | null };
  ally: { amount: number; cities: number | null };
};

/** A city state a player has met, as they are told of it: plain data, for a page to word. */
export type ReportedCityState = {
  /** The city state's player, by id: what a gift says it's for. */
  id: string;
  /** Its civilization, and its type, each by its class's name. */
  civilization: string;
  type: string | null;
  influence: number;
  /** How much that changes as their next turn starts, as things are now. */
  change: number;
  standing: Standing;
  /** The influence each standing needs. */
  friendAt: number;
  allyAt: number;
  /** The most influence they can have, or null for no limit. */
  most: number | null;
  /** The influence each turn that ends with units of theirs on its land costs them, and whether any are there now. */
  landCost: number;
  onLand: boolean;
  /** Its ally: the player, another they've met (by civilization), or one they haven't. */
  ally: { own: boolean; civilization: string | null } | null;
  bonuses: ReportedBonus[];
  gifts: Gift[];
  /** How many turns of quiet it wants before it makes peace, or null when they aren't in a war they began with it. */
  peaceIn: number | null;
};

const civilizationOf = (player: Player): string =>
  typeNameOf(player.civilization().sourceClass());

/** Every city state `player` has met that still stands. Rivals' influence isn't told, nor is an ally they haven't met. */
export const cityStateReport = (
  game: Game,
  player: Player
): ReportedCityState[] =>
  !seeksInfluence(game, player)
    ? []
    : standingCityStates(game)
        .filter((cityState) => haveMet(game, player, cityState))
        .map((cityState) => {
          const Type = typeOf(game, cityState),
            ally = allyOf(game, cityState),
            most = mostInfluence(game, player, cityState);

          return {
            id: cityState.id(),
            civilization: civilizationOf(cityState),
            type: Type === null ? null : Type.name,
            influence: influenceOf(game, player, cityState),
            change: influenceChange(game, player, cityState),
            standing: standingWith(game, player, cityState),
            friendAt: influenceNumber(game, 'friend', player, cityState),
            allyAt: influenceNumber(game, 'ally', player, cityState),
            most: Number.isFinite(most) ? most : null,
            landCost: landCost(game, player, cityState),
            onLand: isOnLand(game, player, cityState),
            ally:
              ally === null
                ? null
                : {
                    own: ally === player,
                    civilization:
                      ally === player || haveMet(game, player, ally)
                        ? civilizationOf(ally)
                        : null,
                  },
            bonuses:
              Type === null
                ? []
                : bonusesOf(game, Type).map((bonus): ReportedBonus => {
                    const at = (standing: 'friend' | 'ally') => ({
                      amount: bonusSize(game, player, bonus, standing),
                      cities:
                        bonus.cities.kind === 'capital'
                          ? null
                          : bonus.cities[standing],
                    });

                    return {
                      yield: bonus.YieldType.name,
                      friend: at('friend'),
                      ally: at('ally'),
                    };
                  }),
            gifts: giftsFor(game, player, cityState),
            peaceIn: turnsToPeace(game, player, cityState),
          };
        });

/** The city state with player id `id`, among those `player` has met. */
export const cityStateById = (
  game: Game,
  player: Player,
  id: unknown
): Player | null =>
  standingCityStates(game).find(
    (cityState) => cityState.id() === id && haveMet(game, player, cityState)
  ) ?? null;

export default cityStateReport;
