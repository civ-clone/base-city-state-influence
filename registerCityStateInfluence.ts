import { GiveGift, MakePeace } from './PlayerActions/CityStateActions';
import {
  chargeForLand,
  cityStateFell,
  driftInfluence,
  dropDefeated,
  reviewLand,
  haveMet,
  mayGive,
  seeksInfluence,
  standingCityStates,
  turnsToPeace,
} from './standing';
import Action from '@civ-clone/core-player/Rules/Action';
import City from '@civ-clone/core-city/City';
import CityStateAffairs from './CityStateAffairs';
import Contact from '@civ-clone/base-diplomacy-interaction-contact/Contact';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import Influence from './Influence';
import Interaction from '@civ-clone/core-diplomacy/Interaction';
import InteractionCreated from '@civ-clone/core-diplomacy/Rules/Interaction/Created';
import Lost from '@civ-clone/core-city/Rules/Lost';
import Low from '@civ-clone/core-rule/Priorities/Low';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Spawn from '@civ-clone/core-player/Rules/Spawn';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { cityStates } from '@civ-clone/base-city-state/CityState';
import { dealTypes } from './types';
import { handOverPresents, tellOfPresents } from './presents';
import { isCityState } from '@civ-clone/base-city-state/cityStateOf';
import { settleBonuses } from './bonuses';

/** The ids of the rules `registerCityStateInfluence` adds. */
export const influenceRuleIds = {
  actions: 'base-city-state-influence:player/action/city-states',
  fell: 'base-city-state-influence:city/lost/city-state-fell',
  met: 'base-city-state-influence:interaction/created/met-city-state',
  spawn: 'base-city-state-influence:player/spawn/deal-type',
  turn: 'base-city-state-influence:player/turn-start/influence',
} as const;

// Games given the rules, so that two add-ons can each ask.
const registered: WeakSet<Game> = new WeakSet();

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
export const registerCityStateInfluence = (game: Game): void => {
  if (registered.has(game)) {
    return;
  }

  registered.add(game);

  const hasAny = (): Criterion<any[]> =>
      new Criterion((): boolean => game.extension(cityStates).length > 0),
    metCityStates = (player: Player): Player[] =>
      standingCityStates(game).filter((cityState) =>
        haveMet(game, player, cityState)
      );

  game.classes.register(CityStateAffairs, Influence);
  game.engine.on('game:loaded', (): void => dealTypes(game));

  game.rules.register(
    new Spawn(
      influenceRuleIds.spawn,
      new Low(),
      hasAny(),
      new Effect((): void => dealTypes(game))
    ),
    new TurnStart(
      influenceRuleIds.turn,
      new Low(),
      hasAny(),
      new Effect((player: Player): void => {
        dropDefeated(game);

        if (!seeksInfluence(game, player)) {
          return;
        }

        // By how they stood as the turn ended, so before it fades.
        chargeForLand(game, player);
        driftInfluence(game, player);
        reviewLand(game, player);
        settleBonuses(game, player);
      })
    ),
    new Lost(
      influenceRuleIds.fell,
      hasAny(),
      new Criterion((city: City, loser: Player): boolean =>
        isCityState(game, loser)
      ),
      new Effect((city: City, loser: Player, by: Player | null): void =>
        cityStateFell(game, loser, by)
      )
    ),
    new InteractionCreated(
      influenceRuleIds.met,
      hasAny(),
      new Criterion(
        (interaction: Interaction): boolean => interaction instanceof Contact
      ),
      new Effect((interaction: Interaction): void => {
        const players = interaction.players(),
          cityState = players.find((player) => isCityState(game, player)),
          player = players.find((player) => seeksInfluence(game, player));

        if (cityState !== undefined && player !== undefined) {
          const presents = handOverPresents(game, 'met', player, cityState);

          game.engine.emit('city-state:met', player, cityState, presents);
          tellOfPresents(game, 'met', player, cityState, presents);
        }
      })
    ),
    new Action(
      influenceRuleIds.actions,
      hasAny(),
      new Effect((player: Player): PlayerAction[] => {
        if (!seeksInfluence(game, player)) {
          return [];
        }

        const met = metCityStates(player);

        return [
          ...(met.some((cityState) => mayGive(game, player, cityState))
            ? [new GiveGift(player)]
            : []),
          ...(met.some(
            (cityState) => turnsToPeace(game, player, cityState) === 0
          )
            ? [new MakePeace(player)]
            : []),
        ];
      })
    )
  );
};

export default registerCityStateInfluence;
