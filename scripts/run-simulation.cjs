const { runSimulations } = require('../.simulation-build/simulation.js');

console.log(JSON.stringify(runSimulations(), null, 2));
