"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MakePeace = exports.GiveGift = void 0;
const PlayerAction_1 = require("@civ-clone/core-player/PlayerAction");
/**
 * A player can send a city state a gift, offered as one action for all of them: which, and how much, whoever takes it
 *  says. Not mandatory, so a computer player isn't held up by it; its strategies send its gifts.
 */
class GiveGift extends PlayerAction_1.default {
    constructor(player) {
        super(player, null);
    }
}
exports.GiveGift = GiveGift;
/** A player can ask a city state they went to war with for peace. Which, whoever takes it says. */
class MakePeace extends PlayerAction_1.default {
    constructor(player) {
        super(player, null);
    }
}
exports.MakePeace = MakePeace;
//# sourceMappingURL=CityStateActions.js.map