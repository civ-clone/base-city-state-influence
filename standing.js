"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.dropDefeated = exports.cityStateFell = exports.makePeace = exports.endWar = exports.turnsToPeace = exports.wrong = exports.fought = exports.hasFallen = exports.giveGift = exports.goldTreasury = exports.giftsFor = exports.giftsLately = exports.mayGive = exports.driftInfluence = exports.chargeForLand = exports.influenceChange = exports.reviewLand = exports.tellOfLand = exports.knowsOfLand = exports.TOLD_FOR = exports.landCost = exports.isOnLand = exports.addInfluence = exports.changeAffairs = exports.atPeaceWith = exports.atWarWith = exports.standingWith = exports.allyOf = exports.influenceOf = exports.haveMet = exports.seeksInfluence = exports.standingCityStates = exports.stands = exports.mostInfluence = exports.influenceNumber = void 0;
const CityStateAffairs_1 = require("./CityStateAffairs");
const Influence_1 = require("./Influence");
const InfluenceNumber_1 = require("./Rules/InfluenceNumber");
const AtPeace_1 = require("./Rules/AtPeace");
const Contact_1 = require("@civ-clone/base-diplomacy-interaction-contact/Contact");
const GiftPrice_1 = require("./Rules/GiftPrice");
const GiftWorth_1 = require("./Rules/GiftWorth");
const GiftsOffered_1 = require("./Rules/GiftsOffered");
const OnLand_1 = require("./Rules/OnLand");
const Gold_1 = require("@civ-clone/base-city-yield-gold/Gold");
const PeaceMade_1 = require("./Rules/PeaceMade");
const CityState_1 = require("@civ-clone/base-city-state/CityState");
const bonuses_1 = require("./bonuses");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const cityStateOf_1 = require("@civ-clone/base-city-state/cityStateOf");
// What the rules answer for one of the numbers, or null where none does.
const answered = (game, name, player, cityState) => {
    const answers = game.rules.process(InfluenceNumber_1.default, name, player, cityState);
    return answers.length === 0
        ? null
        : answers.reduce((total, value) => total + value, 0);
};
/** One of the numbers influence works by, for `player` and `cityState` (`InfluenceNumber`). */
const influenceNumber = (game, name, player, cityState) => { var _a; return (_a = answered(game, name, player, cityState)) !== null && _a !== void 0 ? _a : 0; };
exports.influenceNumber = influenceNumber;
/** The most influence `player` can have with `cityState`: as much as they can win, unless a rule sets a limit (`most`). */
const mostInfluence = (game, player, cityState) => { var _a; return (_a = answered(game, 'most', player, cityState)) !== null && _a !== void 0 ? _a : Infinity; };
exports.mostInfluence = mostInfluence;
/** Whether `cityState` still stands: in the game, with its city. */
const stands = (game, cityState) => game.players.includes(cityState) &&
    game.cities.getByPlayer(cityState).some((city) => !city.destroyed());
exports.stands = stands;
/** The city states of `game` that still stand. */
const standingCityStates = (game) => game
    .extension(CityState_1.cityStates)
    .entries()
    .map((cityState) => cityState.player())
    .filter((cityState) => (0, exports.stands)(game, cityState));
exports.standingCityStates = standingCityStates;
/** Whether `player` can have influence at all: not the Barbarians, nor a city state itself. */
const seeksInfluence = (game, player) => !(0, isBarbarian_1.default)(player) &&
    !(0, cityStateOf_1.isCityState)(game, player) &&
    game.players.includes(player);
exports.seeksInfluence = seeksInfluence;
/** Whether the two have made contact. */
const haveMet = (game, player, other) => game.interactions
    .getByPlayers(player, other)
    .some((interaction) => interaction instanceof Contact_1.default);
