import { mean, rank } from './questions.js';

const woods = 'Holly Oak Ash Willow Rowan Hazel Walnut Cherry Ebony Vine Alder Maple'.split(' '),
  woodFit = 'cp rl ui pt ip qp sq jc ua jq gl at'.split(' '),
  cores = ['Phoenix feather', 'Dragon heartstring', 'Unicorn hair'];
function wandFor({ d }) {
  const score = (code) => mean([...code].map((k) => d[k]));
  const wood = rank(woods.keys(), (i) => score(woodFit[i]))[0],
    fit = woodFit[wood];
  const core = rank(
    [0, 1, 2],
    (i) => score(['ujqt', 'acgs', 'lpir'][i]) + (fit.includes(['j', 'a', 'l'][i]) ? 0.04 : 0),
  )[0];
  let flex = d.t + d.j - d.r - d.i + ([0, 1, 3, 5, 7, 9, 11].includes(wood) ? 0.04 : -0.04);
  return {
    wood: woods[wood],
    core: cores[core],
    fit,
    length: Math.round((9 + score('gac') * 4 + [0.25, 0.75, 0][core]) * 4) / 4 + '″',
    flex: flex > 0.09 ? 'Supple' : flex < -0.09 ? 'Firm' : 'Springy',
    why: [
      'a taste for unexpected solutions',
      'the drive to turn a plan into action',
      'a commitment to people and promises',
    ][core],
  };
}

export { cores, woods, wandFor };
