import {
  allyOf,
  addInfluence,
  atPeaceWith,
  driftInfluence,
  fought,
  giftsFor,
  giveGift,
  goldTreasury,
  influenceChange,
  influenceOf,
  makePeace,
  mayGive,
  standingWith,
  turnsToPeace,
  wrong,
  TOLD_FOR,
} from '../standing';
import { bonusesOf, yieldBonus } from '../bonuses';
import { chooseType, dealTypes, typeOf } from '../types';
import { cityStateById, cityStateReport } from '../report';
import {
  Occasion,
  Present as Given,
  givePresents,
  goldPresent,
  metEarlier,
} from '../presents';
import setUp, { Plains, Testers } from './lib/setUp';
import AtPeace from '../Rules/AtPeace';
import BonusGrowth from '../Rules/BonusGrowth';
import City from '@civ-clone/core-city/City';
import CityGrowth from '@civ-clone/core-city-growth/CityGrowth';
import CityStateType, { cityStateTypes } from '../CityStateType';
import Contact from '@civ-clone/base-diplomacy-interaction-contact/Contact';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import GiftPrice from '../Rules/GiftPrice';
import GiftWorth from '../Rules/GiftWorth';
import GiftsOffered from '../Rules/GiftsOffered';
import Gold from '@civ-clone/base-city-yield-gold/Gold';
import InfluenceNumber, { InfluenceNumberName } from '../Rules/InfluenceNumber';
import OnLand from '../Rules/OnLand';
import Palace from '@civ-clone/base-city-improvement-palace/Palace';
import PeaceMade from '../Rules/PeaceMade';
import Player from '@civ-clone/core-player/Player';
import PlayerTreasury from '@civ-clone/core-treasury/PlayerTreasury';
import Present from '../Rules/Present';
import Priority from '@civ-clone/core-rule/Priority';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Yield from '@civ-clone/core-yield/Yield';
import YieldModifier from '@civ-clone/core-city/Rules/YieldModifier';
import YieldRule from '@civ-clone/core-city/Rules/Yield';
import { cityStateAffairs } from '../CityStateAffairs';
import { expect } from 'chai';
import { gameForLoad } from '@civ-clone/core-save-game/gameForLoad';
import { hydrate } from '@civ-clone/core-save-game/hydrate';
import { influences } from '../Influence';
import { makeCityState } from '@civ-clone/base-city-state/cityStateOf';
import makeContact from '@civ-clone/base-diplomacy-interaction-contact/makeContact';
import { registerCityStateInfluence } from '../registerCityStateInfluence';
import { registerCityStates } from '@civ-clone/base-city-state/registerCityStates';
import { registerClasses } from '@civ-clone/core-save-game/registerClasses';
import { reduceYield } from '@civ-clone/core-yield/lib/reduceYields';
import { save } from '@civ-clone/core-save-game/save';

class Learned extends CityStateType {}
class Festive extends CityStateType {}
class Research extends Yield {}
class Luxuries extends Yield {}

const numbers: Record<InfluenceNumberName, number> = {
  friend: 30,
  ally: 60,
  most: 100,
  drift: 1,
  recovery: 1,
  'gift-window': 10,
  wronged: -60,
  'wronged-others': 10,
  'peace-after': 10,
  'on-land': 2,
  'on-land-least': -10,
};

let growth = 0;

const register = (game: Game): void => {
  registerCityStates(game);
  registerCityStateInfluence(game);
  registerCityStateInfluence(game);
  growth = 0;
  game.extension(cityStateTypes).register(Learned, Festive);
  game.classes.register(Learned, Festive);
  game.rules.register(
    ...Object.entries(numbers).map(
      ([name, value]) =>
        new InfluenceNumber(
          `test:${name}`,
          new Criterion((asked: InfluenceNumberName) => asked === name),
          new Effect((): number => value)
        )
    ),
    new GiftsOffered(new Effect((): number[] => [200, 50])),
    new GiftWorth(
      new Effect(
        (gold: number, lately: number): number =>
          (gold === 200 ? 48 : 11) / 2 ** lately
      )
    ),
    new BonusGrowth(new Effect((): number => growth)),
    ...yieldBonus(game, Learned, Research, {
      friend: 2,
      ally: 5,
      cities: { kind: 'capital' },
    }),
    ...yieldBonus(game, Festive, Luxuries, {
      friend: 2,
      ally: 2,
      cities: { kind: 'largest', friend: 1, ally: 2 },
    })
  );
};