exports.haveMet = haveMet;
/** The influence `player` has with `cityState`. */
const influenceOf = (game, player, cityState) => { var _a, _b; return (_b = (_a = game.extension(Influence_1.influences).between(player, cityState)) === null || _a === void 0 ? void 0 : _a.value()) !== null && _b !== void 0 ? _b : 0; };
exports.influenceOf = influenceOf;
/** `cityState`'s ally, or null. */
const allyOf = (game, cityState) => { var _a, _b; return (_b = (_a = game.extension(CityStateAffairs_1.cityStateAffairs).byCityState(cityState)) === null || _a === void 0 ? void 0 : _a.ally()) !== null && _b !== void 0 ? _b : null; };
exports.allyOf = allyOf;
const standingWith = (game, player, cityState) => (0, exports.allyOf)(game, cityState) === player
    ? 'ally'
    : (0, exports.influenceOf)(game, player, cityState) > 0 &&
        (0, exports.influenceOf)(game, player, cityState) >=
            (0, exports.influenceNumber)(game, 'friend', player, cityState)
        ? 'friend'
        : 'none';
exports.standingWith = standingWith;
/** Whether `player` is in a war with `cityState` that they began. */
const atWarWith = (game, player, cityState) => {
    var _a, _b;
    return ((_b = (_a = game.extension(Influence_1.influences).between(player, cityState)) === null || _a === void 0 ? void 0 : _a.warTurn()) !== null && _b !== void 0 ? _b : null) !==
        null;
};
exports.atWarWith = atWarWith;
const atPeaceWith = (game, player, cityState) => !(0, exports.atWarWith)(game, player, cityState) &&
    game.rules
        .process(AtPeace_1.default, player, cityState)
        .every((answer) => answer);
exports.atPeaceWith = atPeaceWith;
// Whoever has most is the ally, with enough; the present one while they're level with the most. Between others who are
//  level, the first of the game's players.
const chooseAlly = (game, affairs) => {
    var _a, _b;
    const cityState = affairs.cityState(), order = game.players.entries(), able = (0, exports.stands)(game, cityState)
        ? game
            .extension(Influence_1.influences)
            .byCityState(cityState)
            .filter((influence) => influence.warTurn() === null &&
            influence.value() > 0 &&
            (0, exports.seeksInfluence)(game, influence.player()) &&
            influence.value() >=
                (0, exports.influenceNumber)(game, 'ally', influence.player(), cityState))
        : [], most = Math.max(...able.map((influence) => influence.value())), first = able
        .filter((influence) => influence.value() === most)
        .map((influence) => influence.player())
        .sort((a, b) => order.indexOf(a) - order.indexOf(b));
    return (_b = (_a = first.find((player) => player === affairs.ally())) !== null && _a !== void 0 ? _a : first[0]) !== null && _b !== void 0 ? _b : null;
};
/**
 * Changes influence with `cityState` by `change`, then settles who its ally is. Everyone whose standing with it changed is
 *  told of by the engine's event `city-state:standing-changed`: the player, the city state, their standing now and
 *  before, and who is its ally now.
 */
const changeAffairs = (game, cityState, change) => {
    const affairs = game.extension(CityStateAffairs_1.cityStateAffairs).forCityState(cityState), standings = () => new Map(game
        .extension(Influence_1.influences)
        .byCityState(cityState)
        .map((influence) => influence.player())
        .map((player) => [player, (0, exports.standingWith)(game, player, cityState)])), before = standings();
    change();
    affairs.setAlly(chooseAlly(game, affairs));
    const after = standings();
    new Set([...before.keys(), ...after.keys()]).forEach((player) => {
        var _a, _b;
        const was = (_a = before.get(player)) !== null && _a !== void 0 ? _a : 'none', now = (_b = after.get(player)) !== null && _b !== void 0 ? _b : 'none';
        if (was === now) {
            return;
        }
        (0, bonuses_1.forgetBonuses)(game, player);
        game.engine.emit('city-state:standing-changed', player, cityState, now, was, affairs.ally());
    });
};
exports.changeAffairs = changeAffairs;
/** Gives `player` `amount` more influence with `cityState`, or less, up to the most they can have (`mostInfluence`). */
const addInfluence = (game, player, cityState, amount) => (0, exports.changeAffairs)(game, cityState, () => {
    const influence = game.extension(Influence_1.influences).forPair(player, cityState);
    influence.setValue(Math.min(influence.value() + amount, Math.max(influence.value(), (0, exports.mostInfluence)(game, player, cityState))));
});
exports.addInfluence = addInfluence;
/** Whether `player` has a unit on `cityState`'s land (`OnLand`). */
const isOnLand = (game, player, cityState) => game.rules
    .process(OnLand_1.default, player, cityState)
    .some((answer) => answer);
