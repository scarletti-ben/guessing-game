// < ======================================================
// < Imports
// < ======================================================

import * as tools
    from "./modules/site-tools.js";

import * as experimental
    from "./modules/experimental-tools.js";

import * as firebase
    from "./modules/firebase-wrapper.js";

import * as templates
    from "./modules/template-strings.js";

/* ========================================================

Notes

======================================================== */

// < ======================================================
// < Declarations
// < ======================================================

/** 
 * Settings object for the site
 */
const settings = {
    columns: 6,
    rows: 3,
    room: 2,
    flags: {
        debugging: false
    }
}

// < ======================================================
// < Queries
// < ======================================================

/** 
 * Record of pre-queried elements from the DOM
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

/** 
 * Add all relevant event listeners to the document
 */
function addDocumentListeners() {

    // Add keydown listener to the document
    document.addEventListener('keydown', (event) => {

        // ~ Hotkey: Control + Alt + D
        // > Action: Toggle a purple box shadow on all elements
        if (event.ctrlKey && event.altKey && event.key === 'd') {
            event.preventDefault();
            toggleDebugLines();
        };

    });

    // Add left-click listener to the document
    document.addEventListener('click', (event) => {

        // > Action: Toggle member eliminated state
        const cell = event.target?.closest('.cell');
        if (!cell) return;
        cell.classList.toggle('eliminated');

    })

}

// ! ======================================================
// ! Experimental
// ! ======================================================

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
    const _messagesRef = firebase.ref(database, `messages_${settings.room}`);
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

// ~ ======================================================
// ~ Entry Point
// ~ ======================================================

// ? Run callback when all resources have loaded
window.addEventListener('load', async () => {

    // Load the icon spritesheet into the DOM
    const spritesheet = await tools.fetchSVGElement('./assets/svg/lucide.svg');
    document.body.appendChild(spritesheet);

    // Process URL search parameters
    const parameters = new URLSearchParams(window.location.search);
    for (const [parameter, value] of parameters) {
        console.log(`URL Parameter '${parameter}': ${value}`);
        if (parameter === 'room') {
            settings.room = Number(value);
        }
    }
    window.history.replaceState({}, '', `?room=${settings.room}`);

    // Style the grid element according to current settings
    styleGrid(settings.rows, settings.columns);

    // Add all relevant event listeners to the document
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
        const _messagesRef = firebase.ref(database, `messages_${settings.room}`);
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
            const use = icon.querySelector('use')
            const current = use.getAttribute('href');
            if (current === '#sidebar-close') {
                use.setAttribute('href', '#sidebar-open');
            } else {
                use.setAttribute('href', '#sidebar-close');
            }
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
        experimental.seededShuffle(members, settings.room);

        let i = 0;
        for (const row of tools.range(settings.rows)) {
            for (const column of tools.range(settings.columns)) {
                const member = members[i++];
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