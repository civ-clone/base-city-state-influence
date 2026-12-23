"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.yieldBonus = exports.bonusSize = exports.bonusesOf = exports.settleBonuses = exports.forgetBonuses = void 0;
const standing_1 = require("./standing");
const BonusGrowth_1 = require("./Rules/BonusGrowth");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Palace_1 = require("@civ-clone/base-city-improvement-palace/Palace");
const Priority_1 = require("@civ-clone/core-rule/Priority");
const YieldModifier_1 = require("@civ-clone/core-city/Rules/YieldModifier");
const CityStateAffairs_1 = require("./CityStateAffairs");
const CityState_1 = require("@civ-clone/base-city-state/CityState");
// Kept for each game, and worked out when first asked for: yields are asked for very often.
const kept = new WeakMap();
const bonusesIn = (game) => {
    let bonuses = kept.get(game);
    if (bonuses === undefined) {
        bonuses = { given: new Map(), offered: new Map(), settled: new Map() };
        kept.set(game, bonuses);
    }
    return bonuses;
};
/** What city states give `player` is worked out again when it's next asked for: their standing with one changed. */
const forgetBonuses = (game, player) => {
    bonusesIn(game).given.delete(player);
};
exports.forgetBonuses = forgetBonuses;
/**
 * As `forgetBonuses`, and so is which of their cities get it. Those are kept for a turn, so that a bonus doesn't move, and
 *  set off disorder, part-way through one, unless one of the cities is lost, or the game is loaded.
 */
const settleBonuses = (game, player) => {
    (0, exports.forgetBonuses)(game, player);
    bonusesIn(game).settled.delete(player);
};
exports.settleBonuses = settleBonuses;
const settledFor = (game, player) => {
    var _a, _b;
    const { settled } = bonusesIn(game), known = settled.get(player);
    if (known !== undefined &&
        known.largest.every((city) => !city.destroyed() && city.player() === player)) {
        return known;
    }
    const size = (city) => { var _a, _b; return (_b = (_a = game.cityGrowth.getBy('city', city)[0]) === null || _a === void 0 ? void 0 : _a.size()) !== null && _b !== void 0 ? _b : 0; }, largest = game.cities
        .getByPlayer(player)
        .filter((city) => !city.destroyed())
        .map((city) => ({ city, size: size(city) }))
        .sort((a, b) => b.size - a.size)
        .map(({ city }) => city), now = {
        capital: (_b = (_a = largest.find((city) => game.cityImprovements
            .getByCity(city)
            .some((improvement) => improvement instanceof Palace_1.default))) !== null && _a !== void 0 ? _a : largest[0]) !== null && _b !== void 0 ? _b : null,
        largest,
    };
    settled.set(player, now);
    return now;
};
const givenTo = (game, player) => {
    const { given } = bonusesIn(game), known = given.get(player);
    if (known !== undefined) {
        return known;
    }
    const affairs = game.extension(CityStateAffairs_1.cityStateAffairs), now = {
        growth: game.rules
            .process(BonusGrowth_1.default, player)
            .reduce((total, value) => total + value, 0),
        given: (0, standing_1.standingCityStates)(game).flatMap((cityState) => {
            var _a, _b;
            const Type = (_b = (_a = affairs.byCityState(cityState)) === null || _a === void 0 ? void 0 : _a.type()) !== null && _b !== void 0 ? _b : null, standing = (0, standing_1.standingWith)(game, player, cityState);
            return Type === null || standing === 'none' ? [] : [{ Type, standing }];
        }),
    };
    given.set(player, now);
    return now;
};
/** What a type gives in this game (`yieldBonus`), as registered: nothing for one whose effect isn't a yield. */
const bonusesOf = (game, Type) => { var _a; return [...((_a = bonusesIn(game).offered.get(Type)) !== null && _a !== void 0 ? _a : [])]; };
exports.bonusesOf = bonusesOf;
/** How much of `bonus` `player` gets in each city, at `standing`, with what they know now. */
const bonusSize = (game, player, bonus, standing) => Math.floor(bonus[standing] * (1 + givenTo(game, player).growth));
exports.bonusSize = bonusSize;
const getsIt = ({ cities }, standing, city, { capital, largest }) => {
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
const yieldBonus = (game, Type, YieldType, given, id = `${Type.name}/${YieldType.name}`) => {
    var _a;
    const bonus = { YieldType, ...given }, { offered } = bonusesIn(game), amount = (city) => givenTo(game, city.player())
        .given.filter((from) => from.Type === Type &&
        getsIt(bonus, from.standing, city, settledFor(game, city.player())))
        .reduce((total, { standing }) => total +
        (0, exports.bonusSize)(game, city.player(), bonus, standing), 0);
    offered.set(Type, [...((_a = offered.get(Type)) !== null && _a !== void 0 ? _a : []), bonus]);
    return [
        new YieldModifier_1.default(`base-city-state-influence:city/yield-modifier/${id}`, new Priority_1.default(4500), new Criterion_1.default((city) => game.extension(CityState_1.cityStates).length > 0 &&
            givenTo(game, city.player()).given.some((from) => from.Type === Type) &&
            amount(city) > 0), new Effect_1.default((city) => new YieldType(amount(city), Type.name))),
    ];
};
exports.yieldBonus = yieldBonus;
exports.default = exports.yieldBonus;
//# sourceMappingURL=bonuses.js.map