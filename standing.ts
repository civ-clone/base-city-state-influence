import CityStateAffairs, { cityStateAffairs } from './CityStateAffairs';
import Influence, { influences } from './Influence';
import InfluenceNumber, { InfluenceNumberName } from './Rules/InfluenceNumber';
import AtPeace from './Rules/AtPeace';
import Contact from '@civ-clone/base-diplomacy-interaction-contact/Contact';
import Game from '@civ-clone/core-game/Game';
import GiftPrice from './Rules/GiftPrice';
import GiftWorth from './Rules/GiftWorth';
import GiftsOffered from './Rules/GiftsOffered';
import OnLand from './Rules/OnLand';
import Gold from '@civ-clone/base-city-yield-gold/Gold';
import PeaceMade from './Rules/PeaceMade';
import Player from '@civ-clone/core-player/Player';
import PlayerTreasury from '@civ-clone/core-treasury/PlayerTreasury';
import { cityStates } from '@civ-clone/base-city-state/CityState';
import { forgetBonuses } from './bonuses';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import { isCityState } from '@civ-clone/base-city-state/cityStateOf';

/** How a player stands with a city state. Its ally is its friend too. */
export type Standing = 'none' | 'friend' | 'ally';

/** One of the numbers influence works by, for `player` and `cityState` (`InfluenceNumber`). */
export const influenceNumber = (
  game: Game,
  name: InfluenceNumberName,
  player: Player,
  cityState: Player
): number =>
  game.rules
    .process(InfluenceNumber, name, player, cityState)
    .reduce((total: number, value: number) => total + value, 0);

/** Whether `cityState` still stands: in the game, with its city. */
export const stands = (game: Game, cityState: Player): boolean =>
  game.players.includes(cityState) &&
  game.cities.getByPlayer(cityState).some((city) => !city.destroyed());

/** The city states of `game` that still stand. */
export const standingCityStates = (game: Game): Player[] =>
  game
    .extension(cityStates)
    .entries()
    .map((cityState) => cityState.player())
    .filter((cityState) => stands(game, cityState));

/** Whether `player` can have influence at all: not the Barbarians, nor a city state itself. */
export const seeksInfluence = (game: Game, player: Player): boolean =>
  !isBarbarian(player) &&
  !isCityState(game, player) &&
  game.players.includes(player);

/** Whether the two have made contact. */
export const haveMet = (game: Game, player: Player, other: Player): boolean =>
  game.interactions
    .getByPlayers(player, other)
    .some((interaction) => interaction instanceof Contact);

/** The influence `player` has with `cityState`. */
export const influenceOf = (
  game: Game,
  player: Player,
  cityState: Player
): number =>
  game.extension(influences).between(player, cityState)?.value() ?? 0;

/** `cityState`'s ally, or null. */
export const allyOf = (game: Game, cityState: Player): Player | null =>
  game.extension(cityStateAffairs).byCityState(cityState)?.ally() ?? null;

export const standingWith = (
  game: Game,
  player: Player,
  cityState: Player
): Standing =>
  allyOf(game, cityState) === player
    ? 'ally'
    : influenceOf(game, player, cityState) > 0 &&
      influenceOf(game, player, cityState) >=
        influenceNumber(game, 'friend', player, cityState)
    ? 'friend'
    : 'none';

/** Whether `player` is in a war with `cityState` that they began. */
export const atWarWith = (
  game: Game,
  player: Player,
  cityState: Player
): boolean =>
  (game.extension(influences).between(player, cityState)?.warTurn() ?? null) !==
  null;

export const atPeaceWith = (
  game: Game,
  player: Player,
  cityState: Player
): boolean =>
  !atWarWith(game, player, cityState) &&
  game.rules
    .process(AtPeace, player, cityState)
    .every((answer: boolean) => answer);

// Whoever has most is the ally, with enough; the present one while they're level with the most. Between others who are
//  level, the first of the game's players.
const chooseAlly = (game: Game, affairs: CityStateAffairs): Player | null => {
  const cityState = affairs.cityState(),
    order = game.players.entries(),
    able = stands(game, cityState)
      ? game
          .extension(influences)
          .byCityState(cityState)
          .filter(
            (influence) =>
              influence.warTurn() === null &&
              influence.value() > 0 &&
              seeksInfluence(game, influence.player()) &&
              influence.value() >=
                influenceNumber(game, 'ally', influence.player(), cityState)
          )
      : [],
    most = Math.max(...able.map((influence) => influence.value())),
    first = able
      .filter((influence) => influence.value() === most)
      .map((influence) => influence.player())
      .sort((a, b) => order.indexOf(a) - order.indexOf(b));

  return first.find((player) => player === affairs.ally()) ?? first[0] ?? null;
};

