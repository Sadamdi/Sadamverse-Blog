// Campaigns: three short arcs across the worlds, made of stories the packs already have. A chapter counts once its
// story has run on screen (the Event Book's "seen"), in any order; finishing an arc gives an achievement and coins.
// city-game.js shows them at the top of the Event Book, with the world of the next chapter as the only hint.
export const CAMP = [
  { id: 'stars', i: '🚀', n: 'Road to the stars', ch: [['earth', 'school trip to the pad'], ['earth', 'rocket rollout'], ['earth', 'launch countdown watch party'], ['earth', 'crew walkout fans'], ['moon', 'first steps of a rookie'], ['moon', 'earthrise selfie'], ['mars', 'first sol jitters'], ['mars', 'earth is a star']] },
  { id: 'out', i: '👽', n: 'Something is out there', ch: [['earth', 'strange light over the pad'], ['earth', 'ufo sighting'], ['earth', 'alien hunters meet'], ['earth', 'aurora rumor'], ['moon', 'rock that looks like a face'], ['moon', 'radio static song'], ['mars', 'meteorite on mars'], ['mars', 'old rover found']] },
  { id: 'home', i: '🏡', n: 'Home away from home', ch: [['earth', 'spaceport call home'], ['earth', 'moon postcards'], ['moon', 'radio from home'], ['moon', 'lunar lunch'], ['moon', 'base garden lettuce'], ['mars', 'message delay'], ['mars', 'greenhouse first tomato'], ['mars', 'cargo from home']] },
];
const WN = { earth: 'on Earth', moon: 'on the Moon', mars: 'on Mars' };
// [{ c, got, next }] where next names the world of the first chapter not seen yet ('' when the arc is done)
export const progress = seen => CAMP.map(c => { const left = c.ch.filter(([w, k]) => !seen(w, k)); return { c, got: c.ch.length - left.length, next: left.length ? WN[left[0][0]] : '' } });
