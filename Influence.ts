import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
import { defineExtension } from '@civ-clone/core-game/Extension';

/** What `player` is to `cityState`: how much influence they have with it, the gifts it's had of them, and any war. */
export class Influence extends DataObject {
  private _cityState: Player;
  private _giftTurn: number | null = null;
  private _gifts: number = 0;
  private _player: Player;
  private _value: number = 0;
  private _warTurn: number | null = null;

  constructor(player: Player, cityState: Player) {
    super();

    this._cityState = cityState;
    this._player = player;

    this.addKey('cityState', 'giftTurn', 'gifts', 'player', 'value', 'warTurn');
  }

  cityState(): Player {
    return this._cityState;
  }

  /** The turn they last sent a gift, or null if they never have. */
  giftTurn(): number | null {
    return this._giftTurn;
  }

  /** How many gifts they have sent, each soon after the last. */
  gifts(): number {
    return this._gifts;
  }

  player(): Player {
    return this._player;
  }

  /** The last of `gifts` was sent on `turn`. */
  setGifts(gifts: number, turn: number): void {
    this._gifts = gifts;
    this._giftTurn = turn;
  }

  setValue(value: number): void {
    this._value = value;
  }

  setWarTurn(turn: number | null): void {
    this._warTurn = turn;
  }

  value(): number {
    return this._value;
  }

  /** The last turn they fought it, in a war they began, or null while there is none. */
  warTurn(): number | null {
    return this._warTurn;
  }
}

const EMPTY: Influence[] = [];

export class InfluenceRegistry extends EntityRegistry<Influence> {
  constructor() {
    super(Influence);
  }

  /** What `player` is to `cityState`, or null while nothing has passed between them. */
  between(player: Player, cityState: Player): Influence | null {
    return (
      this.byCityState(cityState).find(
        (influence) => influence.player() === player
      ) ?? null
    );
  }

  byCityState(cityState: Player): Influence[] {
    return this.length === 0 ? EMPTY : this.getBy('cityState', cityState);
  }

  /** The same, made the first time it's asked for. */
  forPair(player: Player, cityState: Player): Influence {
    const existing = this.between(player, cityState);

    if (existing !== null) {
      return existing;
    }

    const influence = new Influence(player, cityState);

    this.register(influence);

    return influence;
  }
}

/** The influence each player has with each city state, saved with the game. */
export const influences = defineExtension(
  'base-city-state-influence:influence',
  {
    create: () => new InfluenceRegistry(),
    disposition: 'state',
  }
);

export default Influence;