const start = async () => {
  const { city, free, game, held, world } = await setUp(register),
    other = new Player(game.rules),
    second = new Player(game.rules),
    found = (player: Player, x: number, y: number, size: number): City => {
      const founded = city(player, x, y),
        grown = new CityGrowth(founded, game.rules);

      game.cityGrowth.register(grown);

      while (grown.size() < size) {
        grown.grow();
      }

      return founded;
    },
    meet = (...players: Player[]): void =>
      game.interactions.register(
        new Contact(...players, game.rules, game.turn)
      );

  [other, second].forEach((player) => {
    player.setCivilization(new Testers(game.attributes, game.cityNames));
    game.players.register(player);
  });
  game.players
    .entries()
    .forEach((player) =>
      game.playerTreasuries.register(
        new PlayerTreasury(player, Gold, game.cityBuilds, game.rules)
      )
    );
  [held, second].forEach((player) => makeCityState(game, player));
  chooseType(game, held, Learned);
  chooseType(game, second, Festive);
  found(held, 1, 1, 1);
  found(second, 6, 1, 1);

  return { found, free, game, held, meet, other, second };
};

const turns = (game: Game, count: number): void => {
  for (let turn = 0; turn < count; turn++) {
    game.turn.increment();
  }
};

describe('Influence', (): void => {
  it('should make friends, then one ally, who stays it until another has more', async (): Promise<void> => {
    const { free, game, held, meet, other } = await start(),
      told: unknown[][] = [];

    meet(free, held);
    game.engine.on('city-state:standing-changed', (...args: unknown[]) => {
      told.push(args);
    });

    addInfluence(game, free, held, 29);
    expect(standingWith(game, free, held)).equal('none');
    addInfluence(game, free, held, 1);
    expect(standingWith(game, free, held)).equal('friend');
    addInfluence(game, free, held, 30);
    expect(standingWith(game, free, held)).equal('ally');
    addInfluence(game, other, held, 60);
    expect(allyOf(game, held)).equal(free);
    expect(standingWith(game, other, held)).equal('friend');
    addInfluence(game, other, held, 1);
    expect(allyOf(game, held)).equal(other);
    expect(standingWith(game, free, held)).equal('friend');
    expect(told).eql([
      [free, held, 'friend', 'none', null],
      [free, held, 'ally', 'friend', free],
      [other, held, 'friend', 'none', free],
      [free, held, 'friend', 'ally', other],
      [other, held, 'ally', 'friend', other],
    ]);
  });

  it('should stop at the most, and drift towards 0 from either side, losing the ally on the way', async (): Promise<void> => {
    const { free, game, held, other } = await start();

    addInfluence(game, free, held, 500);
    expect(influenceOf(game, free, held)).equal(100);
    addInfluence(game, other, held, -1);

    [free, other].forEach((player) => {
      driftInfluence(game, player);
      driftInfluence(game, player);
    });

    expect(influenceOf(game, free, held)).equal(98);
    expect(influenceOf(game, other, held)).equal(0);

    for (let turn = 0; turn < 39; turn++) {
      game.rules.process(TurnStart, free);
    }

    expect(influenceOf(game, free, held)).equal(59);
    expect(allyOf(game, held)).equal(null);
    expect(standingWith(game, free, held)).equal('friend');
  });

  it('should have no limit where no rule sets one', async (): Promise<void> => {
    const { free, game, held, meet } = await start();

    meet(free, held);
    game.rules.unregister(
      ...game.rules
        .entries()
        .filter((rule: { id(): string }) => rule.id() === 'test:most')
    );
    addInfluence(game, free, held, 500);

    expect(influenceOf(game, free, held)).equal(500);
    expect(giftsFor(game, free, held).map(({ worth }) => worth)).eql([11, 48]);
    expect(cityStateReport(game, free)[0]).to.include({
      change: -1,
      influence: 500,
      most: null,
    });
  });

  it('should fade as fast as the rules say, and come back from below 0 as fast as they say of that', async (): Promise<void> => {
    const { free, game, held } = await start(),
      turn = (): number[] => {
        const change = influenceChange(game, free, held);

        driftInfluence(game, free);

        return [change, influenceOf(game, free, held)];
      };

    game.rules.register(
      new InfluenceNumber(
        new Criterion((asked: InfluenceNumberName) => asked === 'drift'),
        new Effect((): number => -0.5)
      )
    );

    expect(turn()).eql([0, 0]);
    addInfluence(game, free, held, 1);
    expect([turn(), turn(), turn()]).eql([
      [-0.5, 0.5],
      [-0.5, 0],
      [0, 0],
    ]);
    addInfluence(game, free, held, -1.5);
    expect([turn(), turn()]).eql([
      [1, -0.5],
      [0.5, 0],
    ]);

    // As fast as it fades, where no rule says.
    game.rules.unregister(
      ...game.rules
        .entries()
        .filter((rule: { id(): string }) => rule.id() === 'test:recovery')
    );
    addInfluence(game, free, held, -1);
    expect(turn()).eql([0.5, -0.5]);
  });

  it('should be lost by a turn on its land, but not by its friends or in a war', async (): Promise<void> => {
    const { free, game, held, meet, other, second } = await start(),
      on = new Set<Player>([free]),
      told: unknown[][] = [],
      turn = (): number => {
        const said =
          influenceOf(game, free, held) + influenceChange(game, free, held);

        game.rules.process(TurnStart, free);
        // It's told beforehand what each turn does.
        expect(influenceOf(game, free, held)).equal(said);

        return influenceOf(game, free, held);
      };

    game.engine.on('city-state:on-land', (...args: unknown[]) => {
      told.push(args);
    });
    game.rules.register(
      new OnLand(
        new Effect(
          (player: Player, cityState: Player): boolean =>
            cityState === held && on.has(player)
        )
      )
    );

    // Not before they've met.
    expect(turn()).equal(0);
    meet(free, held);
    meet(free, second);

    addInfluence(game, free, held, 31);
    expect(cityStateReport(game, free)[0]).to.include({
      landCost: 0,
      most: 100,
      onLand: true,
    });
    // It fades by one a turn, and they're friends as each of the first two ends.
    expect([turn(), told.length]).eql([30, 0]);
    // Told as they're friends no longer, before it costs anything, and not again so soon.
    expect([turn(), told]).eql([29, [[free, held, 2]]]);
    expect([turn(), told.length]).eql([26, 1]);
    expect(cityStateReport(game, free)[0]).to.include({ landCost: 2 });
    expect(influenceOf(game, free, second)).equal(0);
    expect(influenceOf(game, other, held)).equal(0);

    // Told again if they've been friends since, and not charged until they are.
    addInfluence(game, free, held, 5);
    expect([turn(), told.length]).eql([30, 1]);
    expect([turn(), told.length]).eql([29, 2]);
    expect(turn()).equal(26);

    on.clear();
    expect(turn()).equal(25);
    expect(cityStateReport(game, free)[0]).to.include({ onLand: false });
    on.add(free);
    // Long after, its land grows around them: told before they pay again.
    for (let turns = 0; turns < TOLD_FOR; turns++) {
      game.turn.increment();
    }

    expect([turn(), told.length]).eql([24, 3]);
    expect([turn(), told.length]).eql([21, 3]);

    addInfluence(game, free, held, -30);
    expect(influenceOf(game, free, held)).equal(-9);
    // No lower than a trespasser's, then a turn's drift back.
    expect([turn(), turn()]).eql([-9, -9]);
    // Lower for another reason, it stays as it was.
    addInfluence(game, free, held, -21);
    expect(turn()).equal(-29);

    wrong(game, free, held);
    expect(turn()).equal(-59);
  });

  it('should be bought with gifts that are worth less soon after another', async (): Promise<void> => {
    const { free, game, held, meet } = await start(),
      mine = goldTreasury(game, free)!,
      theirs = goldTreasury(game, held)!;

    mine.set(500);
    expect(giftsFor(game, free, held)).eql([]);
    expect(giveGift(game, free, held, 50)).false;

    meet(free, held);

    expect(giftsFor(game, free, held)).eql([
      { gold: 50, worth: 11 },
      { gold: 200, worth: 48 },
    ]);
    expect(giveGift(game, free, held, 60)).false;
    expect(giveGift(game, free, held, 200, 47)).false;
    expect(giveGift(game, free, held, 200, 48)).true;
    // Spent, or a trade could have it back.
    expect([mine.value(), theirs.value()]).eql([300, 0]);
    expect(influenceOf(game, free, held)).equal(48);

    turns(game, 9);
    expect(giftsFor(game, free, held)[0].worth).equal(5);
    expect(giveGift(game, free, held, 50)).true;
    expect(giftsFor(game, free, held)[0].worth).equal(2);
    turns(game, 10);
    expect(giftsFor(game, free, held)[0].worth).equal(11);

    mine.set(49);
    expect(giveGift(game, free, held, 50)).false;
    expect(mine.value()).equal(49);
  });

  it('should cost each player what the rules say, for the same worth', async (): Promise<void> => {
    const { free, game, held, meet, other } = await start(),
      mine = goldTreasury(game, free)!;

    meet(free, held);
    meet(other, held);
    game.rules.register(
      new GiftPrice(
        new Criterion((_: number, player: Player) => player === free),
        new Effect((): number => 1.6)
      ),
      new GiftPrice(
        new Criterion((gold: number, player: Player) => player === free),
        new Effect((gold: number): number => (gold === 50 ? 0.51 : 1))
      )
    );

    // 50 × 1.6 × 0.51 is 40.8.
    expect(giftsFor(game, free, held)).eql([
      { gold: 41, worth: 11 },
      { gold: 320, worth: 48 },
    ]);
    expect(giftsFor(game, other, held)).eql([
      { gold: 50, worth: 11 },
      { gold: 200, worth: 48 },
    ]);

    mine.set(330);
    expect(giveGift(game, free, held, 200)).false;
    expect(giveGift(game, free, held, 320, 48)).true;
    expect(mine.value()).equal(10);
    expect(influenceOf(game, free, held)).equal(48);
  });

  it('should be sold for no more than there’s room for', async (): Promise<void> => {
    const { free, game, held, meet } = await start();

    goldTreasury(game, free)!.set(500);
    meet(free, held);
    addInfluence(game, free, held, 80);

    expect(giftsFor(game, free, held)).eql([
      { gold: 50, worth: 11 },
      { gold: 200, worth: 20 },
    ]);
    // Nor is more gold asked for the same.
    addInfluence(game, free, held, 10);
    expect(giftsFor(game, free, held)).eql([{ gold: 50, worth: 10 }]);
    addInfluence(game, free, held, 10);
    expect(giftsFor(game, free, held)).eql([]);
    expect(giveGift(game, free, held, 200)).false;
    expect(goldTreasury(game, free)!.value()).equal(500);
  });

  it('should not be had by a city state, nor bought without peace', async (): Promise<void> => {
    const { free, game, held, meet, second } = await start();

    let peace = true;

    meet(free, held);
    meet(second, held);
    game.rules.register(new AtPeace(new Effect((): boolean => peace)));

    expect(mayGive(game, second, held)).false;
    expect(mayGive(game, free, held)).true;
    peace = false;
    expect(mayGive(game, free, held)).false;
  });

  it('should be lost by going to war, with every city state met, until it makes peace', async (): Promise<void> => {
    const { free, game, held, meet, other, second } = await start(),
      made: Player[][] = [];

    game.rules.register(
      new PeaceMade(
        new Effect((...players: [Player, Player]): void => {
          made.push(players);
        })
      )
    );
    meet(free, held);
    meet(free, second);
    addInfluence(game, free, held, 70);
    addInfluence(game, free, second, 65);

    wrong(game, free, held);

    expect(influenceOf(game, free, held)).equal(-60);
    expect(influenceOf(game, free, second)).equal(55);
    expect(allyOf(game, held)).equal(null);
    expect(allyOf(game, second)).equal(null);
    expect(atPeaceWith(game, free, held)).false;
    expect(giftsFor(game, free, held)).eql([]);
    expect(makePeace(game, free, held)).false;

    turns(game, 6);
    wrong(game, free, held);
    // The same war: nothing more is lost, but the wait starts again.
    expect(influenceOf(game, free, second)).equal(55);
    expect(turnsToPeace(game, free, held)).equal(10);
    turns(game, 10);
    expect(turnsToPeace(game, free, held)).equal(0);
    expect(makePeace(game, free, held)).true;
    expect(made).eql([[free, held]]);
    expect(turnsToPeace(game, free, held)).equal(null);
    expect(mayGive(game, free, held)).true;

    // Another war is another wrong. One it has never met thinks nothing of it.
    wrong(game, other, held);
    expect(influenceOf(game, other, second)).equal(0);
  });

  it('should be lost once by a city state’s end, by war or by a sneak attack', async (): Promise<void> => {
    // At war already, its city is destroyed, and then the battle is noted.
    const { free, game, held, meet, second } = await start();

    meet(free, second);
    wrong(game, free, held);
    game.cities.getByPlayer(held)[0].destroy(null);
    fought(game, free, held);
    expect(influenceOf(game, free, second)).equal(-10);
    expect(game.extension(influences).byCityState(held)).eql([]);

    // At peace, its city is destroyed or taken, and then the peace is found broken.
    for (const lose of [
      (city: City): void => city.destroy(null),
      (city: City, by: Player): void => city.capture(by),
    ]) {
      const sneak = await start(),
        [city] = sneak.game.cities.getByPlayer(sneak.held);

      sneak.meet(sneak.free, sneak.second);
      lose(city, sneak.free);
      wrong(sneak.game, sneak.free, sneak.held);
      wrong(sneak.game, sneak.free, sneak.held);
      expect(influenceOf(sneak.game, sneak.free, sneak.second)).equal(-10);
      expect(sneak.game.extension(influences).byCityState(sneak.held)).eql([]);
    }
  });

  it('should end when its city is taken, and when a player is defeated', async (): Promise<void> => {
    const { free, game, held, meet, other, second } = await start();

    meet(free, second);
    addInfluence(game, free, held, 70);
    addInfluence(game, other, second, 70);

    game.cities.getByPlayer(held)[0].capture(free);

    expect(game.extension(influences).byCityState(held)).eql([]);
    expect(allyOf(game, held)).equal(null);
    expect(influenceOf(game, free, second)).equal(-10);

    game.players.unregister(other);
    game.rules.process(TurnStart, free);

    expect(allyOf(game, second)).equal(null);
    expect(influenceOf(game, other, second)).equal(0);

    addInfluence(game, free, second, 20);
    game.players.unregister(second);
    game.rules.process(TurnStart, free);
    expect(game.extension(influences).byCityState(second)).eql([]);
  });
});