exports.isOnLand = isOnLand;
/**
 * The influence a turn that ends with `player`'s units on `cityState`'s land costs them: nothing for its friends and its
 *  ally, who come and go freely, nor in a war, which has cost them already, nor before they've met.
 */
const landCost = (game, player, cityState) => !(0, exports.seeksInfluence)(game, player) ||
    !(0, exports.haveMet)(game, player, cityState) ||
    (0, exports.atWarWith)(game, player, cityState) ||
    (0, exports.standingWith)(game, player, cityState) !== 'none'
    ? 0
    : Math.max(0, (0, exports.influenceNumber)(game, 'on-land', player, cityState));
exports.landCost = landCost;
/** How many turns pass before a player whose units come and go is told again what a city state's land costs. */
exports.TOLD_FOR = 10;
// When each player was last told, by city state. Not saved: they're told again in a game that's loaded.
const toldOfLand = new WeakMap();
// The city states whose land each player's units are on, and are to pay for, having been told so.
const staying = new WeakMap();
/** Whether `player` has been told of the units they have on `cityState`'s land now, as `tellOfLand` does. */
const knowsOfLand = (player, cityState) => { var _a, _b; return (_b = (_a = staying.get(player)) === null || _a === void 0 ? void 0 : _a.has(cityState)) !== null && _b !== void 0 ? _b : false; };
exports.knowsOfLand = knowsOfLand;
/**
 * `player` has units on `cityState`'s land: where that costs them anything, they pay from the end of this turn, and
 *  unless they've been told lately, the engine's event `city-state:on-land` tells them (the player, the city state, what each
 *  turn costs).
 */
const tellOfLand = (game, player, cityState) => {
    var _a;
    const last = (_a = toldOfLand.get(player)) === null || _a === void 0 ? void 0 : _a.get(cityState), turn = game.turn.value(), cost = (0, exports.landCost)(game, player, cityState);
    if (cost === 0) {
        return;
    }
    if (!staying.has(player)) {
        staying.set(player, new WeakSet());
    }
    staying.get(player).add(cityState);
    if (last !== undefined && turn - last < exports.TOLD_FOR) {
        return;
    }
    if (!toldOfLand.has(player)) {
        toldOfLand.set(player, new WeakMap());
    }
    toldOfLand.get(player).set(cityState, turn);
    game.engine.emit('city-state:on-land', player, cityState, cost);
};
exports.tellOfLand = tellOfLand;
/**
 * As `player`'s turn starts, tells them of each city state whose land they have come to pay for without a move: they've
 *  met, or made peace, or are friends no longer, or its land has grown around their units.
 */
