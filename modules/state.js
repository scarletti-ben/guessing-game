// < ======================================================
// < Functions: Internal
// < ======================================================

/** 
 * Check to see if the user is on a mobile device
 * 
 * @returns {boolean} `true` if the user is on a mobile device
 */
function isMobile() {
    const userAgent = navigator.userAgent || navigator.vendor || window.opera;
    if (/iPad|iPhone|iPod/.test(userAgent) && !window.MSStream) return true;
    if (/android/i.test(userAgent)) return true;
    if ('ontouchstart' in window && Math.min(window.innerWidth, window.innerHeight) <= 800) return true;
    return false;
}

// < ======================================================
// < Declarations: Exportable
// < ======================================================

/**
 * State object for the site
 */
const state = {

    /** General site settings */
    settings: {
        columns: 6,
        rows: 3,
        room: 2,
    },

    /** Boolean flags for the site */
    flags: {
        debugging: false,
        isMobile: false
    },

    /** Initialisation function for the site */
    init() {

        this.flags.isMobile = isMobile();

        // Process curernt search parameters
        const parameters = new URLSearchParams(window.location.search);
        for (const [key, value] of parameters) {
            if (!value) continue;
            if (key === 'room') {
                this.settings.room = Number(value);
            }
        }

        // Ensure URL matches current room setting
        window.history.pushState({}, '', `?room=${this.settings.room}`);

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

    /** @type {HTMLDivElement} */
    header: document.getElementById('header'),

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

    /** @type {HTMLDivElement} */
    footer: document.getElementById('footer'),

};

// > ======================================================
// > Exports
// > ======================================================

export {
    state,
    queries
}