describe('A city state’s type', (): void => {
  it('should be dealt each once before any twice, counting those picked', async (): Promise<void> => {
    const { game } = await setUp(register),
      players = [1, 2, 3, 4].map(() => {
        const player = new Player(game.rules);

        game.players.register(player);
        makeCityState(game, player);

        return player;
      });

    chooseType(game, players[2], Festive);
    dealTypes(game);

    const types = players.map((player) => typeOf(game, player));

    expect(types[2]).equal(Festive);
    expect(types.filter((Type) => Type === Learned)).length(2);
    expect(types.filter((Type) => Type === Festive)).length(2);

    dealTypes(game);
    expect(players.map((player) => typeOf(game, player))).eql(types);
  });

  it('should give a flat yield in the capital, by standing, and grow', async (): Promise<void> => {
    const { found, free, game, held } = await start(),
      small = found(free, 3, 3, 1),
      large = found(free, 5, 5, 3),
      research = (city: City): number => reduceYield(city.yields(), Research);

    game.rules.register(
      new YieldRule(new Effect((): Yield => new Research(3))),
      new YieldModifier(
        new Priority(4000),
        new Effect(
          (city: City, yields: Yield[]): Yield =>
            new Research(reduceYield(yields, Research))
        )
      )
    );

    expect([small, large].map(research)).eql([6, 6]);
    addInfluence(game, free, held, 30);
    // With no capital, the largest.
    expect([small, large].map(research)).eql([6, 8]);

    game.cityImprovements.register(new Palace(small, game.rules));
    expect([small, large].map(research)).eql([6, 8]);
    game.rules.process(TurnStart, free);
    addInfluence(game, free, held, 40);
    expect([small, large].map(research)).eql([11, 6]);

    growth = 4;
    game.rules.process(TurnStart, free);
    expect(research(small)).equal(6 + 25);
  });

  it('should go to the largest city as soon as the capital is lost', async (): Promise<void> => {
    const { found, free, game, held } = await start(),
      research = (city: City): number => reduceYield(city.yields(), Research);

    const first = found(free, 3, 3, 5),
      next = found(free, 5, 5, 2);

    addInfluence(game, free, held, 30);
    expect([first, next].map(research)).eql([2, 0]);
    first.capture(held);
    expect(research(next)).equal(2);
  });

  it('should give one in the largest cities, more of them for the ally, and two add up', async (): Promise<void> => {
    const { found, free, game, held, other, second } = await start(),
      cities = [
        found(free, 3, 3, 1),
        found(free, 5, 5, 3),
        found(free, 3, 6, 2),
      ],
      theirs = found(other, 6, 6, 5),
      luxuries = (city: City): number => reduceYield(city.yields(), Luxuries);

    addInfluence(game, free, second, 30);
    expect(cities.map(luxuries)).eql([0, 2, 0]);
    addInfluence(game, free, second, 30);
    expect(cities.map(luxuries)).eql([0, 2, 2]);
    expect(luxuries(theirs)).equal(0);

    chooseType(game, held, Festive);
    addInfluence(game, free, held, 30);
    expect(cities.map(luxuries)).eql([0, 4, 2]);
    expect(bonusesOf(game, Festive)).length(1);
  });
});

