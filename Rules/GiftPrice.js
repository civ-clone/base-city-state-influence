"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GiftPrice = void 0;
const Rule_1 = require("@civ-clone/core-rule/Rule");
/**
 * What the gold of a gift listed at `gold` (`GiftsOffered`) is multiplied by for `player`, who pays that much for what the
 *  listed gift is worth (`GiftWorth`). The answers are multiplied together, and what's paid is rounded to the nearest whole
 *  number. With none, it costs what's listed. A dearer gift has to stay dearer: they're
 *  known by their prices, and offered in the listed order.
 */
class GiftPrice extends Rule_1.default {
}
exports.GiftPrice = GiftPrice;
exports.default = GiftPrice;
//# sourceMappingURL=GiftPrice.js.map