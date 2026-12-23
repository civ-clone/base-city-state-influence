import { CityStateTypeClass } from './CityStateType';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
import { defineExtension } from '@civ-clone/core-game/Extension';

/**
 * What a city state is to everyone: its type, and its ally. The ally is kept, not worked out from the influence each has,
 *  as it stays the ally while another only draws level.
 */
export class CityStateAffairs extends DataObject {
  private _ally: Player | null = null;
  private _cityState: Player;
  private _type: CityStateTypeClass | null = null;

  constructor(cityState: Player) {
    super();

    this._cityState = cityState;

    this.addKey('ally', 'cityState', 'type');
  }

  ally(): Player | null {
    return this._ally;
  }

  cityState(): Player {
    return this._cityState;
  }

  setAlly(ally: Player | null): void {
    this._ally = ally;
  }

  setType(type: CityStateTypeClass): void {
    this._type = type;
  }

  type(): CityStateTypeClass | null {
    return this._type;
  }
}

export class CityStateAffairsRegistry extends EntityRegistry<CityStateAffairs> {
  constructor() {
    super(CityStateAffairs);
  }

  byCityState(cityState: Player): CityStateAffairs | null {
    return this.getBy('cityState', cityState)[0] ?? null;
  }

  /** `cityState`'s, made the first time it's asked for. */
  forCityState(cityState: Player): CityStateAffairs {
    const existing = this.byCityState(cityState);

    if (existing !== null) {
      return existing;
    }

    const affairs = new CityStateAffairs(cityState);

    this.register(affairs);

    return affairs;
  }
}

/** Each city state's type and ally, saved with the game. */
export const cityStateAffairs = defineExtension(
  'base-city-state-influence:affairs',
  {
    create: () => new CityStateAffairsRegistry(),
    disposition: 'state',
  }
);

export default CityStateAffairs;
