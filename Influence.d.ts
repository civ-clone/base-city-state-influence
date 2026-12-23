import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
/** What `player` is to `cityState`: how much influence they have with it, the gifts it's had of them, and any war. */
export declare class Influence extends DataObject {
    private _cityState;
    private _giftTurn;
    private _gifts;
    private _player;
    private _value;
    private _warTurn;
    constructor(player: Player, cityState: Player);
    cityState(): Player;
    /** The turn they last sent a gift, or null if they never have. */
    giftTurn(): number | null;
    /** How many gifts they have sent, each soon after the last. */
    gifts(): number;
    player(): Player;
    /** The last of `gifts` was sent on `turn`. */
    setGifts(gifts: number, turn: number): void;
    setValue(value: number): void;
    setWarTurn(turn: number | null): void;
    value(): number;
    /** The last turn they fought it, in a war they began, or null while there is none. */
    warTurn(): number | null;
}
export declare class InfluenceRegistry extends EntityRegistry<Influence> {
    constructor();
    /** What `player` is to `cityState`, or null while nothing has passed between them. */
    between(player: Player, cityState: Player): Influence | null;
    byCityState(cityState: Player): Influence[];
    /** The same, made the first time it's asked for. */
    forPair(player: Player, cityState: Player): Influence;
}
/** The influence each player has with each city state, saved with the game. */
export declare const influences: import("@civ-clone/core-game/Extension").Extension<InfluenceRegistry>;
export default Influence;