const reviewLand = (game, player) => (0, exports.standingCityStates)(game).forEach((cityState) => {
    var _a, _b;
    const free = (0, exports.landCost)(game, player, cityState) === 0;
    if (free) {
        (_a = toldOfLand.get(player)) === null || _a === void 0 ? void 0 : _a.delete(cityState);
    }
    if (free || !(0, exports.isOnLand)(game, player, cityState)) {
        (_b = staying.get(player)) === null || _b === void 0 ? void 0 : _b.delete(cityState);
    }
    else if (!(0, exports.knowsOfLand)(player, cityState)) {
        (0, exports.tellOfLand)(game, player, cityState);
    }
});
exports.reviewLand = reviewLand;
// What `value` is once `player` has paid for ending a turn on `cityState`'s land, if they're to: once they've been told.
const afterLand = (game, player, cityState, value) => {
    const cost = (0, exports.knowsOfLand)(player, cityState)
        ? (0, exports.landCost)(game, player, cityState)
        : 0;
    return cost > 0 && (0, exports.isOnLand)(game, player, cityState)
        ? Math.max(Math.min(value, (0, exports.influenceNumber)(game, 'on-land-least', player, cityState)), value - cost)
        : value;
};
// What `value` is a turn later, on its way back to 0: down by `drift`, or up by `recovery` (`drift`, where no rule says).
const afterDrift = (game, player, cityState, value) => {
    var _a;
    const drift = () => (0, exports.influenceNumber)(game, 'drift', player, cityState);
    return value > 0
        ? Math.max(0, value - Math.max(0, drift()))
        : value < 0
            ? Math.min(0, value +
                Math.max(0, (_a = answered(game, 'recovery', player, cityState)) !== null && _a !== void 0 ? _a : drift()))
            : 0;
};
/**
 * How much `player`'s influence with `cityState` changes as their next turn starts, as things are: what ending this one on
 *  its land costs them (`chargeForLand`), then a turn's drift (`driftInfluence`).
 */
const influenceChange = (game, player, cityState) => {
    const value = (0, exports.influenceOf)(game, player, cityState);
    return (afterDrift(game, player, cityState, afterLand(game, player, cityState, value)) - value);
};
exports.influenceChange = influenceChange;
/**
 * `player` loses influence with each city state they've ended a turn on the land of (`landCost`), however many units they
 *  have there, once they've been told. It takes them no lower than `on-land-least`: a trespasser, not an enemy.
 */
const chargeForLand = (game, player) => (0, exports.standingCityStates)(game).forEach((cityState) => {
    const value = (0, exports.influenceOf)(game, player, cityState), after = afterLand(game, player, cityState, value);
    if (after !== value) {
        (0, exports.addInfluence)(game, player, cityState, after - value);
    }
});
exports.chargeForLand = chargeForLand;
/** Moves the influence `player` has with every city state a turn back towards 0. */
const driftInfluence = (game, player) => game
    .extension(Influence_1.influences)
    .entries()
    .filter((influence) => influence.player() === player && influence.value() !== 0)
    .forEach((influence) => (0, exports.changeAffairs)(game, influence.cityState(), () => influence.setValue(afterDrift(game, player, influence.cityState(), influence.value()))));
exports.driftInfluence = driftInfluence;
/** Whether `player` can send `cityState` gifts that count: they've met, and are at peace. */
const mayGive = (game, player, cityState) => (0, cityStateOf_1.isCityState)(game, cityState) &&
    (0, exports.seeksInfluence)(game, player) &&
    (0, exports.stands)(game, cityState) &&
    (0, exports.haveMet)(game, player, cityState) &&
    (0, exports.atPeaceWith)(game, player, cityState);
exports.mayGive = mayGive;
/** How many gifts `cityState` has had of `player`'s that another now would soon follow, each worth less than the last. */
const giftsLately = (game, player, cityState) => {
    var _a;
    const influence = game.extension(Influence_1.influences).between(player, cityState), turn = (_a = influence === null || influence === void 0 ? void 0 : influence.giftTurn()) !== null && _a !== void 0 ? _a : null;
    return influence !== null &&
        turn !== null &&
        game.turn.value() - turn <
            (0, exports.influenceNumber)(game, 'gift-window', player, cityState)
        ? influence.gifts()
        : 0;
};
exports.giftsLately = giftsLately;
/**
 * The gifts `player` can send `cityState`, whether or not they have the gold: those that would bring them any influence, up
 *  to the most they can have, and more than a cheaper one does. Each `gold` is what `player` pays (`GiftPrice`).
 */
