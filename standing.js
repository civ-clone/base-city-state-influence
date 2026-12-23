"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.dropDefeated = exports.cityStateFell = exports.makePeace = exports.turnsToPeace = exports.wrong = exports.giveGift = exports.goldTreasury = exports.giftsFor = exports.giftsLately = exports.mayGive = exports.driftInfluence = exports.addInfluence = exports.changeAffairs = exports.atPeaceWith = exports.atWarWith = exports.standingWith = exports.allyOf = exports.influenceOf = exports.haveMet = exports.seeksInfluence = exports.standingCityStates = exports.stands = exports.influenceNumber = void 0;
const CityStateAffairs_1 = require("./CityStateAffairs");
const Influence_1 = require("./Influence");
const InfluenceNumber_1 = require("./Rules/InfluenceNumber");
const AtPeace_1 = require("./Rules/AtPeace");
const Contact_1 = require("@civ-clone/base-diplomacy-interaction-contact/Contact");
const GiftWorth_1 = require("./Rules/GiftWorth");
const GiftsOffered_1 = require("./Rules/GiftsOffered");
const Gold_1 = require("@civ-clone/base-city-yield-gold/Gold");
const PeaceMade_1 = require("./Rules/PeaceMade");
const CityState_1 = require("@civ-clone/base-city-state/CityState");
const bonuses_1 = require("./bonuses");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const cityStateOf_1 = require("@civ-clone/base-city-state/cityStateOf");
/** One of the numbers influence works by, for `player` and `cityState` (`InfluenceNumber`). */
const influenceNumber = (game, name, player, cityState) => game.rules
    .process(InfluenceNumber_1.default, name, player, cityState)
    .reduce((total, value) => total + value, 0);
exports.influenceNumber = influenceNumber;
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
/** Gives `player` `amount` more influence with `cityState`, or less, up to the most they can have. */
const addInfluence = (game, player, cityState, amount) => (0, exports.changeAffairs)(game, cityState, () => {
    const influence = game.extension(Influence_1.influences).forPair(player, cityState);
    influence.setValue(Math.min(influence.value() + amount, Math.max(influence.value(), (0, exports.influenceNumber)(game, 'most', player, cityState))));
});
exports.addInfluence = addInfluence;
/** Moves the influence `player` has with every city state a turn back towards 0. */
const driftInfluence = (game, player) => game
    .extension(Influence_1.influences)
    .entries()
    .filter((influence) => influence.player() === player && influence.value() !== 0)
    .forEach((influence) => {
    const drift = Math.max(0, (0, exports.influenceNumber)(game, 'drift', player, influence.cityState())), value = influence.value();
    (0, exports.changeAffairs)(game, influence.cityState(), () => influence.setValue(Math.sign(value) * Math.max(0, Math.abs(value) - drift)));
});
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
/** The gifts `player` can send `cityState`, whether or not they have the gold: none while no gift counts. */
const giftsFor = (game, player, cityState) => {
    if (!(0, exports.mayGive)(game, player, cityState)) {
        return [];
    }
    const lately = (0, exports.giftsLately)(game, player, cityState);
    return [
        ...new Set(game.rules.process(GiftsOffered_1.default, player, cityState).flat()),
    ]
        .sort((a, b) => a - b)
        .map((gold) => ({
        gold,
        worth: Math.floor(game.rules
            .process(GiftWorth_1.default, gold, lately, player, cityState)
            .reduce((total, value) => total + value, 0)),
    }));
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
 * `player` sends `cityState` a gift of `gold`, which goes to its treasury, for the influence it's worth: `worth`, if
 *  that's given (what the player was shown). Whether it was sent.
 */
const giveGift = (game, player, cityState, gold, worth = null) => {
    var _a;
    const gift = (0, exports.giftsFor)(game, player, cityState).find((gift) => gift.gold === gold), treasury = (0, exports.goldTreasury)(game, player);
    if (gift === undefined ||
        treasury === null ||
        treasury.value() < gold ||
        (worth !== null && worth !== gift.worth)) {
        return false;
    }
    const lately = (0, exports.giftsLately)(game, player, cityState);
    treasury.subtract(gold);
    (_a = (0, exports.goldTreasury)(game, cityState)) === null || _a === void 0 ? void 0 : _a.add(gold);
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
/**
 * `player` has gone to war with `cityState`: attacked it, or broken its peace, however the rule set has them do it. Their
 *  influence with it falls, and with every other city state they've met; in a war already begun, it's only noted that
 *  they fought on this turn, as it makes no peace until they've stopped (`peace-after`).
 */
const wrong = (game, player, cityState) => {
    if (!(0, cityStateOf_1.isCityState)(game, cityState) || !(0, exports.seeksInfluence)(game, player)) {
        return;
    }
    const influence = game.extension(Influence_1.influences).forPair(player, cityState), isNew = influence.warTurn() === null;
    if (!isNew) {
        influence.setWarTurn(game.turn.value());
        return;
    }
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
/** `player` asks `cityState` to end the war they began. Whether it did (`turnsToPeace`). */
const makePeace = (game, player, cityState) => {
    if ((0, exports.turnsToPeace)(game, player, cityState) !== 0 || !(0, exports.stands)(game, cityState)) {
        return false;
    }
    (0, exports.changeAffairs)(game, cityState, () => game.extension(Influence_1.influences).forPair(player, cityState).setWarTurn(null));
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
    if (player !== null && !wasAtWar && (0, exports.seeksInfluence)(game, player)) {
        loseWithOthers(game, player, cityState);
    }
};
exports.cityStateFell = cityStateFell;
/** Ends the influence of players who are out of the game. */
const dropDefeated = (game) => drop(game, game
    .extension(Influence_1.influences)
    .entries()
    .filter((influence) => !game.players.includes(influence.player())));
exports.dropDefeated = dropDefeated;
//# sourceMappingURL=standing.js.map