// < ======================================================
// < Imports
// < ======================================================

import {
    core,
    queries
} from "./modules/globals.js";

import {
    createIcon,
    createCell,
    createPlaceholderProfileImage,
    styleGrid,
    // initialiseUserInterface,
    toggleDebugLines
} from "./modules/ui-manager.js";

import {
    addDocumentListeners
} from "./modules/listeners.js";

import * as tools
    from "./modules/site-tools.js";

import * as experimental
    from "./modules/experimental-tools.js";

import * as firebase
    from "./modules/firebase-wrapper.js";

import * as templates
    from "./modules/template-strings.js";

// < ======================================================
// < Functions
// < ======================================================

/** 
 * Process the current URL search parameters and update `core`
 */
function processCurrentSearchParameters() {
    const parameters = new URLSearchParams(window.location.search);
    for (const [key, value] of parameters) {
        if (!value) continue;
        if (key === 'room') {
            core.settings.room = Number(value);
        }
    }
}

// ! ======================================================
// ! Experimental
// ! ======================================================

/** 
 * Create a message element `<div class='message'>`
 * 
 * @param {string} text - The text for the message
 * @param {string} flavour - The flavour of the message ['sent']
 * @returns {HTMLDivElement} The `<div class='message'>` element
 */
function createMessage(text, flavour = 'sent') {
    const message = document.createElement('div');
    message.classList.add('message');
    message.classList.add(flavour);
    message.textContent = text;
    return message;
}

function test(user, database) {
    const text = queries.textarea.value.trim();
    if (text.length === 0) return;
    queries.textarea.value = '';
    experimental.autoResizeTextarea(textarea);

    const message = createMessage(text, 'sent');
    queries.messengerMiddle.appendChild(message);
    experimental.scrollToBottom(queries.messengerMiddle);

    messageToDatabase(text, user, database);
}

async function clearDatabase(database) {
    try {
        const rootRef = firebase.ref(database, '/');
        await firebase.remove(rootRef);
        console.log('Database cleared');
    } catch (error) {
        console.error('Error clearing database:', error);
    }
}

async function login() {
    const app = firebase.initializeApp(firebase.firebaseConfig);
    const auth = firebase.getAuth(app);
    const credentials = await firebase.signInAnonymously(auth);
    const user = auth.currentUser;
    console.log(`User ID: ${user.uid}`);
    console.log(`User Name: ${user.displayName}`);
    console.log(`User Thumbnail: ${user.photoURL}`);
    console.log(`User Anonymous: ${user.isAnonymous}`);
    return {
        app,
        auth,
        user,
        credentials
    }
}

// POSTIT - Clear old message stores

async function messageToDatabase(text, user, database) {
    const _messagesRef = firebase.ref(database, `messages_${core.settings.room}`);
    const newMessageRef = firebase.push(_messagesRef);
    firebase.set(newMessageRef, {
        text,
        timestamp: Date.now(),
        user: {
            id: user.uid,
            name: user.displayName || 'anonymous'
        }
    });

    // Update stamp in the database
    await write(database, 'stamp', Date.now());

}

async function write(database, path, value) {
    const reference = firebase.ref(database, path);
    await firebase.set(reference, value);
}

async function read(database, path) {
    const reference = firebase.ref(database, path);
    const snapshot = await firebase.get(reference);
    return snapshot.val();
}

function createMemberCell(member, row, column) {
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
    return cell;
}

// ~ ======================================================
// ~ Entry Point
// ~ ======================================================

// ? Run callback when all resources have loaded
window.addEventListener('load', async () => {

    // Load the icon spritesheet into the DOM
    const spritesheet = await tools.fetchSVGElement('./assets/svg/lucide.svg');
    document.body.appendChild(spritesheet);

    // Process current URL search parameters and update core
    processCurrentSearchParameters();

    // Ensure URL matches current room setting
    window.history.pushState({}, '', `?room=${core.settings.room}`);

    // Style the grid element according to current settings
    styleGrid(core.settings.rows, core.settings.columns);

    // Add relevant event listeners to the document
    addDocumentListeners();

    // Log in to the site and connect to the database
    const { app, auth, user, credentials } = await login();
    const database = firebase.getDatabase(app, firebase.databaseLink);

    {

        // Read the database stamp
        const stamp = await read(database, 'stamp');
        console.log(`Stamp: ${stamp}`);

        if (!stamp || Date.now() - stamp > 600000) {
            // Clear the database
            await clearDatabase(database);
        }

    }

    {
        const snapshot = await firebase.get(firebase.ref(database, '/'));
        const data = snapshot.val();
        console.log("database data: ", data);

        const seenMessages = new Set();

        // Set up WebSocket listener for new messages
        const _messagesRef = firebase.ref(database, `messages_${core.settings.room}`);
        firebase.onValue(_messagesRef, (snapshot) => {
            const messages = snapshot.val();
            if (messages) {
                for (const [id, message] of Object.entries(messages)) {
                    if (seenMessages.has(id)) continue;
                    if (message.user.id !== user.uid) {
                        console.warn('adding message');
                        const element = createMessage(message.text, 'received');
                        queries.messengerMiddle.appendChild(element);
                    }
                    seenMessages.add(id);
                }
            } else {
                console.warn('No messages');
            }
            console.log(`Seen: ${seenMessages}`);
        });
    }

    // ! ======================================================
    // ! Experimental
    // ! ======================================================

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
                experimental.setURL(window.location.href, { room })
            }
        })
    }

    {
        const icon = createIcon('share2', { title: "Share link" });
        queries.sidebarMiddle.appendChild(icon);
        icon.addEventListener('click', () => {
            experimental.copyCurrentURLToClipboard();
            tools.setSVGReference()
        })
    }

    {
        const textarea = queries.textarea;
        textarea.addEventListener('input', () => {
            experimental.autoResizeTextarea(textarea);
        });
        textarea.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault();
                test(user, database);
            }
        });
    }

    {
        const button = queries.buttonSend;
        button.addEventListener('click', () => {
            test(user, database);
        });
    }

    {
        const members = await tools.fetchJSON('./assets/json/member-array.json');
        console.log(`There are currently ${members.length} members in the array`);

        console.warn('shuffling');
        experimental.seededShuffle(members, core.settings.room);

        let i = 0;
        for (const row of tools.range(core.settings.rows)) {
            for (const column of tools.range(core.settings.columns)) {
                const member = members[i++];
                const cell = createMemberCell(member, row, column);
                queries.grid.appendChild(cell);
            }
        }
        const cells = document.querySelectorAll('.cell');
        const chosen = tools.choice(cells);
        chosen.classList.add('chosen');
    }

    // ! ======================================================

    if (experimental.isMobile()) {
        // Show the error message for mobile devices
        document.body.innerHTML = templates.mobileError;
    } else {

        // Show the page element
        queries.page.style.display = '';

        // Add timer to hide disclaimer
        // setTimeout(() => {
        //     document.querySelector('.message.disclaimer').remove();
        // }, 5000);

        const notice = document.querySelector('.message.notice');
        notice.addEventListener('click', () => {
            notice.remove();
        });

    }

});