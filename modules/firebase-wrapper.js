// < ======================================================
// < Imports
// < ======================================================

import {
    initializeApp
} from "https://www.gstatic.com/firebasejs/12.2.1/firebase-app.js";

import {
    getAnalytics
} from "https://www.gstatic.com/firebasejs/12.2.1/firebase-analytics.js";

import {
    getAuth,
    onAuthStateChanged,
    signInAnonymously,
    updateProfile
} from "https://www.gstatic.com/firebasejs/12.2.1/firebase-auth.js";

import {
    getDatabase,
    ref,
    get,
    set,
    remove,
    push,
    onValue
} from 'https://www.gstatic.com/firebasejs/12.2.1/firebase-database.js';

// < ======================================================
// < Declarations
// < ======================================================

const firebaseConfig = {
    apiKey: "AIzaSyAXwUAQEW3neiyQ1jVD5rkOHA9Q4gy9b1w",
    authDomain: "guessing-game-alpha.firebaseapp.com",
    projectId: "guessing-game-alpha",
    storageBucket: "guessing-game-alpha.firebasestorage.app",
    messagingSenderId: "720639526399",
    appId: "1:720639526399:web:c085d7994d2a013530d3ca",
    measurementId: "G-RHCD7YM3P3"
};

const databaseLink = "https://guessing-game-alpha-default-rtdb.europe-west1.firebasedatabase.app";

// > ======================================================
// > Exports
// > ======================================================

export {
    firebaseConfig,
    databaseLink,
    initializeApp,
    getAnalytics,
    getAuth,
    onAuthStateChanged,
    signInAnonymously,
    updateProfile,
    getDatabase,
    ref,
    get,
    set,
    remove,
    push,
    onValue
}