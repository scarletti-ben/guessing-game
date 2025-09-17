// < ======================================================
// < Imports
// < ======================================================

import {
    state,
    queries
} from "./modules/state.js";

import * as tools
    from "./modules/site-tools.js";

import * as templates
    from "./modules/template-strings.js";

import {
    initFirebase,
    RealtimeDatabase
} from "./modules/firebase-wrapper.js";

import {
    createIcon,
    createCell,
    addMemberCell,
    createPlaceholderProfileImage,
    initialiseUserInterface
} from "./modules/interface-manager.js";;

import {
    addDocumentListeners
} from "./modules/listeners.js"

// < ======================================================
// < Classes: Internal
// < ======================================================

/**
 * WIP
 */
class Messenger {

    /** @type {Set<string>} Set of seen message id strings */
    seen = new Set();

    /**
     * WIP
     */
    get path() {
        return `messages_${state.settings.room}`
    }

    /**
     * WIP
     */
    constructor(database) {
        this.database = new RealtimeDatabase(database);
        this._init();
    }

    /**
     * WIP
     */
    async updateStamp() {
        await this.database.write('stamp', Date.now());
    }

    /**
     * WIP
     */
    async readStamp() {
        return await this.database.read('stamp');
    }

    /** 
     * Create a `<div class='message'>` element and add to display
     * 
     * @param {string} text - The text for the message
     * @param {string} flavour - The flavour of the message ['sent']
     * @returns {HTMLDivElement} The `<div class='message'>` element
     */
    displayText(text, flavour) {
        const message = document.createElement('div');
        message.classList.add('message');
        message.classList.add(flavour);
        message.textContent = text;
        queries.messengerMiddle.appendChild(message);
        return message;
    }

    /**
     * WIP
     */
    async sendText(text) {
        const user = state.firebase.user;
        const data = {
            text,
            timestamp: Date.now(),
            user: {
                id: user.uid,
                name: user.displayName || 'anonymous'
            }
        }
        this.displayText(text, 'sent');
        await this.database.push(this.path, data);
        await this.updateStamp();
    }

    /** 
     * Submit the current value of the textarea, and clear it
     */
    submitCurrent() {

        const text = queries.textarea.value.trim();
        if (text.length === 0) return;
        queries.textarea.value = '';
        tools.autoResizeTextarea(queries.textarea);

        this.sendText(text);
        tools.scrollToBottom(queries.messengerMiddle);

    }

    /** 
     * Add `WebSocket` listener for received messages
     */
    _init() {
        this.database.onChange(this.path, (messages) => {
            for (const [id, message] of Object.entries(messages)) {
                if (this.seen.has(id)) continue;
                const user = state.firebase.user;
                if (message.user.id !== user.uid) {
                    this.displayText(message.text, 'received');
                } else {
                    // this.displayText(message.text, 'sent');
                    // POSTIT - Issue
                    // - Push reference id used for 'seen' checks not currently accessible before transaction complete
                    //     - This means that a rework is needed to get current user's past messages
                    //     - As it stands, the commented code would cause double messages to appear
                }
                this.seen.add(id);
            }
        })
    }

}

// ~ ======================================================
// ~ Entry Point
// ~ ======================================================

// ? Run callback when all resources have loaded
window.addEventListener('load', async () => {

    try {

        // < ======================================================
        // < Initialisation
        // < ======================================================

        // Initialise site state
        state.init();

        // Initialise firebase
        state.firebase = await initFirebase();

        // Initialise messenger
        const messenger = new Messenger(state.firebase.db);
        console.log('Messenger created');
        messenger.database.clear();
        console.warn('Database wiped');

        // Initialise user interface
        await initialiseUserInterface();

        // Add event listeners to the site
        addDocumentListeners();

        // ! ======================================================
        // ! CHAOS
        // ! ======================================================

        {

            {
                // Add disclaimer notice to messenger
                const notice = document.querySelector('.message.notice');
                notice.addEventListener('click', () => {
                    notice.remove();
                });
            }

            {
                const profile = createPlaceholderProfileImage();
                queries.sidebarBottom.appendChild(profile);
            }

            {
                const themes = tools.getThemes();
                const cycle = new tools.Cycle(themes);
                const icon = createIcon('palette', { title: "Switch theme" });
                icon.addEventListener('click', () => {
                    const value = cycle.next();
                    document.body.dataset.theme = value;
                });
                queries.sidebarMiddle.appendChild(icon);
            }

            {
                const icon = createIcon('sidebar-close', { title: "Toggle sidebar" });
                queries.float.appendChild(icon);
                icon.addEventListener('click', () => {
                    queries.sidebar.classList.toggle('hidden');
                    const use = icon.querySelector('use');
                    tools.cycleAttribute(use, 'href', ['#sidebar-open', '#sidebar-close']);
                });
            }

            {
                const icon = createIcon('dices', { title: "Generate random game" });
                queries.sidebarMiddle.appendChild(icon);
                icon.addEventListener('click', () => {
                    const confirmation = confirm('Are you sure? This will exit your current game');
                    if (confirmation) {
                        const room = tools.randint(0, 999);
                        tools.setUrl(window.location.href, { room })
                    }
                })
            }

            {
                const icon = createIcon('share2', { title: "Share link" });
                queries.sidebarMiddle.appendChild(icon);
                icon.addEventListener('click', () => {
                    tools.copyCurrentUrlToClipboard();
                })
            }

            {
                const textarea = queries.textarea;
                textarea.addEventListener('input', () => {
                    tools.autoResizeTextarea(textarea);
                });
                textarea.addEventListener('keydown', (event) => {
                    if (event.key === 'Enter' && !event.shiftKey) {
                        event.preventDefault();
                        messenger.submitCurrent();
                    }
                });
            }

            {
                const button = queries.buttonSend;
                button.addEventListener('click', () => {
                    messenger.submitCurrent();
                });
            }

            {
                const members = await tools.fetchJSON('./assets/json/member-array.json');
                console.log(`There are currently ${members.length} members in the array`);

                console.log(`Shuffling array with seed ${state.settings.room}`);
                tools.seededShuffle(members, state.settings.room);

                let i = 0;
                for (const row of tools.range(state.settings.rows)) {
                    for (const column of tools.range(state.settings.columns)) {
                        const member = members[i++];
                        addMemberCell(member, row, column);

                    }
                }
                const cells = document.querySelectorAll('.cell');
                const chosen = tools.choice(cells);
                chosen.classList.add('chosen');
            }

        }

    } catch (error) {

        // Show the setup error message
        document.body.innerHTML = templates.setupError;

        // Re-throw the error
        throw error;

    }

    if (state.flags.isMobile) {

        // Show the error message for mobile devices
        document.body.innerHTML = templates.mobileError;

    } else {

        // Show the page element
        queries.page.style.display = '';

    }

});