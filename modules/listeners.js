// < ======================================================
// < Imports
// < ======================================================

import { state, queries } from "./state.js";
import { toggleDebugLines } from "./interface-manager.js";

// < ======================================================
// < Functions: Internal
// < ======================================================

/** 
 * Add keyboard `keydown` event listeners to the document
 */
function addKeyboardListeners() {
    document.addEventListener('keydown', (event) => {

        // ~ Hotkey: Control + Alt + D
        // > Action: Toggle a debug box shadow on all elements
        if (event.ctrlKey && event.altKey && event.key === 'd') {
            event.preventDefault();
            toggleDebugLines();
        };

    });
}

/** 
 * Add mouse `click` event listeners to the document
 */
function addMouseListeners() {

    /** 
     * Array of `click` handlers
     * 
     * @type {{selector: string, handler: (element: Element) => void}[]}
     */
    const handlers = [

        // > Action: Toggle member eliminated state
        { selector: '.cell', handler: (element) => { element.classList.toggle('eliminated') } }

    ];

    // Add listener to run handlers for relevant `click` events
    document.addEventListener('click', (event) => {
        const target = event.target
        if (!target) return;
        for (const { selector, handler } of handlers) {
            const element = target.closest(selector);
            if (element) {
                handler(element);
                break;
            }
        }
    });

}

// < ======================================================
// < Functions: Exportable
// < ======================================================

/** 
 * Add all event listeners to the document
 */
function addDocumentListeners() {
    addKeyboardListeners();
    addMouseListeners();
}

// > ======================================================
// > Exports
// > ======================================================

export {
    addDocumentListeners
}