describe('A player’s city states', (): void => {
  it('should be told to them, naming no one they haven’t met', async (): Promise<void> => {
    const { free, game, held, meet, other } = await start();

    expect(cityStateReport(game, free)).eql([]);
    expect(cityStateById(game, free, held.id())).equal(null);

    meet(free, held);
    addInfluence(game, other, held, 60);
    addInfluence(game, free, held, 31);

    const [report, ...rest] = cityStateReport(game, free);

    expect(rest).eql([]);
    expect(report).eql({
      id: held.id(),
      civilization: 'Testers',
      type: 'Learned',
      influence: 31,
      change: -1,
      standing: 'friend',
      friendAt: 30,
      allyAt: 60,
      most: 100,
      landCost: 0,
      onLand: false,
      ally: { own: false, civilization: null },
      bonuses: [
        {
          yield: 'Research',
          friend: { amount: 2, cities: null },
          ally: { amount: 5, cities: null },
        },
      ],
      gifts: [
        { gold: 50, worth: 11 },
        { gold: 200, worth: 48 },
      ],
      peaceIn: null,
    });
    meet(free, other);
    expect(cityStateReport(game, free)[0].ally).eql({
      own: false,
      civilization: 'Testers',
    });
    expect(cityStateReport(game, held)).eql([]);
    expect(cityStateById(game, free, held.id())).equal(held);
  });

  it('should be offered as actions only while there is something to do', async (): Promise<void> => {
    const { free, game, held, meet } = await start(),
      names = (): string[] =>
        free.actions().map((action) => action.constructor.name);

    expect(names()).eql([]);
    meet(free, held);
    expect(names()).eql(['GiveGift']);
    wrong(game, free, held);
    expect(names()).eql([]);
    turns(game, 10);
    expect(names()).eql(['MakePeace']);
  });

  it('should be told as they meet', async (): Promise<void> => {
    const { free, game, held, meet, other } = await start(),
      told: Player[][] = [];

    game.engine.on('city-state:met', (...players: Player[]) => {
      told.push(players);
    });
    meet(held, free);
    meet(free, other);

    expect(told.map(([...players]) => players.slice(0, 2))).eql([[free, held]]);
  });
});

