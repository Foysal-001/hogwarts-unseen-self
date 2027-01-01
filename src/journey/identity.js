import { evaluate } from './sorting.js';
import { state } from '../core/session.js';
import { guardian } from './patronus.js';
import { keys, trait, action } from './questions.js';
import { wandFor } from './wand.js';

function identity() {
  let p = evaluate(state.house),
    [a, b] = p.top,
    animal = state.done ? guardian(state.pat).id : null;
  let title =
    'The ' +
    [
      'Bold',
      'Aspiring',
      'Inquiring',
      'Faithful',
      'True',
      'Farseeing',
      'Gentle',
      'Solitary',
      'Steadfast',
      'Inventive',
      'Guiding',
      'Shifting',
    ][keys.indexOf(a)] +
    ' ' +
    [
      'Vanguard',
      'Seeker',
      'Scholar',
      'Keeper',
      'Witness',
      'Tactician',
      'Healer',
      'Wanderer',
      'Sentinel',
      'Weaver',
      'Captain',
      'Wayfinder',
    ][keys.indexOf(b)];
  return {
    ...p,
    animal,
    w: wandFor(p),
    title,
    name: state.name || 'The Traveller',
    quote: '“My ' + trait(a) + ' finds its purpose in ' + action(b) + '.”',
  };
}

export { identity };
