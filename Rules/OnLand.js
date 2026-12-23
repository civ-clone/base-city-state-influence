"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OnLand = void 0;
const Rule_1 = require("@civ-clone/core-rule/Rule");
/**
 * Whether `player` has a unit on `cityState`'s land, as the rule set has land. They have when any rule answers `true`. A turn
 *  that ends so costs them influence (`landCost`).
 */
class OnLand extends Rule_1.default {
}
exports.OnLand = OnLand;
exports.default = OnLand;
//# sourceMappingURL=OnLand.js.map