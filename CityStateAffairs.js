"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cityStateAffairs = exports.CityStateAffairsRegistry = exports.CityStateAffairs = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/**
 * What a city state is to everyone: its type, and its ally. The ally is kept, not worked out from the influence each has,
 *  as it stays the ally while another only draws level.
 */
class CityStateAffairs extends DataObject_1.DataObject {
    constructor(cityState) {
        super();
        this._ally = null;
        this._type = null;
        this._cityState = cityState;
        this.addKey('ally', 'cityState', 'type');
    }
    ally() {
        return this._ally;
    }
    cityState() {
        return this._cityState;
    }
    setAlly(ally) {
        this._ally = ally;
    }
    setType(type) {
        this._type = type;
    }
    type() {
        return this._type;
    }
}
exports.CityStateAffairs = CityStateAffairs;
class CityStateAffairsRegistry extends EntityRegistry_1.EntityRegistry {
    constructor() {
        super(CityStateAffairs);
    }
    byCityState(cityState) {
        var _a;
        return (_a = this.getBy('cityState', cityState)[0]) !== null && _a !== void 0 ? _a : null;
    }
    /** `cityState`'s, made the first time it's asked for. */
    forCityState(cityState) {
        const existing = this.byCityState(cityState);
        if (existing !== null) {
            return existing;
        }
        const affairs = new CityStateAffairs(cityState);
        this.register(affairs);
        return affairs;
    }
}
exports.CityStateAffairsRegistry = CityStateAffairsRegistry;
/** Each city state's type and ally, saved with the game. */
exports.cityStateAffairs = (0, Extension_1.defineExtension)('base-city-state-influence:affairs', {
    create: () => new CityStateAffairsRegistry(),
    disposition: 'state',
});
exports.default = CityStateAffairs;
//# sourceMappingURL=CityStateAffairs.js.map