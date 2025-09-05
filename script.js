// < ======================================================
// < Imports
// < ======================================================

import * as tools from "./modules/site-tools.js";

// < ======================================================
// < Declarations
// < ======================================================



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



// ~ ======================================================
// ~ Entry Point
// ~ ======================================================

// ? Run callback when all resources have loaded
window.addEventListener('load', () => {

    const indices = tools.range(12);
    for (const row of indices) {
        for (const col of indices) {
            const cell = document.createElement('div');
            cell.classList.add('grid-cell');
            cell.dataset.row = `${row}`;
            cell.dataset.col = `${col}`;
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