/**
 * Changes influence with `cityState` by `change`, then settles who its ally is. Everyone whose standing with it changed is
 *  told of by the engine's event `city-state:standing-changed`: the player, the city state, their standing now and
 *  before, and who is its ally now.
 */
export const changeAffairs = (
  game: Game,
  cityState: Player,
  change: () => void
): void => {
  const affairs = game.extension(cityStateAffairs).forCityState(cityState),
    standings = (): Map<Player, Standing> =>
      new Map(
        game
          .extension(influences)
          .byCityState(cityState)
          .map((influence) => influence.player())
          .map((player) => [player, standingWith(game, player, cityState)])
      ),
    before = standings();

  change();
  affairs.setAlly(chooseAlly(game, affairs));

  const after = standings();

  new Set([...before.keys(), ...after.keys()]).forEach((player): void => {
    const was = before.get(player) ?? 'none',
      now = after.get(player) ?? 'none';

    if (was === now) {
      return;
    }

    forgetBonuses(game, player);
    game.engine.emit(
      'city-state:standing-changed',
      player,
      cityState,
      now,
      was,
      affairs.ally()
    );
  });
};

/** Gives `player` `amount` more influence with `cityState`, or less, up to the most they can have. */
export const addInfluence = (
  game: Game,
  player: Player,
  cityState: Player,
  amount: number
): void =>
  changeAffairs(game, cityState, (): void => {
    const influence = game.extension(influences).forPair(player, cityState);

    influence.setValue(
      Math.min(
        influence.value() + amount,
        Math.max(
          influence.value(),
          influenceNumber(game, 'most', player, cityState)
        )
      )
    );
  });

/** Whether `player` has a unit on `cityState`'s land (`OnLand`). */
export const isOnLand = (
  game: Game,
  player: Player,
  cityState: Player
): boolean =>
  game.rules
    .process(OnLand, player, cityState)
    .some((answer: boolean) => answer);

/**
 * The influence a turn that ends with `player`'s units on `cityState`'s land costs them: nothing for its friends and its
 *  ally, who come and go freely, nor in a war, which has cost them already, nor before they've met.
 */
export const landCost = (
  game: Game,
  player: Player,
  cityState: Player
): number =>
  !seeksInfluence(game, player) ||
  !haveMet(game, player, cityState) ||
  atWarWith(game, player, cityState) ||
  standingWith(game, player, cityState) !== 'none'
    ? 0
    : Math.max(0, influenceNumber(game, 'on-land', player, cityState));

/** How many turns pass before a player whose units come and go is told again what a city state's land costs. */
export const TOLD_FOR = 10;

// When each player was last told, by city state. Not saved: they're told again in a game that's loaded.
const toldOfLand: WeakMap<Player, WeakMap<Player, number>> = new WeakMap();

// The city states whose land each player's units are on, and are to pay for, having been told so.
const staying: WeakMap<Player, WeakSet<Player>> = new WeakMap();

/** Whether `player` has been told of the units they have on `cityState`'s land now, as `tellOfLand` does. */
export const knowsOfLand = (player: Player, cityState: Player): boolean =>
  staying.get(player)?.has(cityState) ?? false;

/**
 * `player` has units on `cityState`'s land: where that costs them anything, they pay from the end of this turn, and
 *  unless they've been told lately, the engine's event `city-state:on-land` tells them (the player, the city state, what each
 *  turn costs).
 */
export const tellOfLand = (
  game: Game,
  player: Player,
  cityState: Player
): void => {
  const last = toldOfLand.get(player)?.get(cityState),
    turn = game.turn.value(),
    cost = landCost(game, player, cityState);

  if (cost === 0) {
    return;
  }

  if (!staying.has(player)) {
    staying.set(player, new WeakSet());
  }

  staying.get(player)!.add(cityState);

  if (last !== undefined && turn - last < TOLD_FOR) {
    return;
  }

  if (!toldOfLand.has(player)) {
    toldOfLand.set(player, new WeakMap());
  }

  toldOfLand.get(player)!.set(cityState, turn);
  game.engine.emit('city-state:on-land', player, cityState, cost);
};

/**
 * As `player`'s turn starts, tells them of each city state whose land they have come to pay for without a move: they've
 *  met, or made peace, or are friends no longer, or its land has grown around their units.
 */
export const reviewLand = (game: Game, player: Player): void =>
  standingCityStates(game).forEach((cityState): void => {
    const free = landCost(game, player, cityState) === 0;

    if (free) {
      toldOfLand.get(player)?.delete(cityState);
    }

    if (free || !isOnLand(game, player, cityState)) {
      staying.get(player)?.delete(cityState);
    } else if (!knowsOfLand(player, cityState)) {
      tellOfLand(game, player, cityState);
    }
  });

/**
 * `player` loses influence with each city state they've ended a turn on the land of (`landCost`), however many units they
 *  have there, once they've been told. It takes them no lower than `on-land-least`: a trespasser, not an enemy.
 */
