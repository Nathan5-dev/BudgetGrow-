import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
    apiKey: "AIzaSyC3kuTOR4j9PFTPFeaaxqY2VEP03TWglN4",
    authDomain: "gdg-build-withai-2026.firebaseapp.com",
    projectId: "gdg-build-withai-2026",
    storageBucket: "gdg-build-withai-2026.firebasestorage.app",
    messagingSenderId: "723818884674",
    appId: "1:723818884674:web:5a9a4e1ab0719320a7c7db",
    measurementId: "G-Y1TL9N1CCE"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const provider = new GoogleAuthProvider();
