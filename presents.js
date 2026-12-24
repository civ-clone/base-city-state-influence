"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.givePresents = exports.tellOfPresents = exports.handOverPresents = exports.metEarlier = exports.goldPresent = void 0;
const standing_1 = require("./standing");
const Contact_1 = require("@civ-clone/base-diplomacy-interaction-contact/Contact");
const Present_1 = require("./Rules/Present");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const cityStateOf_1 = require("@civ-clone/base-city-state/cityStateOf");
/** A present of `amount` gold, or null when `player` has no treasury to put it in. It isn't taken from the city state's. */
const goldPresent = (game, player, amount) => {
    const treasury = (0, standing_1.goldTreasury)(game, player);
    return treasury === null || !(amount > 0)
        ? null
        : { kind: 'Gold', amount, give: () => treasury.add(amount) };
};
exports.goldPresent = goldPresent;
/**
 * How many others had met `cityState` before `player`: 0 when they're the first. Those since out of the game count, and other
 *  city states and the Barbarians don't.
 */
const metEarlier = (game, player, cityState) => new Set(game.interactions
    .getByPlayer(cityState)
    .filter((interaction) => interaction instanceof Contact_1.default)
    .flatMap((interaction) => interaction.players())
    .filter((other) => other !== player &&
    other !== cityState &&
    !(0, isBarbarian_1.default)(other) &&
    !(0, cityStateOf_1.isCityState)(game, other))).size;
exports.metEarlier = metEarlier;
/** Hands over what `givePresents` does, and answers with it, for a caller with something to tell of first. */
const handOverPresents = (game, occasion, player, cityState) => {
    if (!(0, standing_1.seeksInfluence)(game, player) || (0, standing_1.hasFallen)(game, cityState)) {
        return [];
    }
    const presents = game.rules
        .process(Present_1.default, occasion, player, cityState)
        .filter((present) => present !== null);
    presents.forEach((present) => present.give());
    return presents;
};
exports.handOverPresents = handOverPresents;
/** Tells of `presents`, each with the engine's event `city-state:present`: the player, the city state, the occasion and it. */
const tellOfPresents = (game, occasion, player, cityState, presents) => presents.forEach((present) => {
    game.engine.emit('city-state:present', player, cityState, occasion, present);
});
exports.tellOfPresents = tellOfPresents;
/**
 * `cityState` gives `player` what the rules say it does on `occasion` (`Rules/Present`), tells of it (`tellOfPresents`), and
 *  answers with it. One that has fallen gives nothing.
 */
const givePresents = (game, occasion, player, cityState) => {
    const presents = (0, exports.handOverPresents)(game, occasion, player, cityState);
    (0, exports.tellOfPresents)(game, occasion, player, cityState, presents);
    return presents;
};
exports.givePresents = givePresents;
//# sourceMappingURL=presents.js.map