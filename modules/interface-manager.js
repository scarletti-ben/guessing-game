// < ======================================================
// < Imports
// < ======================================================

import * as tools
    from "./site-tools.js";

import { state, queries } from "./state.js";

// < ======================================================
// < Functions
// < ======================================================

/** 
 * Toggle debug lines for the site via `debugging` class
 * 
 * @param {boolean} [force] Option to force state
 */
function toggleDebugLines(force) {
    document.body.classList.toggle('debugging', force);
}

/** 
 * Set the rows and columns of the #grid element
 * 
 * @param {number} rows - The number of rows in the grid
 * @param {number} columns - The number of columns in the grid
 */
function styleGrid(rows, columns) {
    queries.grid.style.cssText = `
        grid-template-rows: repeat(${rows}, 1fr);
        grid-template-columns: repeat(${columns}, 1fr);
    `
}

/** 
 * Create the placeholder profile image element
 * 
 * @returns {HTMLImageElement} The `<img class='profile'>` element
 */
function createPlaceholderProfileImage() {
    const img = document.createElement('img');
    img.src = './assets/jpg/profile.jpg';
    img.classList.add('profile');
    img.title = 'example@email.com';
    img.addEventListener('click', () => console.log('placeholder image clicked'));
    return img;
}

/** 
 * Create an icon element `<svg class='icon'>`
 * 
 * @param {string} id The symbol id from the DOM
 * @param {Object} options - Optional parameters for the element
 * @param {string} [options.title] - Optional title for the element
 * @returns {SVGElement} The `<svg class='icon'>` element
 */
function createIcon(id, { title } = {}) {
    const icon = tools.createSVGElement(id);
    icon.classList.add('icon');
    if (title) {
        const element = document.createElementNS("http://www.w3.org/2000/svg", "title");
        element.textContent = title;
        icon.appendChild(element);
    }
    return icon;
}

/** 
 * Create a cell element for the grid
 * 
 * @param {string} url - The url for the image
 * @param {number} row - The row of the grid
 * @param {number} col - The column of the grid
 * @param {Object} options - Configuration options
 * @param {string} options.name - The name for the cell ['test']
 * @param {string} options.colour  - The colour of the cell ['green']
 * @returns {HTMLDivElement} The grid cell element
 */
function createCell(url, row, col, { name = 'test', colour = 'green' } = {}) {
    const html = /* HTML */`

      <div class="cell" data-row="${row}" data-col="${col}" style='border-color: ${colour};'>
        <div class="card">
          <img src="${url}" class="picture">
          <div class="name">${name}</div>
        </div>
      </div>

    `
    const cell = tools.parseToElement(html.trim());
    return cell;
}

/**
 * Create a `<div class="cell">` element for a member and add to grid
 * 
 * @param {*} member - The member instance
 * @param {number} row - The row of the grid
 * @param {number} column - The column of the grid
 * @returns {HTMLDivElement} The grid cell element
 */
function addMemberCell(member, row, column) {
    const cell = createCell(member.thumbnail, row, column, {
        name: member.surname,
        colour: member.colour
    });
    cell.title = [
        `Name: ${member.fullname}`,
        `Party: ${member.party}`,
        `Constituency: ${member.constituency}`,
        `ID: ${member.id}`,
        `Region: ${member.region}`
    ].join("\n");
    queries.grid.appendChild(cell);
    return cell;
}

/** 
 * WIP
 */
async function initialiseUserInterface() {

    // Style the grid element according to current settings
    styleGrid(state.settings.rows, state.settings.columns);

    // Load the icon spritesheet into the DOM
    const spritesheet = await tools.fetchSVGElement('./assets/svg/lucide.svg');
    document.body.appendChild(spritesheet);

}

// > ======================================================
// > Exports
// > ======================================================

export {
    styleGrid,
    toggleDebugLines,
    initialiseUserInterface,
    createPlaceholderProfileImage,
    createCell,
    addMemberCell,
    createIcon
}