const giftsFor = (game, player, cityState) => {
    if (!(0, exports.mayGive)(game, player, cityState)) {
        return [];
    }
    const lately = (0, exports.giftsLately)(game, player, cityState), room = (0, exports.mostInfluence)(game, player, cityState) -
        (0, exports.influenceOf)(game, player, cityState);
    return ([
        ...new Set(game.rules.process(GiftsOffered_1.default, player, cityState).flat()),
    ]
        .sort((a, b) => a - b)
        .map((gold) => ({
        gold: Math.round(game.rules
            .process(GiftPrice_1.default, gold, player, cityState)
            .reduce((total, value) => total * value, gold)),
        worth: Math.min(room, Math.floor(game.rules
            .process(GiftWorth_1.default, gold, lately, player, cityState)
            .reduce((total, value) => total + value, 0))),
    }))
        // Nor a dearer one that would bring no more than a cheaper.
        .filter(({ worth }, index, gifts) => { var _a, _b; return worth > ((_b = (_a = gifts[index - 1]) === null || _a === void 0 ? void 0 : _a.worth) !== null && _b !== void 0 ? _b : 0); }));
};
exports.giftsFor = giftsFor;
/** `player`'s treasury of gold, if they have one. */
const goldTreasury = (game, player) => {
    var _a;
    return (_a = game.playerTreasuries
        .getByPlayer(player)
        .find((treasury) => treasury.yield() === Gold_1.default)) !== null && _a !== void 0 ? _a : null;
};
exports.goldTreasury = goldTreasury;
/**
 * `player` sends `cityState` a gift of `gold` for the influence it's worth: `worth`, if that's given (what the player was
 *  shown). Whether it was sent. The gold is spent: in the city state's treasury, a trade could have it back.
 */
const giveGift = (game, player, cityState, gold, worth = null) => {
    const gift = (0, exports.giftsFor)(game, player, cityState).find((gift) => gift.gold === gold), treasury = (0, exports.goldTreasury)(game, player);
    if (gift === undefined ||
        treasury === null ||
        treasury.value() < gold ||
        (worth !== null && worth !== gift.worth)) {
        return false;
    }
    const lately = (0, exports.giftsLately)(game, player, cityState);
    treasury.subtract(gold);
    game
        .extension(Influence_1.influences)
        .forPair(player, cityState)
        .setGifts(lately + 1, game.turn.value());
    (0, exports.addInfluence)(game, player, cityState, gift.worth);
    return true;
};
exports.giveGift = giveGift;
const loseWithOthers = (game, player, cityState) => (0, exports.standingCityStates)(game)
    .filter((other) => other !== cityState && other !== player && (0, exports.haveMet)(game, player, other))
    .forEach((other) => (0, exports.addInfluence)(game, player, other, -(0, exports.influenceNumber)(game, 'wronged-others', player, other)));
// City states that have lost their city, each with whoever every other one has already been told took it.
const fallen = new WeakMap();
/** Whether `cityState` has lost its city, or is out of the game: not one that has yet to found it. */
const hasFallen = (game, cityState) => !(0, exports.stands)(game, cityState) &&
    (fallen.has(cityState) || !game.players.includes(cityState));
exports.hasFallen = hasFallen;
const tellOthers = (game, player, cityState) => {
    const told = fallen.get(cityState);
    if (told === null || told === void 0 ? void 0 : told.has(player)) {
        return;
    }
    told === null || told === void 0 ? void 0 : told.add(player);
    loseWithOthers(game, player, cityState);
};
/** `player` has fought `cityState`: in a war they began, that puts off its peace (`peace-after`). Nothing else changes. */
const fought = (game, player, cityState) => {
    const influence = game.extension(Influence_1.influences).between(player, cityState);
    if (influence !== null && influence.warTurn() !== null) {
        influence.setWarTurn(game.turn.value());
    }
};
exports.fought = fought;
/**
 * `player` has gone to war with `cityState`: attacked it, or broken its peace, however the rule set has them do it. Their
 *  influence with it falls, and with every other city state they've met. In a war already begun, they've only fought on
 *  (`fought`). One that fell to the attack that broke its peace has no more to do with them, but the others still know.
 */