describe('What a city state gives', (): void => {
  // 45 gold to the first to meet one, 25 to the rest, and a relic on an occasion of a package's own.
  const generous = (game: Game): Relic[] => {
    const relics: Relic[] = [];

    game.rules.register(
      new Present(
        new Criterion((occasion: Occasion): boolean => occasion === 'met'),
        new Effect((_: Occasion, player: Player, cityState: Player) =>
          goldPresent(
            game,
            player,
            metEarlier(game, player, cityState) === 0 ? 45 : 25
          )
        )
      ),
      new Present(
        new Criterion((occasion: Occasion): boolean => occasion === 'feast'),
        new Effect((_: Occasion, player: Player) => ({
          kind: 'Relic',
          amount: 1,
          give: () => void relics.push({ player }),
        }))
      )
    );

    return relics;
  };

  type Relic = { player: Player };

  it('should be nothing with no rule for it', async (): Promise<void> => {
    const { free, game, held, meet } = await start();

    meet(free, held);

    expect(goldTreasury(game, free)!.value()).equal(0);
    expect(givePresents(game, 'met', free, held)).eql([]);
  });

  it('should be more for the first to meet it, once each, and nothing for another city state or one that has fallen', async (): Promise<void> => {
    const { free, game, held, meet, other, second } = await start(),
      met: unknown[][] = [],
      gold = (): number[] =>
        [free, other, held, second].map((player) =>
          goldTreasury(game, player)!.value()
        );

    generous(game);
    game.engine.on(
      'city-state:met',
      (player: Player, cityState: Player, presents: Given[]) =>
        met.push([player, cityState, presents.map(({ amount }) => amount)])
    );

    // A meeting of two city states doesn't make either's next the second.
    meet(held, second);
    expect(gold()).eql([0, 0, 0, 0]);
    meet(held, free);
    expect(gold()).eql([45, 0, 0, 0]);
    meet(other, held);
    expect(gold()).eql([45, 25, 0, 0]);
    makeContact(game.interactions, free, held, game.rules, game.turn);
    expect(gold()).eql([45, 25, 0, 0]);
    expect(met).eql([
      [free, held, [45]],
      [other, held, [25]],
    ]);

    game.cities.getByPlayer(second).forEach((city) => city.destroy());
    meet(free, second);
    expect(gold()).eql([45, 25, 0, 0]);
    expect(met[2]).eql([free, second, []]);
  });

  it('should be given by one that has yet to found its city', async (): Promise<void> => {
    const { free, game, held, meet } = await start(),
      told: string[] = [];

    ['city-state:met', 'city-state:present'].forEach((event) =>
      game.engine.on(event, () => told.push(event))
    );
    generous(game);
    game.cities.unregister(...game.cities.getByPlayer(held));
    meet(free, held);

    expect(goldTreasury(game, free)!.value()).equal(45);
    // The meeting first, then what came with it.
    expect(told).eql(['city-state:met', 'city-state:present']);
  });

  it('should still count the first to meet it once they are out of the game', async (): Promise<void> => {
    const { free, game, held, meet, other } = await start();

    generous(game);
    meet(free, held);
    game.players.unregister(free);
    meet(other, held);

    expect(goldTreasury(game, other)!.value()).equal(25);
  });

  it('should be anything, on any occasion a package has, and told of', async (): Promise<void> => {
    const { free, game, held } = await start(),
      relics = generous(game),
      told: unknown[][] = [];

    game.engine.on(
      'city-state:present',
      (player: Player, cityState: Player, occasion: Occasion, given: Given) =>
        told.push([player, cityState, occasion, given.kind, given.amount])
    );
    givePresents(game, 'feast', free, held);
    // A city state isn't given anything.
    givePresents(game, 'feast', held, held);

    expect(relics).eql([{ player: free }]);
    expect(told).eql([[free, held, 'feast', 'Relic', 1]]);
    expect(goldTreasury(game, free)!.value()).equal(0);
  });
});

