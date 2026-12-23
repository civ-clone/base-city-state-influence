import CityStateAffairs, { cityStateAffairs } from './CityStateAffairs';
import Influence, { influences } from './Influence';
import InfluenceNumber, { InfluenceNumberName } from './Rules/InfluenceNumber';
import AtPeace from './Rules/AtPeace';
import Contact from '@civ-clone/base-diplomacy-interaction-contact/Contact';
import Game from '@civ-clone/core-game/Game';
import GiftWorth from './Rules/GiftWorth';
import GiftsOffered from './Rules/GiftsOffered';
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

/** The gifts `player` can send `cityState`, whether or not they have the gold: none while no gift counts. */
export const giftsFor = (
  game: Game,
  player: Player,
  cityState: Player
): Gift[] => {
  if (!mayGive(game, player, cityState)) {
    return [];
  }

  const lately = giftsLately(game, player, cityState);

  return [
    ...new Set<number>(
      game.rules.process(GiftsOffered, player, cityState).flat()
    ),
  ]
    .sort((a, b) => a - b)
    .map((gold) => ({
      gold,
      worth: Math.floor(
        game.rules
          .process(GiftWorth, gold, lately, player, cityState)
          .reduce((total: number, value: number) => total + value, 0)
      ),
    }));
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
 * `player` sends `cityState` a gift of `gold`, which goes to its treasury, for the influence it's worth: `worth`, if
 *  that's given (what the player was shown). Whether it was sent.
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
  goldTreasury(game, cityState)?.add(gold);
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

/**
 * `player` has gone to war with `cityState`: attacked it, or broken its peace, however the rule set has them do it. Their
 *  influence with it falls, and with every other city state they've met; in a war already begun, it's only noted that
 *  they fought on this turn, as it makes no peace until they've stopped (`peace-after`).
 */
export const wrong = (game: Game, player: Player, cityState: Player): void => {
  if (!isCityState(game, cityState) || !seeksInfluence(game, player)) {
    return;
  }

  const influence = game.extension(influences).forPair(player, cityState),
    isNew = influence.warTurn() === null;

  if (!isNew) {
    influence.setWarTurn(game.turn.value());

    return;
  }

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

/** `player` asks `cityState` to end the war they began. Whether it did (`turnsToPeace`). */
export const makePeace = (
  game: Game,
  player: Player,
  cityState: Player
): boolean => {
  if (turnsToPeace(game, player, cityState) !== 0 || !stands(game, cityState)) {
    return false;
  }

  changeAffairs(game, cityState, () =>
    game.extension(influences).forPair(player, cityState).setWarTurn(null)
  );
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

  if (player !== null && !wasAtWar && seeksInfluence(game, player)) {
    loseWithOthers(game, player, cityState);
  }
};

/** Ends the influence of players who are out of the game. */
export const dropDefeated = (game: Game): void =>
  drop(
    game,
    game
      .extension(influences)
      .entries()
      .filter((influence) => !game.players.includes(influence.player()))
  );
