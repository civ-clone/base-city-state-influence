import { defineExtension } from '@civ-clone/core-game/Extension';

/**
 * What a city state gives those it's on good terms with: Science, Gold. A class each, named by the class, as a save and
 *  the renderer's words are. What it gives is up to rules (`yieldBonus`): this core gives it no effect. Never made.
 */
export class CityStateType {}

export type CityStateTypeClass = typeof CityStateType;

/** The types a game's city states can be, in the order they were registered. */
export class CityStateTypeRegistry {
  private _types: CityStateTypeClass[] = [];

  entries(): CityStateTypeClass[] {
    return [...this._types];
  }

  register(...types: CityStateTypeClass[]): void {
    types
      .filter((Type) => !this._types.includes(Type))
      .forEach((Type) => this._types.push(Type));
  }
}

/** The types a game has: an open list, which any package can add its own to. */
export const cityStateTypes = defineExtension(
  'base-city-state-influence:types',
  {
    create: () => new CityStateTypeRegistry(),
    disposition: 'classes',
  }
);

export default CityStateType;
