// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCnWraOEENmmbZBDqJM7bR6T2qo8RJEM54",
  authDomain: "finalyearproject-c4f81.firebaseapp.com",
  projectId: "finalyearproject-c4f81",
  storageBucket: "finalyearproject-c4f81.firebasestorage.app",
  messagingSenderId: "621391530000",
  appId: "1:621391530000:web:b28050472eeab87f136295",
  measurementId: "G-J22FWYFDF5"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Storage and get a reference to the service
export const storage = getStorage(app);
export default app;
