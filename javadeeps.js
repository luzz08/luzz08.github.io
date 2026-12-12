import { initializeApp } from "https://www.gstatic.com/firebasejs/13.2.0/firebase-app.js";
import {
  getAuth,
  signInWithPopup,
  GithubAuthProvider,
  signOut,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/13.2.0/firebase-auth.js";
import {
  getFirestore,
  collection,
  addDoc,
  getDocs
} from "https://www.gstatic.com/firebasejs/13.2.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDLobcX1w4HeIvIMzme37KpCKUVEPQ6ajE",
  authDomain: "sitemdk-7beab.firebaseapp.com",
  projectId: "sitemdk-7beab",
  storageBucket: "sitemdk-7beab.firebasestorage.app",
  messagingSenderId: "1087058702653",
  appId: "1:1087058702653:web:f6bd098955c7f30f1f1554",
  measurementId: "G-808LYD3455"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const githubProvider = new GithubAuthProvider();

// ======== GitHub вход ========
document.getElementById('LOGINgit').addEventListener('click', async () => {
  try {
    const result = await signInWithPopup(auth, githubProvider);
    console.log("GitHub вход:", result.user.displayName, result.user.email);
  } catch (error) {
    console.error("GitHub ошибка:", error.code, error.message);
    alert(`Ошибка входа через GitHub: ${error.code || error.message}`);
  }
});

// ======== Вход по почте ========
const emailForm = document.getElementById('email-form');
const emailInput = document.getElementById('email-input');
const passwordInput = document.getElementById('password-input');
const emailLoginBtn = document.getElementById('EMAILlogin');
const emailRegisterBtn = document.getElementById('EMAILregister');
const emailToggleBtn = document.getElementById('LOGINemail');
const emailError = document.getElementById('email-error');

emailToggleBtn.addEventListener('click', () => {
  emailForm.style.display = emailForm.style.display === 'none' ? 'flex' : 'none';
});

emailLoginBtn.addEventListener('click', async () => {
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  if (!email || !password) {
    emailError.textContent = "Введите email и пароль.";
    return;
  }
  try {
    const result = await signInWithEmailAndPassword(auth, email, password);
    console.log("Email вход:", result.user.email);
    emailError.textContent = "";
    emailForm.style.display = 'none';
  } catch (error) {
    console.error("Email ошибка входа:", error.code, error.message);
    if (error.code === "auth/invalid-credential") {
      emailError.textContent = "Неверный адрес электронной почты или пароль";
    } else {
      emailError.textContent = `Ошибка входа: ${error.code || error.message}`;
    }
  }
});

emailRegisterBtn.addEventListener('click', async () => {
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  if (!email || !password) {
    emailError.textContent = "Введите email и пароль.";
    return;
  }
  if (password.length < 6) {
    emailError.textContent = "Пароль должен быть не короче 6 символов.";
    return;
  }
  try {
    const result = await createUserWithEmailAndPassword(auth, email, password);
    console.log("Email регистрация:", result.user.email);
    emailError.textContent = "";
    emailForm.style.display = 'none';
  } catch (error) {
    console.error("Email ошибка регистрации:", error.code, error.message);
    if (error.code === "auth/email-already-in-use") {
      emailError.textContent = "Этот адрес электронной почты уже зарегистрирован, попробуйте войти напрямую";
    } else {
      emailError.textContent = `Ошибка регистрации: ${error.code || error.message}`;
    }
  }
});

// ======== Firestore: запись и чтение ========
const carsList = document.getElementById('cars-list');

document.getElementById('ADDcar').addEventListener('click', async () => {
  try {
    const docRef = await addDoc(collection(db, "cars"), {
      name: "BMW M5",
      price: 100000,
      createdAt: new Date()
    });
    console.log("Данные записаны, ID:", docRef.id);
    alert("Тестовая машина добавлена в Firestore. Нажмите «Загрузить список».");
  } catch (e) {
    console.error("Ошибка записи:", e);
    alert(`Ошибка записи: ${e.code || e.message}`);
  }
});

document.getElementById('LOADcars').addEventListener('click', async () => {
  carsList.innerHTML = "";
  try {
    const querySnapshot = await getDocs(collection(db, "cars"));
    if (querySnapshot.empty) {
      carsList.innerHTML = "<li>Коллекция пуста</li>";
      return;
    }
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      const li = document.createElement('li');
      li.textContent = `${data.name || "Без названия"} — ${data.price ?? "?"} (ID: ${doc.id})`;
      carsList.appendChild(li);
    });
    console.log("Загружено документов:", querySnapshot.size);
  } catch (e) {
    console.error("Ошибка чтения:", e);
    alert(`Ошибка чтения: ${e.code || e.message}`);
  }
});

// ======== Выход ========
document.getElementById('LOGOUTbtn').addEventListener('click', () => {
  signOut(auth)
    .then(() => console.log("Вы вышли из аккаунта"))
    .catch((error) => console.error("Ошибка выхода:", error));
});

// ======== Отслеживание состояния входа ========
onAuthStateChanged(auth, (user) => {
  const loginArea = document.getElementById('login-area');
  const mainContent = document.getElementById('main-content');
  const userName = document.getElementById('user-name');

  if (user) {
    loginArea.style.display = 'none';
    mainContent.style.display = 'block';
    userName.textContent = user.displayName || user.email || 'Пользователь';
  } else {
    loginArea.style.display = 'block';
    mainContent.style.display = 'none';
  }
});