# base-city-state-influence

Friends and allies for [city states](https://github.com/civ-clone/base-city-state). It holds no numbers: an add-on
gives them as rules.

- `registerCityStateInfluence(game)` gives a game the rules. With no city state in the game they change nothing, draw no
  random number, and nothing is saved.
- **Influence.** Each player who isn't a city state or the Barbarians has an influence with each city state, which drifts
  back to 0. Enough makes them its friend; the one with most, if that's enough, is its ally (`standingWith`, `allyOf`). On a
  tie the present ally stays.
- **Gifts.** `giveGift(game, player, cityState, gold)` spends gold on a city state they've met and are at peace with.
  `GiftPrice` rules multiply what a player pays for each, for the same worth.
- **Presents.** What a city state gives back. A rule answers what it gives a player on an occasion (`Rules/Present`):
  gold, with `goldPresent`, or anything else, with a `kind` to name it by and a `give` that hands it over. The one occasion
  here is `met`, as they meet; a package with another calls `givePresents(game, occasion, player, cityState)`.
  `metEarlier` says how many met the city state before them. With no rule, nothing is given.
- **Land.** A rule set or an add-on says whose units are on a city state's land (`OnLand`). Each turn that ends so costs
  `on-land` influence, down to `on-land-least`, unless they're its friend or at war with it. With no such rule, no one pays.
- **War.** A rule set says what peace is (`AtPeace`), calls `wrong(game, player, cityState)` when a player attacks one
  and `fought` for each battle after that, and makes the peace when one agrees to it (`PeaceMade`). It calls `endWar` for a
  peace made any other way. `makePeace` asks for it, once they've stopped fighting for
  `peace-after` turns.
- **The numbers** are rules whose answers are added up, so a package can move one without taking its rule's place:
  `InfluenceNumber` (what a friend and an ally need, how fast influence fades, and so on), `GiftsOffered`, `GiftWorth` and
  `BonusGrowth`. There's no limit to influence unless one sets it (`most`). `influenceChange` says what a turn will change.
- **Events.** `city-state:met` (the player, the city state, what it gave them), `city-state:present` (the player, the city
  state, the occasion, the present), `city-state:standing-changed` (the player, the city state,
  their standing now and before, and its ally), and `city-state:on-land` (the player, the city state, what each turn there
  costs), which a rule set asks for with `tellOfLand` as a unit gets there. No one pays before they've been told.
- `cityStateReport(game, player)` is what a player may be told of each they've met, as plain data.

## Adding a type

`game.extension(cityStateTypes)` is an open list. Each city state is dealt a type from it, each once before any twice,
unless one is picked for it (`chooseType`). A package adds its own with:

```ts
class CultureCityState extends CityStateType {}

game.classes.register(CultureCityState);
game.extension(cityStateTypes).register(CultureCityState);
game.rules.register(
  ...yieldBonus(game, CultureCityState, Culture, {
    friend: 1,
    ally: 3,
    cities: { kind: 'largest', friend: 2, ally: 4 },
  })
);
```

`yieldBonus` is for a type that gives a yield, in the capital or in the largest cities. It's added once improvements and
Wonders have added their shares. A type that gives something else registers rules of its own, by `standingWith` and
`typeOf`.
