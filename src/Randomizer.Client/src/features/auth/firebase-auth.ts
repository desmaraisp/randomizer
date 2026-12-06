import { browserSessionPersistence, connectAuthEmulator, getAuth, setPersistence } from "@firebase/auth";
import { initializeApp } from "@firebase/app";

const firebaseConfig = {
  apiKey: "AIzaSyDJ3tcE8H3N93onJuXtE1ePvSJxVFG4h_s",
  authDomain: "randomizer-543904.firebaseapp.com",
  projectId: "randomizer-543904",
  storageBucket: "randomizer-543904.firebasestorage.app",
  messagingSenderId: "1006590524048",
  appId: "1:1006590524048:web:44fde8ed7019f4c70c3615"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
setPersistence(auth, browserSessionPersistence);

if (import.meta.env.DEV) {
	connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
}

export { auth };