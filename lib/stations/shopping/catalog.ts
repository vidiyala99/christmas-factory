import type { Like } from '../../types';

type CatalogEntry = [id: string, title: string, price: number];
const groups: Record<Like, { shop: string; gifts: CatalogEntry[] }> = {
  Books: { shop: 'Local bookstore', gifts: [
    ['bookmark', 'Illustrated bookmark', 4],
    ['paperback', 'Used paperback', 6],
    ['book-light', 'Clip-on book light', 8],
    ['reading-journal', 'Reading journal', 14],
  ] },
  Cooking: { shop: 'Kitchenware shop', gifts: [
    ['spatula', 'Silicone spatula', 4],
    ['recipe-cards', 'Recipe cards', 5],
    ['measuring-spoons', 'Measuring spoons', 7],
    ['oven-mitts', 'Pair of oven mitts', 12],
  ] },
  Games: { shop: 'Local game shop', gifts: [
    ['dice', 'Colorful dice set', 5],
    ['playing-cards', 'Deck of playing cards', 5],
    ['brain-teaser', 'Pocket brain teaser', 8],
    ['travel-game', 'Travel card game', 12],
  ] },
  Tech: { shop: 'Electronics shop', gifts: [
    ['cable-ties', 'Reusable cable ties', 4],
    ['screen-cloth', 'Microfiber screen cloths', 5],
    ['phone-stand', 'Folding phone stand', 8],
    ['cable-organizer', 'Travel cable organizer', 13],
  ] },
  Music: { shop: 'Local music shop', gifts: [
    ['music-stickers', 'Music note stickers', 3],
    ['instrument-cloth', 'Instrument cleaning cloth', 5],
    ['used-cd', 'Used album on CD', 7],
    ['record-brush', 'Vinyl record cleaning brush', 14],
  ] },
  Outdoors: { shop: 'Outdoor supply shop', gifts: [
    ['whistle', 'Trail whistle', 4],
    ['trail-notebook', 'Pocket trail notebook', 5],
    ['hand-warmers', 'Reusable hand warmers', 9],
    ['daypack-cover', 'Daypack rain cover', 14],
  ] },
  Art: { shop: 'Art supply shop', gifts: [
    ['pencils', 'Sketching pencils', 5],
    ['sketchbook', 'Pocket sketchbook', 6],
    ['brush-pens', 'Brush pen set', 8],
    ['watercolors', 'Pocket watercolor set', 15],
  ] },
  'Cozy stuff': { shop: 'Home goods shop', gifts: [
    ['candle', 'Unscented votive candle', 4],
    ['mug', 'Stoneware mug', 6],
    ['socks', 'Fuzzy socks', 8],
    ['blanket', 'Soft fleece throw', 15],
  ] },
};

export const catalog = new Map(Object.entries(groups).flatMap(([like, { shop, gifts }]) =>
  gifts.map(([id, title, price]) => [id, { id, title, price, shop, like: like as Like }] as const),
));
