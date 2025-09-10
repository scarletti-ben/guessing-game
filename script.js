// < ======================================================
// < Imports
// < ======================================================

import * as tools from "./modules/site-tools.js";

// < ======================================================
// < Declarations
// < ======================================================

const natoPhoneticAlphabet = [
    "Alpha",
    "Bravo",
    "Charlie",
    "Delta",
    "Echo",
    "Foxtrot",
    "Golf",
    "Hotel",
    "India",
    "Juliett",
    "Kilo",
    "Lima",
    "Mike",
    "November",
    "Oscar",
    "Papa",
    "Quebec",
    "Romeo",
    "Sierra",
    "Tango",
    "Uniform",
    "Victor",
    "Whiskey",
    "X-ray",
    "Yankee",
    "Zulu"
];
tools.shuffle(natoPhoneticAlphabet);

// < ======================================================
// < Element Queries
// < ======================================================

const queries = {
    page: document.getElementById('page'),
    grid: document.getElementById('grid'),
}

// < ======================================================
// < Functions
// < ======================================================

function randomColour() {
    const colours = [
        'red',
        'blue',
        'green',
        'yellow',
        'cyan',
        'purple'
    ]
    return tools.choice(colours);
}

function createCell(row, col, { name = 'test', colour = 'green' } = {}) {
    const html = /* HTML */`

      <div class="cell" data-row="${row}" data-col="${col}" style='border-color: ${colour};'>
        <div class="card">
          <img src="./assets/png/test.png" class="picture">
          <div class="name">${name}</div>
        </div>
      </div>
    `
    return tools.parseToElement(html.trim());
}

// ~ ======================================================
// ~ Entry Point
// ~ ======================================================


// ? Run callback when all resources have loaded
window.addEventListener('load', async () => {

    const picture = document.createElement('img');
    picture.src = './assets/png/test.png';

    const numCols = 6;
    const numRows = 4;
    queries.grid.style.cssText = `
        grid-template-columns: repeat(${numCols}, 1fr);
        grid-template-rows: repeat(${numRows}, 1fr);
    `

    let i = 0;
    for (const row of tools.range(numRows)) {
        for (const col of tools.range(numCols)) {
            const name = natoPhoneticAlphabet[i++];
            const colour = randomColour();
            const cell = createCell(row, col, { name, colour });
            queries.grid.appendChild(cell);
        }
    }

    document.addEventListener('keydown', (event) => {
        if (!(event.ctrlKey && event.altKey)) return;
        event.preventDefault();
        if (event.key === 'd') {
            tools.toggleClass(document.body, 'debugging');
        }
        else if (event.key === 't') {
            alert('not implemented yet');
        }
    });

});