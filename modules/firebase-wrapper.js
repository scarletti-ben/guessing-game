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
    onValue,
    onChildAdded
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

const databaseUrl = "https://guessing-game-alpha-default-rtdb.europe-west1.firebasedatabase.app";

// < ======================================================
// < Classes
// < ======================================================

/**
 * Wrapper for interacting with a Firebase Realtime Database instance
 */
class RealtimeDatabase {

    /** 
     * @param {FireabaseDatabase} database - The firebase database instance
     */
    constructor(database) {
        this._database = database;
    }

    /** 
     * Build a database reference from string path
     * 
     * @param {string} path - The database path
     * @returns {DatabaseReference} The databse reference object
     */
    reference(path) {
        return ref(this._database, path);
    }

    /** 
     * Write the value at a database path
     * 
     * @param {string} path - The database path
     * @param {any} value - The value to write
     */
    async write(path, value) {
        const reference = this.reference(path);
        await set(reference, value);
    }

    /** 
     * Push a value at a database path, as a child with a unique key
     * 
     * @param {string} path - The database path
     * @param {any} value - The value to push
     */
    async push(path, value) {
        let reference = this.reference(path);
        reference = push(reference);
        await set(reference, value);
    }

    /** 
     * Read the value at a database path
     * 
     * @param {string} path - The database path
     */
    async read(path) {
        const reference = this.reference(path);
        const snapshot = await get(reference);
        return snapshot.val();
    }

    /** 
     * Clear the attached database
     */
    async clear() {
        try {
            const reference = this.reference('/');
            await remove(reference);
            console.log('Database cleared');
        } catch (error) {
            console.error('Error clearing database:', error);
        }
    }

    /** 
     * Subscribe to any changes at a database path
     * 
     * @param {string} path - The database path
     * @param {(data: any) => void} callback - Callback with all data at database path
     * @returns {() => void} The function to unsubscribe
     */
    onChange(path, callback) {
        const reference = this.reference(path);
        return onValue(reference, (snapshot) => {
            const value = snapshot.val();
            if (!value) return;
            callback(value);
        });
    }

    /** 
     * Subscribe to any added children at a database path
     * 
     * @param {string} path - The database path
     * @param {(key: any, value: any) => void} callback - Callback with new child at database path
     * @returns {() => void} The function to unsubscribe
     */
    onChild(path, callback) {
        const reference = this.reference(path);
        return onChildAdded(reference, (snapshot) => {
            const value = snapshot.val();
            if (!value) return;
            callback(snapshot.key, value);
        });
    }

}

// < ======================================================
// < Functions
// < ======================================================

/** 
 * WIP
 */
async function initFirebase() {

    const app = initializeApp(firebaseConfig);
    const auth = getAuth(app);
    const creds = await signInAnonymously(auth);
    const db = getDatabase(app, databaseUrl);
    const user = auth.currentUser;

    [
        `Sign-in results:`,
        `User ID: ${user.uid}`,
        `User Name: ${user.displayName}`,
        `User Thumbnail: ${user.photoURL}`,
        `User Anonymous: ${user.isAnonymous}`
    ].forEach(message => console.log(message));

    return {
        app,
        auth,
        creds,
        db,
        user
    }

}

// > ======================================================
// > Exports
// > ======================================================

export {
    RealtimeDatabase,
    initFirebase
}