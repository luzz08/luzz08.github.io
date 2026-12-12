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

const githubProvider = new GithubAuthProvider();

// ======== гит вход ========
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

// Проверка что все элементы найдены
console.log("Элементы формы:", {
  emailForm: !!emailForm,
  emailInput: !!emailInput,
  passwordInput: !!passwordInput,
  emailLoginBtn: !!emailLoginBtn,
  emailRegisterBtn: !!emailRegisterBtn,
  emailToggleBtn: !!emailToggleBtn,
  emailError: !!emailError
});

// Показать/скрыть форму email
emailToggleBtn.addEventListener('click', () => {
  emailForm.style.display = emailForm.style.display === 'none' ? 'flex' : 'none';
});

// Вход
emailLoginBtn.addEventListener('click', async () => {
  console.log("Кнопка входа нажата");
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  console.log("Попытка входа:", email);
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
      emailError.textContent = "Неверный email или пароль.";
    } else {
      emailError.textContent = `Ошибка входа: ${error.code || error.message}`;
    }
  }
});

// Регистрация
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
      emailError.textContent = "Этот email уже зарегистрирован. Попробуйте войти.";
    } else {
      emailError.textContent = `Ошибка регистрации: ${error.code || error.message}`;
    }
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
  console.log("onAuthStateChanged:", user ? user.email : "нет пользователя");

  const loginArea = document.getElementById('login-area');
  const mainContent = document.getElementById('main-content');
  const userName = document.getElementById('user-name');

  console.log("Элементы интерфейса:", {
    loginArea: !!loginArea,
    mainContent: !!mainContent,
    userName: !!userName
  });

  if (!loginArea || !mainContent || !userName) {
    console.error("Не найдены элементы интерфейса! Проверьте id в HTML.");
    return;
  }

  if (user) {
    loginArea.style.display = 'none';
    mainContent.style.display = 'block';
    userName.textContent = user.displayName || user.email || 'Пользователь';
  } else {
    loginArea.style.display = 'block';
    mainContent.style.display = 'none';
  }
});