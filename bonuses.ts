import { CityStateTypeClass } from './CityStateType';
import { Standing, standingCityStates, standingWith } from './standing';
import BonusGrowth from './Rules/BonusGrowth';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import Palace from '@civ-clone/base-city-improvement-palace/Palace';
import Player from '@civ-clone/core-player/Player';
import Priority from '@civ-clone/core-rule/Priority';
import Yield from '@civ-clone/core-yield/Yield';
import YieldModifier from '@civ-clone/core-city/Rules/YieldModifier';
import { cityStateAffairs } from './CityStateAffairs';
import { cityStates } from '@civ-clone/base-city-state/CityState';

/**
 * Which of a player's cities get what a city state gives: the capital (the largest, with none), or the largest few, more of
 *  them for its ally.
 */
export type BonusCities =
  | { kind: 'capital' }
  | { kind: 'largest'; friend: number; ally: number };

/** What a type gives, in each of `cities`, to a friend and to the ally. */
export type YieldBonus = {
  YieldType: typeof Yield;
  friend: number;
  ally: number;
  cities: BonusCities;
};

type Settled = { capital: City | null; largest: City[] };

type Given = {
  growth: number;
  given: { Type: CityStateTypeClass; standing: Standing }[];
};

type GameBonuses = {
  given: Map<Player, Given>;
  offered: Map<CityStateTypeClass, YieldBonus[]>;
  settled: Map<Player, Settled>;
};

// Kept for each game, and worked out when first asked for: yields are asked for very often.
const kept = new WeakMap<Game, GameBonuses>();

const bonusesIn = (game: Game): GameBonuses => {
  let bonuses = kept.get(game);

  if (bonuses === undefined) {
    bonuses = { given: new Map(), offered: new Map(), settled: new Map() };
    kept.set(game, bonuses);
  }

  return bonuses;
};

/** What city states give `player` is worked out again when it's next asked for: their standing with one changed. */
export const forgetBonuses = (game: Game, player: Player): void => {
  bonusesIn(game).given.delete(player);
};

/**
 * As `forgetBonuses`, and so is which of their cities get it. Those are kept for a turn, so that a bonus doesn't move, and
 *  set off disorder, part-way through one, unless one of the cities is lost, or the game is loaded.
 */
export const settleBonuses = (game: Game, player: Player): void => {
  forgetBonuses(game, player);
  bonusesIn(game).settled.delete(player);
};

const settledFor = (game: Game, player: Player): Settled => {
  const { settled } = bonusesIn(game),
    known = settled.get(player);

  if (
    known !== undefined &&
    known.largest.every((city) => !city.destroyed() && city.player() === player)
  ) {
    return known;
  }

  const size = (city: City): number =>
      game.cityGrowth.getBy('city', city)[0]?.size() ?? 0,
    largest = game.cities
      .getByPlayer(player)
      .filter((city) => !city.destroyed())
      .map((city) => ({ city, size: size(city) }))
      .sort((a, b) => b.size - a.size)
      .map(({ city }) => city),
    now = {
      capital:
        largest.find((city) =>
          game.cityImprovements
            .getByCity(city)
            .some((improvement) => improvement instanceof Palace)
        ) ??
        largest[0] ??
        null,
      largest,
    };

  settled.set(player, now);

  return now;
};

const givenTo = (game: Game, player: Player): Given => {
  const { given } = bonusesIn(game),
    known = given.get(player);

  if (known !== undefined) {
    return known;
  }

  const affairs = game.extension(cityStateAffairs),
    now = {
      growth: game.rules
        .process(BonusGrowth, player)
        .reduce((total: number, value: number) => total + value, 0),
      given: standingCityStates(game).flatMap((cityState) => {
        const Type = affairs.byCityState(cityState)?.type() ?? null,
          standing = standingWith(game, player, cityState);

        return Type === null || standing === 'none' ? [] : [{ Type, standing }];
      }),
    };

  given.set(player, now);

  return now;
};

/** What a type gives in this game (`yieldBonus`), as registered: nothing for one whose effect isn't a yield. */
export const bonusesOf = (
  game: Game,
  Type: CityStateTypeClass
): YieldBonus[] => [...(bonusesIn(game).offered.get(Type) ?? [])];

/** How much of `bonus` `player` gets in each city, at `standing`, with what they know now. */
export const bonusSize = (
  game: Game,
  player: Player,
  bonus: YieldBonus,
  standing: Exclude<Standing, 'none'>
): number => Math.floor(bonus[standing] * (1 + givenTo(game, player).growth));

const getsIt = (
  { cities }: YieldBonus,
  standing: Exclude<Standing, 'none'>,
  city: City,
  { capital, largest }: Settled
): boolean => {
  if (cities.kind === 'capital') {
    return city === capital;
  }

  const place = largest.indexOf(city);

  return place > -1 && place < cities[standing];
};

/**
 * The rules by which city states of `Type` give a yield. It's added as it is, once the city's improvements and Wonders have
 *  added their shares (Civilization's last are at 4000), and before its citizens' moods are worked out. Two city
 *  states of one type each give theirs. `id` tells it from others a type gives.
 */
export const yieldBonus = (
  game: Game,
  Type: CityStateTypeClass,
  YieldType: typeof Yield,
  given: Omit<YieldBonus, 'YieldType'>,
  id: string = `${Type.name}/${YieldType.name}`
): YieldModifier[] => {
  const bonus: YieldBonus = { YieldType, ...given },
    { offered } = bonusesIn(game),
    amount = (city: City): number =>
      givenTo(game, city.player())
        .given.filter(
          (from) =>
            from.Type === Type &&
            getsIt(
              bonus,
              from.standing as 'friend' | 'ally',
              city,
              settledFor(game, city.player())
            )
        )
        .reduce(
          (total, { standing }) =>
            total +
            bonusSize(
              game,
              city.player(),
              bonus,
              standing as 'friend' | 'ally'
            ),
          0
        );

  offered.set(Type, [...(offered.get(Type) ?? []), bonus]);

  return [
    new YieldModifier(
      `base-city-state-influence:city/yield-modifier/${id}`,
      new Priority(4500),
      new Criterion(
        (city: City): boolean =>
          game.extension(cityStates).length > 0 &&
          givenTo(game, city.player()).given.some(
            (from) => from.Type === Type
          ) &&
          amount(city) > 0
      ),
      new Effect((city: City): Yield => new YieldType(amount(city), Type.name))
    ),
  ];
};

export default yieldBonus;
