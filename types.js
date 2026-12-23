"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.dealTypes = exports.chooseType = exports.typeOf = void 0;
const CityStateType_1 = require("./CityStateType");
const CityStateAffairs_1 = require("./CityStateAffairs");
const CityState_1 = require("@civ-clone/base-city-state/CityState");
const bonuses_1 = require("./bonuses");
/** `cityState`'s type, or null before it's dealt one. */
const typeOf = (game, cityState) => { var _a, _b; return (_b = (_a = game.extension(CityStateAffairs_1.cityStateAffairs).byCityState(cityState)) === null || _a === void 0 ? void 0 : _a.type()) !== null && _b !== void 0 ? _b : null; };
exports.typeOf = typeOf;
/** Makes `cityState` one of `Type`: as it was picked for it, before the game starts. */
const chooseType = (game, cityState, Type) => {
    game.extension(CityStateAffairs_1.cityStateAffairs).forCityState(cityState).setType(Type);
    game.players.entries().forEach((player) => (0, bonuses_1.forgetBonuses)(game, player));
};
exports.chooseType = chooseType;
/**
 * Deals a type to each city state without one: one of those fewest have, those picked included, so each is dealt once before
 *  any is dealt twice. A game with none to deal, or no city state, draws no random number.
 */
const dealTypes = (game) => game
    .extension(CityState_1.cityStates)
    .entries()
    .map((cityState) => cityState.player())
    .filter((cityState) => (0, exports.typeOf)(game, cityState) === null)
    .forEach((cityState) => {
    const types = game.extension(CityStateType_1.cityStateTypes).entries(), dealt = game
        .extension(CityStateAffairs_1.cityStateAffairs)
        .entries()
        .map((affairs) => affairs.type()), times = (Type) => dealt.filter((other) => other === Type).length, fewest = Math.min(...types.map(times)), left = types.filter((Type) => times(Type) === fewest);
    if (left.length > 0) {
        (0, exports.chooseType)(game, cityState, left[Math.floor(game.rng() * left.length)]);
    }
});
exports.dealTypes = dealTypes;
//# sourceMappingURL=types.js.map