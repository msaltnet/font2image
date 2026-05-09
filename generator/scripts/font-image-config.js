const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const repoDir = path.resolve(rootDir, '..');

const FONT_SIZE = 200;
const CANVAS_HEIGHT = 240;
const BASELINE = 180;

const fonts = [
  {
    name: 'Audiowide',
    googleFamily: 'Audiowide'
  },
  {
    name: 'Montserrat',
    googleFamily: 'Montserrat'
  },
  {
    name: 'Orbitron',
    googleFamily: 'Orbitron'
  },
  {
    name: 'Michroma',
    googleFamily: 'Michroma'
  },
  {
    name: 'Acme',
    googleFamily: 'Acme'
  }
];

const letters = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun', '.', '+', '-', '%', 'D', ':'];

const colors = [
  ['#12fff7', '#b3ffab'],
  ['#f5efef', '#feada6'],
  ['#fdffbf', '#d6bbff'],
  ['#f9f586', '#96fbc4'],
  ['#00fcff', '#ff8e84'],
  ['#fd4cff', '#68fdff'],
  ['#46d8ff', '#1a73ff'],
  ['#fa709a', '#fee140']
];

const aliases = {
  '.': 'dot',
  '%': 'percent',
  '+': 'plus',
  '-': 'minus',
  ':': 'colon'
};

function createImageFileName(fontIndex, text, colorIndex) {
  return [fontIndex, aliases[text] || text, colorIndex].join('_') + '.png';
}

function createJobs() {
  const jobs = [];

  fonts.forEach((font, fontIndex) => {
    colors.forEach((color, colorIndex) => {
      letters.forEach((text) => {
        jobs.push({
          font,
          fontIndex,
          color,
          colorIndex,
          text,
          filename: createImageFileName(fontIndex, text, colorIndex)
        });
      });
    });
  });

  return jobs;
}

module.exports = {
  FONT_SIZE,
  BASELINE,
  CANVAS_HEIGHT,
  colors,
  createImageFileName,
  createJobs,
  fonts,
  letters,
  repoDir,
  rootDir
};
