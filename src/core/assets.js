import { houses } from '../journey/questions.js';

// Assign sources on demand. A rejected request can be retried on the next visit.
function lazyImage(path) {
  const img = new Image();
  img.decoding = 'async';
  img.load = async () => {
    if (img.complete && img.naturalWidth) return img;
    if (!img.src || (img.complete && !img.naturalWidth)) img.src = path;
    await img.decode();
    return img;
  };
  return img;
}
const art = (file) => lazyImage('./assets/images/' + file);
const sealImage = art('seal.webp'),
  hat = art('hat.webp'),
  loch = art('lake.webp'),
  medallions = art('medallions.webp'),
  atlas = art('patronuses.webp');
const artwork = art('illustrations.webp'),
  scenes = art('grounds.webp'),
  badges = art('crests.jpg');
const loadSeal = () => sealImage.load();
const rooms = houses.map((name) => lazyImage('./assets/wallpapers/' + name.toLowerCase() + '.png'));
const roomImage = (h) => rooms[h];

async function loadJourney() {
  await Promise.all([hat, loch, medallions, atlas].map((img) => img.load()));
}
async function loadStudio(h) {
  await Promise.all(
    [artwork, scenes, badges, roomImage(h)].map((img) => img.load()).concat(loadType()),
  );
}
async function loadType() {
  await Promise.all(
    ['400 24px Bodoni', '800 24px Condensed', '500 24px DM'].map((f) => document.fonts.load(f)),
  );
}
function asset(url) {
  let img = new Image();
  img.src = url;
  return img;
}

export {
  loadSeal,
  loadJourney,
  loadStudio,
  sealImage,
  atlas,
  loch,
  medallions,
  hat,
  roomImage,
  loadType,
  badges,
  artwork,
  scenes,
  asset,
};
