// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-analytics.js";
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
} from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";
import {
  getAuth,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
} from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyB_vUOZXvfkoga8RC33ws3HX2AO-NaL-lk",
  authDomain: "fir-auth-d0fa8.firebaseapp.com",
  projectId: "fir-auth-d0fa8",
  storageBucket: "fir-auth-d0fa8.appspot.com",
  messagingSenderId: "126838923257",
  appId: "1:126838923257:web:b6461f1cadaf738fd4e728",
  measurementId: "G-ZPZX9BM27X",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const auth = getAuth(app);
const db = getFirestore(app);

// DOM references
const loginForm = document.querySelectorAll(".login-signup")[0];
const signupForm = document.querySelectorAll(".login-signup")[1];
const nav_to_login = document.querySelector("#nav-to-login");
const nav_to_signup = document.querySelector("#nav-to-signup");
const login_submit = document.querySelector("#login-submit");
const signup_submit = document.querySelector("#signup-submit");
const login_loader = document.querySelectorAll(".loader")[0];
const signup_loader = document.querySelectorAll(".loader")[1];
const forgot_pwd = document.querySelector(".forgot-pwd");
const details = document.querySelector(".user-details");
const welcome_title = details.children[0];
const signout_btn = details.children[1];

// True while signup is creating the account, so the listener doesn't
// show the welcome panel before the username has been saved
let signingUp = false;

function showWelcome(name) {
  loginForm.style.display = "none";
  signupForm.style.display = "none";
  details.style.display = "block";
  welcome_title.textContent = `Welcome ${name}`;
}

function showLogin() {
  details.style.display = "none";
  signupForm.style.display = "none";
  loginForm.style.display = "block";
}

// Firebase calls this on page load and on every login/logout
onAuthStateChanged(auth, async (user) => {
  if (signingUp) return;
  if (!user) {
    showLogin();
    return;
  }

  let uname = "";
  try {
    const snap = await getDoc(doc(db, "users", user.uid));
    if (snap.exists()) uname = snap.data().userName;
  } catch (err) {
    console.error("Could not load profile:", err);
  }
  showWelcome(uname || user.email);
});

// Attached once, so clicks never stack up
signout_btn.addEventListener("click", () => signOut(auth));

// Form switching
nav_to_signup.addEventListener("click", () => {
  loginForm.style.display = "none";
  signupForm.style.display = "block";
  document.querySelector("#login").reset();
});

nav_to_login.addEventListener("click", () => {
  loginForm.style.display = "block";
  signupForm.style.display = "none";
  document.querySelector("#signup").reset();
});

// Signup
signup_submit.addEventListener("click", async (event) => {
  event.preventDefault();
  signup_submit.style.display = "none";
  signup_loader.style.display = "block";

  const userName = document.querySelector("#signup-username").value;
  const email = document.querySelector("#signup-email").value;
  const password = document.querySelector("#signup-pwd").value;

  signingUp = true;
  try {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await setDoc(doc(db, "users", cred.user.uid), { userName, email });
    // Sign out so the user logs in explicitly, as the original flow intended
    await signOut(auth);
    signingUp = false;

    await swal({ title: "Account Created Successfully", icon: "success" });
    document.querySelector("#signup").reset();
    signupForm.style.display = "none";
    loginForm.style.display = "block";
  } catch (err) {
    // If the account was created but the profile save failed, don't leave them signed in
    if (auth.currentUser) await signOut(auth);
    signingUp = false;
    await swal({ title: "Signup failed", text: err.message, icon: "error" });
  } finally {
    signup_submit.style.display = "block";
    signup_loader.style.display = "none";
  }
});

// Login
login_submit.addEventListener("click", async (event) => {
  event.preventDefault();
  login_submit.style.display = "none";
  login_loader.style.display = "block";

  const email = document.querySelector("#login-email").value;
  const password = document.querySelector("#login-pwd").value;

  try {
    await signInWithEmailAndPassword(auth, email, password);
    // The listener shows the welcome panel
    await swal({ title: "Successfully logged in", icon: "success" });
  } catch (err) {
    await swal({ title: "Login failed", text: err.message, icon: "error" });
  } finally {
    document.querySelector("#login").reset();
    login_submit.style.display = "block";
    login_loader.style.display = "none";
  }
});

// Forgot password
forgot_pwd.addEventListener("click", async () => {
  const val = await swal({
    title: "Reset password",
    content: {
      element: "input",
      attributes: {
        placeholder: "Type your Email",
        type: "email",
      },
    },
  });

  // User closed the prompt without typing anything
  if (!val) return;

  try {
    await sendPasswordResetEmail(auth, val);
    await swal({ title: "Check your email", icon: "success" });
  } catch (err) {
    await swal({ title: "Reset failed", text: err.message, icon: "error" });
  }
});
