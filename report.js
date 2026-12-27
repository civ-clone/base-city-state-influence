"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cityStateById = exports.cityStateReport = void 0;
const standing_1 = require("./standing");
const bonuses_1 = require("./bonuses");
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const types_1 = require("./types");
const civilizationOf = (player) => (0, DataObject_1.typeNameOf)(player.civilization().sourceClass());
/** Every city state `player` has met that still stands. Rivals' influence isn't told, nor is an ally they haven't met. */
const cityStateReport = (game, player) => !(0, standing_1.seeksInfluence)(game, player)
    ? []
    : (0, standing_1.standingCityStates)(game)
        .filter((cityState) => (0, standing_1.haveMet)(game, player, cityState))
        .map((cityState) => {
        const Type = (0, types_1.typeOf)(game, cityState), ally = (0, standing_1.allyOf)(game, cityState), most = (0, standing_1.mostInfluence)(game, player, cityState);
        return {
            id: cityState.id(),
            civilization: civilizationOf(cityState),
            type: Type === null ? null : Type.name,
            influence: (0, standing_1.influenceOf)(game, player, cityState),
            change: (0, standing_1.influenceChange)(game, player, cityState),
            standing: (0, standing_1.standingWith)(game, player, cityState),
            friendAt: (0, standing_1.influenceNumber)(game, 'friend', player, cityState),
            allyAt: (0, standing_1.influenceNumber)(game, 'ally', player, cityState),
            most: Number.isFinite(most) ? most : null,
            landCost: (0, standing_1.landCost)(game, player, cityState),
            onLand: (0, standing_1.isOnLand)(game, player, cityState),
            ally: ally === null
                ? null
                : {
                    own: ally === player,
                    civilization: ally === player || (0, standing_1.haveMet)(game, player, ally)
                        ? civilizationOf(ally)
                        : null,
                },
            bonuses: Type === null
                ? []
                : (0, bonuses_1.bonusesOf)(game, Type).map((bonus) => {
                    const at = (standing) => ({
                        amount: (0, bonuses_1.bonusSize)(game, player, bonus, standing),
                        cities: bonus.cities.kind === 'capital'
                            ? null
                            : bonus.cities[standing],
                    });
                    return {
                        yield: bonus.YieldType.name,
                        friend: at('friend'),
                        ally: at('ally'),
                    };
                }),
            gifts: (0, standing_1.giftsFor)(game, player, cityState),
            peaceIn: (0, standing_1.turnsToPeace)(game, player, cityState),
        };
    });
exports.cityStateReport = cityStateReport;
/** The city state with player id `id`, among those `player` has met. */
const cityStateById = (game, player, id) => {
    var _a;
    return (_a = (0, standing_1.standingCityStates)(game).find((cityState) => cityState.id() === id && (0, standing_1.haveMet)(game, player, cityState))) !== null && _a !== void 0 ? _a : null;
};
exports.cityStateById = cityStateById;
exports.default = exports.cityStateReport;
//# sourceMappingURL=report.js.map