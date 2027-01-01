import { houses } from './questions.js';
import { $, pngFile, toast } from '../core/dom.js';
import { roomImage, loadType } from '../core/assets.js';
import { canvas } from '../core/canvas.js';

// Preserve every pixel of the original. No slicing, re-encoding or canvas pass.
function saveOriginal(h) {
  const link = document.createElement('a');
  link.href = './assets/wallpapers/' + houses[h].toLowerCase() + '.png';
  link.download = houses[h] + '-Wallpaper.png';
  link.click();
}

async function personalWallpaper(h, name) {
  const button = $('personalWall');
  button.disabled = true;
  button.textContent = 'Preparing…';
  try {
    const [room] = await Promise.all([roomImage(h).load(), loadType()]);
    const c = document.createElement('canvas'),
      g = canvas(c, 720, 1280, 2);
    const k = Math.max(720 / room.width, 1280 / room.height);
    g.drawImage(
      room,
      (720 - room.width * k) / 2,
      (1280 - room.height * k) / 2,
      room.width * k,
      room.height * k,
    );
    const gradient = g.createLinearGradient(0, 790, 0, 1280);
    gradient.addColorStop(0, '#09060400');
    gradient.addColorStop(0.66, '#090604bf');
    gradient.addColorStop(1, '#090604eb');
    g.fillStyle = gradient;
    g.fillRect(0, 790, 720, 490);
    g.textAlign = 'center';
    g.fillStyle = '#efcca0';
    g.font = '500 14px DM, sans-serif';
    g.letterSpacing = '5px';
    g.fillText('HOGWARTS', 360, 950);
    g.fillStyle = '#fff1d5';
    g.letterSpacing = '0px';
    g.font = '68px Bodoni, serif';
    g.fillText(houses[h], 360, 1034, 620);
    g.fillStyle = '#f8dcad';
    g.fillRect(333, 1063, 54, 1);
    g.font = '500 22px DM, sans-serif';
    g.letterSpacing = '2px';
    g.fillText(name.trim() || 'The Unseen Self', 360, 1112, 560);
    pngFile(c, houses[h] + '-Personal.png');
  } catch (err) {
    console.error(err);
    toast('Could not load the room. Try again.');
  } finally {
    button.disabled = false;
    button.textContent = 'Personalized PNG';
  }
}

export { saveOriginal, personalWallpaper };