export const chargeForLand = (game: Game, player: Player): void =>
  standingCityStates(game).forEach((cityState): void => {
    const cost = landCost(game, player, cityState),
      value = influenceOf(game, player, cityState),
      least = Math.min(
        value,
        influenceNumber(game, 'on-land-least', player, cityState)
      );

    if (
      cost > 0 &&
      value > least &&
      knowsOfLand(player, cityState) &&
      isOnLand(game, player, cityState)
    ) {
      addInfluence(
        game,
        player,
        cityState,
        Math.max(least, value - cost) - value
      );
    }
  });

/** Moves the influence `player` has with every city state a turn back towards 0. */
export const driftInfluence = (game: Game, player: Player): void =>
  game
    .extension(influences)
    .entries()
    .filter(
      (influence) => influence.player() === player && influence.value() !== 0
    )
    .forEach((influence): void => {
      const drift = Math.max(
          0,
          influenceNumber(game, 'drift', player, influence.cityState())
        ),
        value = influence.value();

      changeAffairs(game, influence.cityState(), () =>
        influence.setValue(
          Math.sign(value) * Math.max(0, Math.abs(value) - drift)
        )
      );
    });

/** Whether `player` can send `cityState` gifts that count: they've met, and are at peace. */
export const mayGive = (
  game: Game,
  player: Player,
  cityState: Player
): boolean =>
  isCityState(game, cityState) &&
  seeksInfluence(game, player) &&
  stands(game, cityState) &&
  haveMet(game, player, cityState) &&
  atPeaceWith(game, player, cityState);

/** How many gifts `cityState` has had of `player`'s that another now would soon follow, each worth less than the last. */
export const giftsLately = (
  game: Game,
  player: Player,
  cityState: Player
): number => {
  const influence = game.extension(influences).between(player, cityState),
    turn = influence?.giftTurn() ?? null;

  return influence !== null &&
    turn !== null &&
    game.turn.value() - turn <
      influenceNumber(game, 'gift-window', player, cityState)
    ? influence.gifts()
    : 0;
};

/** A gift of gold a player can send, and the influence it would bring them now. */
export type Gift = { gold: number; worth: number };

/**
 * The gifts `player` can send `cityState`, whether or not they have the gold: those that would bring them any influence, up
 *  to the most they can have, and more than a cheaper one does. Each `gold` is what `player` pays (`GiftPrice`).
 */
export const giftsFor = (
  game: Game,
  player: Player,
  cityState: Player
): Gift[] => {
  if (!mayGive(game, player, cityState)) {
    return [];
  }

  const lately = giftsLately(game, player, cityState),
    room =
      influenceNumber(game, 'most', player, cityState) -
      influenceOf(game, player, cityState);

  return (
    [
      ...new Set<number>(
        game.rules.process(GiftsOffered, player, cityState).flat()
      ),
    ]
      .sort((a, b) => a - b)
      .map((gold) => ({
        gold: Math.round(
          game.rules
            .process(GiftPrice, gold, player, cityState)
            .reduce((total: number, value: number) => total * value, gold)
        ),
        worth: Math.min(
          room,
          Math.floor(
            game.rules
              .process(GiftWorth, gold, lately, player, cityState)
              .reduce((total: number, value: number) => total + value, 0)
          )
        ),
      }))
      // Nor a dearer one that would bring no more than a cheaper.
      .filter(
        ({ worth }, index, gifts) => worth > (gifts[index - 1]?.worth ?? 0)
      )
  );
};

/** `player`'s treasury of gold, if they have one. */
export const goldTreasury = (
  game: Game,
  player: Player
): PlayerTreasury | null =>
  game.playerTreasuries
    .getByPlayer(player)
    .find((treasury) => treasury.yield() === Gold) ?? null;

/**
 * `player` sends `cityState` a gift of `gold` for the influence it's worth: `worth`, if that's given (what the player was
 *  shown). Whether it was sent. The gold is spent: in the city state's treasury, a trade could have it back.
 */
export const giveGift = (
  game: Game,
  player: Player,
  cityState: Player,
  gold: number,
  worth: number | null = null
): boolean => {
  const gift = giftsFor(game, player, cityState).find(
      (gift) => gift.gold === gold
    ),
    treasury = goldTreasury(game, player);

  if (
    gift === undefined ||
    treasury === null ||
    treasury.value() < gold ||
    (worth !== null && worth !== gift.worth)
  ) {
    return false;
  }

  const lately = giftsLately(game, player, cityState);

  treasury.subtract(gold);
  game
    .extension(influences)
    .forPair(player, cityState)
    .setGifts(lately + 1, game.turn.value());
  addInfluence(game, player, cityState, gift.worth);

  return true;
};

