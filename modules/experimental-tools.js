/**
 * Experimental or unpolished tools
 * 
 * @module experimental-tools
 * @author Ben Scarletti
 * @since 2025-09-03
 * @see {@link https://github.com/scarletti-ben}
 * @license MIT
 */

// < ======================================================
// < Imports
// < ======================================================

import * as tools from "./site-tools.js";

// < ======================================================
// < Declarations
// < ======================================================



// < ======================================================
// < Functions: Documented
// < ======================================================

/** 
 * Experimental check to see if the user is on a mobile device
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

/** 
 * Duplicate an HTML element inside the same parent element
 * 
 * @param {HTMLElement} element The element to clone
 * @returns {HTMLElement} The copy of the element
 * @example
 * const element = document.getElementById('element')
 * element.addEventListener('click', () => {
 *     duplicateElement(element);
 * })
 * 
 * @example
 * document.addEventListener('click', (event) => {
 *     const element = event.target.closest('.element');
 *     if (!element) return;
 *     duplicateElement(element);
 * })
 */
function duplicateElement(element) {
    const clone = element.cloneNode(true);
    element.parentNode.appendChild(clone);
    return clone;
}

// < ======================================================
// < Functions: Undocumented
// < ======================================================

function autoResizeTextarea(textarea) {
    textarea.style.height = 'auto';
    textarea.style.height = textarea.scrollHeight + 'px';
}

function scrollToBottom(element) {
    element.scrollTo(0, element.scrollHeight);
}

function copyCurrentURLToClipboard() {
    const url = window.location.href;
    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(url)
            .then(() => console.log('URL copied:', url))
            .catch(error => console.error('Failed to copy:', error));
    } else {
        const textarea = document.createElement('textarea');
        textarea.value = url;
        textarea.style.display = 'none';
        document.body.appendChild(textarea);
        textarea.select();
        try {
            document.execCommand('copy');
            console.log('URL copied:', url);
        } catch (error) {
            console.error('Failed to copy:', error);
        }
        document.body.removeChild(textarea);
    }
}

/** 
 * Shuffle an array using seeded Fisher–Yates shuffle
 * 
 * @param {Array} array - The array to shuffle
 * @param {number} seed - The seed for the pseudo-random number generator
 */
function seededShuffle(array, seed) {
    const random = tools.createPseudoRandomNumberGenerator(seed);
    let currentIndex = array.length;
    while (currentIndex !== 0) {
        let randomIndex = Math.floor(random() * currentIndex);
        currentIndex--;
        [array[currentIndex], array[randomIndex]] = [
            array[randomIndex], array[currentIndex]];
    }
}

function buildURL(base, parameters) {
    const url = new URL(base);
    Object.keys(parameters).forEach(key => {
        url.searchParams.set(key, parameters[key]);
    });
    return url.toString();
}

function setURL(base, parameters) {
    const url = buildURL(base, parameters);
    window.location.href = url;
}

function randomUsername() {

    const descriptors = [
        "happy", "lazy", "sleepy", "brave", "silly",
        "cheerful", "grumpy", "curious", "shy", "jolly",
        "calm", "mischievous", "proud", "friendly", "clever",
        "gentle", "bold", "playful", "quiet", "kind"
    ];

    const colours = [
        "red", "blue", "green", "yellow", "orange",
        "purple", "pink", "brown", "black", "white",
        "grey", "cyan", "magenta", "lime", "teal",
        "navy", "maroon", "olive", "violet", "turquoise"
    ];

    const animals = [
        "panda", "tiger", "otter", "fox", "koala",
        "lion", "bear", "wolf", "rabbit", "deer",
        "elephant", "giraffe", "monkey", "squirrel", "badger",
        "rhino", "hippo", "lemur", "hedgehog", "camel"
    ];

    return [
        tools.choice(descriptors),
        tools.choice(colours),
        tools.choice(animals)
    ].join('-');

}

// < ======================================================
// < Classes
// < ======================================================



// > ======================================================
// > Exports
// > ======================================================

export {
    isMobile,
    duplicateElement,
    autoResizeTextarea,
    scrollToBottom,
    seededShuffle,
    copyCurrentURLToClipboard,
    setURL
}