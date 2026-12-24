"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerCityStateInfluence = exports.influenceRuleIds = void 0;
const CityStateActions_1 = require("./PlayerActions/CityStateActions");
const standing_1 = require("./standing");
const Action_1 = require("@civ-clone/core-player/Rules/Action");
const CityStateAffairs_1 = require("./CityStateAffairs");
const Contact_1 = require("@civ-clone/base-diplomacy-interaction-contact/Contact");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Influence_1 = require("./Influence");
const Created_1 = require("@civ-clone/core-diplomacy/Rules/Interaction/Created");
const Lost_1 = require("@civ-clone/core-city/Rules/Lost");
const Low_1 = require("@civ-clone/core-rule/Priorities/Low");
const Spawn_1 = require("@civ-clone/core-player/Rules/Spawn");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
const CityState_1 = require("@civ-clone/base-city-state/CityState");
const types_1 = require("./types");
const presents_1 = require("./presents");
const cityStateOf_1 = require("@civ-clone/base-city-state/cityStateOf");
const bonuses_1 = require("./bonuses");
/** The ids of the rules `registerCityStateInfluence` adds. */
exports.influenceRuleIds = {
    actions: 'base-city-state-influence:player/action/city-states',
    fell: 'base-city-state-influence:city/lost/city-state-fell',
    met: 'base-city-state-influence:interaction/created/met-city-state',
    spawn: 'base-city-state-influence:player/spawn/deal-type',
    turn: 'base-city-state-influence:player/turn-start/influence',
};
// Games given the rules, so that two add-ons can each ask.
const registered = new WeakSet();
/**
 * What `game` needs for its city states to have friends and allies, once however many times it is asked:
 *
 * - each city state is dealt a type as it starts, or as the game is loaded where it was saved before there were types;
 * - as a player's turn starts, they pay for having ended the last on a city state's land (`OnLand`), their influence
 *   drifts back towards 0, and which of their cities get what they're given is
 *   settled. That is after everything else that happens as a turn starts, so what those cities make then is by what was
 *   settled the turn before;
 * - a city state that loses its city, and a player who is out of the game, end the influence between them and others;
 * - a player whose units are on a city state's land as their turn starts is told what that costs, before it costs
 *   them anything (`reviewLand`), if a rule set hasn't had them told as they got there (`tellOfLand`);
 * - a player who meets a city state is given what the rules say (`Rules/Present`), and is told of, with that, by the
 *   engine's event `city-state:met`;
 * - a player can send gifts, and ask for peace, while there is a city state to take them.
 *
 * The numbers are left to rules (`InfluenceNumber`, `GiftWorth`, `GiftsOffered`, `BonusGrowth`), as is what peace is
 *  (`AtPeace`, `PeaceMade`): with none, no one gains any influence. With no city state in the game, none of it changes
 *  anything.
 */
const registerCityStateInfluence = (game) => {
    if (registered.has(game)) {
        return;
    }
    registered.add(game);
    const hasAny = () => new Criterion_1.default(() => game.extension(CityState_1.cityStates).length > 0), metCityStates = (player) => (0, standing_1.standingCityStates)(game).filter((cityState) => (0, standing_1.haveMet)(game, player, cityState));
    game.classes.register(CityStateAffairs_1.default, Influence_1.default);
    game.engine.on('game:loaded', () => (0, types_1.dealTypes)(game));
    game.rules.register(new Spawn_1.default(exports.influenceRuleIds.spawn, new Low_1.default(), hasAny(), new Effect_1.default(() => (0, types_1.dealTypes)(game))), new TurnStart_1.default(exports.influenceRuleIds.turn, new Low_1.default(), hasAny(), new Effect_1.default((player) => {
        (0, standing_1.dropDefeated)(game);
        if (!(0, standing_1.seeksInfluence)(game, player)) {
            return;
        }
        // By how they stood as the turn ended, so before it fades.
        (0, standing_1.chargeForLand)(game, player);
        (0, standing_1.driftInfluence)(game, player);
        (0, standing_1.reviewLand)(game, player);
        (0, bonuses_1.settleBonuses)(game, player);
    })), new Lost_1.default(exports.influenceRuleIds.fell, hasAny(), new Criterion_1.default((city, loser) => (0, cityStateOf_1.isCityState)(game, loser)), new Effect_1.default((city, loser, by) => (0, standing_1.cityStateFell)(game, loser, by))), new Created_1.default(exports.influenceRuleIds.met, hasAny(), new Criterion_1.default((interaction) => interaction instanceof Contact_1.default), new Effect_1.default((interaction) => {
        const players = interaction.players(), cityState = players.find((player) => (0, cityStateOf_1.isCityState)(game, player)), player = players.find((player) => (0, standing_1.seeksInfluence)(game, player));
        if (cityState !== undefined && player !== undefined) {
            const presents = (0, presents_1.handOverPresents)(game, 'met', player, cityState);
            game.engine.emit('city-state:met', player, cityState, presents);
            (0, presents_1.tellOfPresents)(game, 'met', player, cityState, presents);
        }
    })), new Action_1.default(exports.influenceRuleIds.actions, hasAny(), new Effect_1.default((player) => {
        if (!(0, standing_1.seeksInfluence)(game, player)) {
            return [];
        }
        const met = metCityStates(player);
        return [
            ...(met.some((cityState) => (0, standing_1.mayGive)(game, player, cityState))
                ? [new CityStateActions_1.GiveGift(player)]
                : []),
            ...(met.some((cityState) => (0, standing_1.turnsToPeace)(game, player, cityState) === 0)
                ? [new CityStateActions_1.MakePeace(player)]
                : []),
        ];
    })));
};
exports.registerCityStateInfluence = registerCityStateInfluence;
exports.default = exports.registerCityStateInfluence;
//# sourceMappingURL=registerCityStateInfluence.js.map