const loseWithOthers = (game: Game, player: Player, cityState: Player): void =>
  standingCityStates(game)
    .filter(
      (other) =>
        other !== cityState && other !== player && haveMet(game, player, other)
    )
    .forEach((other) =>
      addInfluence(
        game,
        player,
        other,
        -influenceNumber(game, 'wronged-others', player, other)
      )
    );

// City states that have lost their city, each with whoever every other one has already been told took it.
const fallen: WeakMap<Player, Set<Player>> = new WeakMap();

/** Whether `cityState` has lost its city, or is out of the game: not one that has yet to found it. */
export const hasFallen = (game: Game, cityState: Player): boolean =>
  !stands(game, cityState) &&
  (fallen.has(cityState) || !game.players.includes(cityState));

const tellOthers = (game: Game, player: Player, cityState: Player): void => {
  const told = fallen.get(cityState);

  if (told?.has(player)) {
    return;
  }

  told?.add(player);
  loseWithOthers(game, player, cityState);
};

/** `player` has fought `cityState`: in a war they began, that puts off its peace (`peace-after`). Nothing else changes. */
export const fought = (game: Game, player: Player, cityState: Player): void => {
  const influence = game.extension(influences).between(player, cityState);

  if (influence !== null && influence.warTurn() !== null) {
    influence.setWarTurn(game.turn.value());
  }
};

/**
 * `player` has gone to war with `cityState`: attacked it, or broken its peace, however the rule set has them do it. Their
 *  influence with it falls, and with every other city state they've met. In a war already begun, they've only fought on
 *  (`fought`). One that fell to the attack that broke its peace has no more to do with them, but the others still know.
 */
export const wrong = (game: Game, player: Player, cityState: Player): void => {
  if (!isCityState(game, cityState) || !seeksInfluence(game, player)) {
    return;
  }

  if (atWarWith(game, player, cityState)) {
    fought(game, player, cityState);

    return;
  }

  if (fallen.has(cityState)) {
    tellOthers(game, player, cityState);

    return;
  }

  const influence = game.extension(influences).forPair(player, cityState);

  changeAffairs(game, cityState, (): void => {
    influence.setWarTurn(game.turn.value());
    influence.setValue(
      Math.min(
        influence.value(),
        influenceNumber(game, 'wronged', player, cityState)
      )
    );
  });
  loseWithOthers(game, player, cityState);
};

/** How many more turns of quiet `cityState` wants before it makes peace with `player`, or null when they aren't at war. */
export const turnsToPeace = (
  game: Game,
  player: Player,
  cityState: Player
): number | null => {
  const fought =
    game.extension(influences).between(player, cityState)?.warTurn() ?? null;

  return fought === null
    ? null
    : Math.max(
        0,
        fought +
          influenceNumber(game, 'peace-after', player, cityState) -
          game.turn.value()
      );
};

/** The war `player` began with `cityState` is over, however that came about. */
export const endWar = (game: Game, player: Player, cityState: Player): void => {
  if (atWarWith(game, player, cityState)) {
    changeAffairs(game, cityState, () =>
      game.extension(influences).forPair(player, cityState).setWarTurn(null)
    );
  }
};

/** `player` asks `cityState` to end the war they began. Whether it did (`turnsToPeace`). */
export const makePeace = (
  game: Game,
  player: Player,
  cityState: Player
): boolean => {
  if (turnsToPeace(game, player, cityState) !== 0 || !stands(game, cityState)) {
    return false;
  }

  endWar(game, player, cityState);
  game.rules.process(PeaceMade, player, cityState);

  return true;
};

const drop = (game: Game, dropped: Influence[]): void =>
  new Set(dropped.map((influence) => influence.cityState())).forEach(
    (cityState) =>
      changeAffairs(game, cityState, () =>
        game
          .extension(influences)
          .unregister(
            ...dropped.filter(
              (influence) => influence.cityState() === cityState
            )
          )
      )
  );

/**
 * `cityState` has lost its city: all influence with it ends. Taken by `player` without a war (from a ship, or by a
 *  Diplomat's bribe, under rules that let it be), every other city state thinks as little of it.
 */
export const cityStateFell = (
  game: Game,
  cityState: Player,
  player: Player | null
): void => {
  const wasAtWar = player !== null && atWarWith(game, player, cityState);

  drop(game, game.extension(influences).byCityState(cityState));
  fallen.set(cityState, new Set(wasAtWar ? [player!] : []));

  if (player !== null && seeksInfluence(game, player)) {
    tellOthers(game, player, cityState);
  }
};

/** Ends the influence of players who are out of the game, and with city states that are. */
export const dropDefeated = (game: Game): void =>
  drop(
    game,
    game
      .extension(influences)
      .entries()
      .filter(
        (influence) =>
          !game.players.includes(influence.player()) ||
          !game.players.includes(influence.cityState())
      )
  );
