"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.influences = exports.InfluenceRegistry = exports.Influence = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/** What `player` is to `cityState`: how much influence they have with it, the gifts it's had of them, and any war. */
class Influence extends DataObject_1.DataObject {
    constructor(player, cityState) {
        super();
        this._giftTurn = null;
        this._gifts = 0;
        this._value = 0;
        this._warTurn = null;
        this._cityState = cityState;
        this._player = player;
        this.addKey('cityState', 'giftTurn', 'gifts', 'player', 'value', 'warTurn');
    }
    cityState() {
        return this._cityState;
    }
    /** The turn they last sent a gift, or null if they never have. */
    giftTurn() {
        return this._giftTurn;
    }
    /** How many gifts they have sent, each soon after the last. */
    gifts() {
        return this._gifts;
    }
    player() {
        return this._player;
    }
    /** The last of `gifts` was sent on `turn`. */
    setGifts(gifts, turn) {
        this._gifts = gifts;
        this._giftTurn = turn;
    }
    setValue(value) {
        this._value = value;
    }
    setWarTurn(turn) {
        this._warTurn = turn;
    }
    value() {
        return this._value;
    }
    /** The last turn they fought it, in a war they began, or null while there is none. */
    warTurn() {
        return this._warTurn;
    }
}
exports.Influence = Influence;
const EMPTY = [];
class InfluenceRegistry extends EntityRegistry_1.EntityRegistry {
    constructor() {
        super(Influence);
    }
    /** What `player` is to `cityState`, or null while nothing has passed between them. */
    between(player, cityState) {
        var _a;
        return ((_a = this.byCityState(cityState).find((influence) => influence.player() === player)) !== null && _a !== void 0 ? _a : null);
    }
    byCityState(cityState) {
        return this.length === 0 ? EMPTY : this.getBy('cityState', cityState);
    }
    /** The same, made the first time it's asked for. */
    forPair(player, cityState) {
        const existing = this.between(player, cityState);
        if (existing !== null) {
            return existing;
        }
        const influence = new Influence(player, cityState);
        this.register(influence);
        return influence;
    }
}
exports.InfluenceRegistry = InfluenceRegistry;
/** The influence each player has with each city state, saved with the game. */
exports.influences = (0, Extension_1.defineExtension)('base-city-state-influence:influence', {
    create: () => new InfluenceRegistry(),
    disposition: 'state',
});
exports.default = Influence;
//# sourceMappingURL=Influence.js.map