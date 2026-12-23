"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AtPeace = void 0;
const Rule_1 = require("@civ-clone/core-rule/Rule");
/**
 * Whether `player` and `cityState` are at peace, as the rule set has peace. They are unless a rule answers `false`, but
 *  never in a war the player began (`wrong`). Only then do gifts count.
 */
class AtPeace extends Rule_1.default {
}
exports.AtPeace = AtPeace;
exports.default = AtPeace;
//# sourceMappingURL=AtPeace.js.map