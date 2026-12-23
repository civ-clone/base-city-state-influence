"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cityStateTypes = exports.CityStateTypeRegistry = exports.CityStateType = void 0;
const Extension_1 = require("@civ-clone/core-game/Extension");
/**
 * What a city state gives those it's on good terms with: Science, Gold. A class each, named by the class, as a save and
 *  the renderer's words are. What it gives is up to rules (`yieldBonus`): this core gives it no effect. Never made.
 */
class CityStateType {
}
exports.CityStateType = CityStateType;
/** The types a game's city states can be, in the order they were registered. */
class CityStateTypeRegistry {
    constructor() {
        this._types = [];
    }
    entries() {
        return [...this._types];
    }
    register(...types) {
        types
            .filter((Type) => !this._types.includes(Type))
            .forEach((Type) => this._types.push(Type));
    }
}
exports.CityStateTypeRegistry = CityStateTypeRegistry;
/** The types a game has: an open list, which any package can add its own to. */
exports.cityStateTypes = (0, Extension_1.defineExtension)('base-city-state-influence:types', {
    create: () => new CityStateTypeRegistry(),
    disposition: 'classes',
});
exports.default = CityStateType;
//# sourceMappingURL=CityStateType.js.map