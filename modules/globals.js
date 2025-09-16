// < ======================================================
// < Global Objects
// < ======================================================

/**
 * Core object for the site
 */
const core = {
    settings: {
        columns: 6,
        rows: 3,
        room: 2,
    },
    flags: {
        debugging: false
    }
};

/** 
 * Record of queried elements from the DOM
 */
const queries = {

    /** @type {HTMLDivElement} */
    page: document.getElementById('page'),

    /** @type {HTMLDivElement} */
    float: document.getElementById('float'),

    // < ========================

    /** @type {HTMLDivElement} */
    header: document.getElementById('header'),

    // < ========================

    /** @type {HTMLDivElement} */
    main: document.getElementById('main'),

    /** @type {HTMLDivElement} */
    sidebar: document.getElementById('sidebar'),

    /** @type {HTMLDivElement} */
    sidebarTop: document.querySelector('#sidebar .top'),

    /** @type {HTMLDivElement} */
    sidebarMiddle: document.querySelector('#sidebar .middle'),

    /** @type {HTMLDivElement} */
    sidebarBottom: document.querySelector('#sidebar .bottom'),

    /** @type {HTMLDivElement} */
    messenger: document.getElementById('messenger'),

    /** @type {HTMLDivElement} */
    messengerMiddle: document.querySelector('#messenger .middle'),

    /** @type {HTMLTextAreaElement} */
    textarea: document.getElementById('textarea'),

    /** @type {SVGElement} */
    buttonSend: document.getElementById('button-send'),

    /** @type {HTMLDivElement} */
    content: document.getElementById('content'),

    /** @type {HTMLDivElement} */
    grid: document.getElementById('grid'),

    // < ========================

    /** @type {HTMLDivElement} */
    footer: document.getElementById('footer'),

};

// > ======================================================
// > Exports
// > ======================================================

export {
    core,
    queries
}