describe('A saved game', (): void => {
  const load = (game: Game): { file: string; loaded: Game } => {
    game.engine.registerPlugins({ '@civ-clone/base-city-state': 'test' });
    registerClasses(game);
    game.classes.register(Plains, Testers, Contact, Gold);

    const file = JSON.stringify(save(game, { name: 'test', createdAt: 0 })),
      loaded = gameForLoad(game);

    hydrate(JSON.parse(file), loaded);

    return { file, loaded };
  };

  it('should keep influence, types, allies, gifts and wars', async (): Promise<void> => {
    const { free, game, held, meet, other, second } = await start();

    meet(free, held);
    goldTreasury(game, free)!.set(500);
    game.rules.register(
      new Present(
        new Effect((_: Occasion, player: Player) =>
          goldPresent(game, player, 45)
        )
      )
    );
    giveGift(game, free, held, 200);
    addInfluence(game, free, held, 20);
    wrong(game, other, second);

    const { loaded } = load(game),
      same = (player: Player): Player =>
        loaded.players.entries().find((one) => one.id() === player.id())!,
      influence = loaded.extension(influences).between(same(free), same(held))!;

    // Nothing given again as it's loaded.
    expect(goldTreasury(loaded, same(free))!.value()).equal(300);
    expect(typeOf(loaded, same(held))).equal(Learned);
    expect(typeOf(loaded, same(second))).equal(Festive);
    expect(allyOf(loaded, same(held))).equal(same(free));
    expect([influence.value(), influence.gifts()]).eql([68, 1]);
    expect(influence.giftTurn()).equal(game.turn.value());
    expect(influenceOf(loaded, same(other), same(second))).equal(-60);
    expect(
      loaded.extension(influences).between(same(other), same(second))!.warTurn()
    ).equal(game.turn.value());
  });

  it('should hold nothing of it with no city state', async (): Promise<void> => {
    const { free, game } = await setUp(register);

    const { rng } = game;
    let drawn = 0;

    (game as { rng: () => number }).rng = () => {
      drawn++;

      return 0;
    };
    game.rules.process(TurnStart, free);
    game.engine.emit('game:loaded');
    (game as { rng: typeof rng }).rng = rng;

    expect(drawn).equal(0);
    expect(game.extension(cityStateAffairs).length).equal(0);
    expect(game.extension(influences).length).equal(0);
    expect(load(game).file).not.include('base-city-state-influence:');
  });
});