const wrong = (game, player, cityState) => {
    if (!(0, cityStateOf_1.isCityState)(game, cityState) || !(0, exports.seeksInfluence)(game, player)) {
        return;
    }
    if ((0, exports.atWarWith)(game, player, cityState)) {
        (0, exports.fought)(game, player, cityState);
        return;
    }
    if (fallen.has(cityState)) {
        tellOthers(game, player, cityState);
        return;
    }
    const influence = game.extension(Influence_1.influences).forPair(player, cityState);
    (0, exports.changeAffairs)(game, cityState, () => {
        influence.setWarTurn(game.turn.value());
        influence.setValue(Math.min(influence.value(), (0, exports.influenceNumber)(game, 'wronged', player, cityState)));
    });
    loseWithOthers(game, player, cityState);
};
exports.wrong = wrong;
/** How many more turns of quiet `cityState` wants before it makes peace with `player`, or null when they aren't at war. */
const turnsToPeace = (game, player, cityState) => {
    var _a, _b;
    const fought = (_b = (_a = game.extension(Influence_1.influences).between(player, cityState)) === null || _a === void 0 ? void 0 : _a.warTurn()) !== null && _b !== void 0 ? _b : null;
    return fought === null
        ? null
        : Math.max(0, fought +
            (0, exports.influenceNumber)(game, 'peace-after', player, cityState) -
            game.turn.value());
};
exports.turnsToPeace = turnsToPeace;
/** The war `player` began with `cityState` is over, however that came about. */
const endWar = (game, player, cityState) => {
    if ((0, exports.atWarWith)(game, player, cityState)) {
        (0, exports.changeAffairs)(game, cityState, () => game.extension(Influence_1.influences).forPair(player, cityState).setWarTurn(null));
    }
};
exports.endWar = endWar;
/** `player` asks `cityState` to end the war they began. Whether it did (`turnsToPeace`). */
const makePeace = (game, player, cityState) => {
    if ((0, exports.turnsToPeace)(game, player, cityState) !== 0 || !(0, exports.stands)(game, cityState)) {
        return false;
    }
    (0, exports.endWar)(game, player, cityState);
    game.rules.process(PeaceMade_1.default, player, cityState);
    return true;
};
exports.makePeace = makePeace;
const drop = (game, dropped) => new Set(dropped.map((influence) => influence.cityState())).forEach((cityState) => (0, exports.changeAffairs)(game, cityState, () => game
    .extension(Influence_1.influences)
    .unregister(...dropped.filter((influence) => influence.cityState() === cityState))));
/**
 * `cityState` has lost its city: all influence with it ends. Taken by `player` without a war (from a ship, or by a
 *  Diplomat's bribe, under rules that let it be), every other city state thinks as little of it.
 */
const cityStateFell = (game, cityState, player) => {
    const wasAtWar = player !== null && (0, exports.atWarWith)(game, player, cityState);
    drop(game, game.extension(Influence_1.influences).byCityState(cityState));
    fallen.set(cityState, new Set(wasAtWar ? [player] : []));
    if (player !== null && (0, exports.seeksInfluence)(game, player)) {
        tellOthers(game, player, cityState);
    }
};
exports.cityStateFell = cityStateFell;
/** Ends the influence of players who are out of the game, and with city states that are. */
const dropDefeated = (game) => drop(game, game
    .extension(Influence_1.influences)
    .entries()
    .filter((influence) => !game.players.includes(influence.player()) ||
    !game.players.includes(influence.cityState())));
exports.dropDefeated = dropDefeated;
//# sourceMappingURL=standing.js.map