const { initializeApp } = require("firebase/app");
const { getFirestore } = require("firebase/firestore");
const { getAuth } = require("firebase/auth");
const { getStorage } = require("firebase/storage");

// Firebase configuration
const firebaseConfig = {
  apiKey: process.env.API_PROVIDED_FIREBASE,
  authDomain: process.env.AUTH_PROVIDED_FIREBASE,
  projectId: process.env.PROJECTED_PROVIDED_FIREBASE,
  storageBucket: process.env.PROVIDED_FIREBASE,
  messagingSenderId: process.env.PROVIDED_FIREBASE_MSG,
  appId: process.env.APPID_PROVIDED_FIREBASE,
  measurementId: process.env.MEASUREMENT_PROVIDED_FIREBASE
};

// Initialize Firebase
const firebaseApp = initializeApp(firebaseConfig);

// Initialize services
const db = getFirestore(firebaseApp);
const auth = getAuth(firebaseApp);
const storage = getStorage(firebaseApp);

module.exports = {
  db,
  auth,
  storage,
  firebaseApp
};