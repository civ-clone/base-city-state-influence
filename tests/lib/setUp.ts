import City from '@civ-clone/core-city/City';
import CityCreated from '@civ-clone/core-city/Rules/Created';
import Civilization from '@civ-clone/core-civilization/Civilization';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import Generator from '@civ-clone/core-world-generator/Generator';
import { Land } from '@civ-clone/core-terrain/Types';
import Player from '@civ-clone/core-player/Player';
import Terrain from '@civ-clone/core-terrain/Terrain';
import World from '@civ-clone/core-world/World';

export class Plains extends Land {}
export class Testers extends Civilization {}

class PlainsGenerator extends Generator {
  async generate(): Promise<Terrain[]> {
    return new Array(this.height() * this.width())
      .fill(0)
      .map((): Terrain => new Plains());
  }
}

/** A game on an 8 by 8 plain, with two players, which registers a city as it's founded. */
export const setUp = async (register: (game: Game) => void) => {
  const game = new Game();

  register(game);
  game.rules.register(
    new CityCreated(
      new Effect((city: City): void => game.cities.register(city))
    )
  );

  const world = await new World(
      new PlainsGenerator(8, 8),
      game.rules,
      game.landMasses
    ).build(),
    [held, free] = [1, 2].map((): Player => {
      const player = new Player(game.rules);

      player.setCivilization(new Testers(game.attributes, game.cityNames));
      game.players.register(player);

      return player;
    });

  return {
    city: (player: Player, x: number, y: number): City =>
      new City(player, world.get(x, y), `${x},${y}`, game.rules),
    free,
    game,
    held,
    world,
  };
};

export default setUp;
