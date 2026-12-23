import { CityStateTypeClass } from './CityStateType';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
/**
 * What a city state is to everyone: its type, and its ally. The ally is kept, not worked out from the influence each has,
 *  as it stays the ally while another only draws level.
 */
export declare class CityStateAffairs extends DataObject {
    private _ally;
    private _cityState;
    private _type;
    constructor(cityState: Player);
    ally(): Player | null;
    cityState(): Player;
    setAlly(ally: Player | null): void;
    setType(type: CityStateTypeClass): void;
    type(): CityStateTypeClass | null;
}
export declare class CityStateAffairsRegistry extends EntityRegistry<CityStateAffairs> {
    constructor();
    byCityState(cityState: Player): CityStateAffairs | null;
    /** `cityState`'s, made the first time it's asked for. */
    forCityState(cityState: Player): CityStateAffairs;
}
/** Each city state's type and ally, saved with the game. */
export declare const cityStateAffairs: import("@civ-clone/core-game/Extension").Extension<CityStateAffairsRegistry>;
export default CityStateAffairs;
