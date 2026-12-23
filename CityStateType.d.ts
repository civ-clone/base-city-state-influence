/**
 * What a city state gives those it's on good terms with: Science, Gold. A class each, named by the class, as a save and
 *  the renderer's words are. What it gives is up to rules (`yieldBonus`): this core gives it no effect. Never made.
 */
export declare class CityStateType {
}
export type CityStateTypeClass = typeof CityStateType;
/** The types a game's city states can be, in the order they were registered. */
export declare class CityStateTypeRegistry {
    private _types;
    entries(): CityStateTypeClass[];
    register(...types: CityStateTypeClass[]): void;
}
/** The types a game has: an open list, which any package can add its own to. */
export declare const cityStateTypes: import("@civ-clone/core-game/Extension").Extension<CityStateTypeRegistry>;
export default CityStateType;
