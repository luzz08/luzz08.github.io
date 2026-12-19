import { initializeApp } from "https://www.gstatic.com/firebasejs/13.1.0/firebase-app.js";
import {
    getAuth, GithubAuthProvider, onAuthStateChanged, signOut,
    GoogleAuthProvider, signInWithPopup,
    signInWithEmailAndPassword, createUserWithEmailAndPassword
  } from "https://www.gstatic.com/firebasejs/13.1.0/firebase-auth.js";
import { getMessaging, getToken,   onMessage} from "https://www.gstatic.com/firebasejs/13.1.0/firebase-messaging.js";
import { getDatabase, ref, set } from "https://www.gstatic.com/firebasejs/13.1.0/firebase-database.js";
import {
    getFirestore, doc, setDoc, addDoc, collection, getDocs
  } from "https://www.gstatic.com/firebasejs/13.1.0/firebase-firestore.js";


const firebaseConfig = {
  apiKey: "AIzaSyDLobcX1w4HeIvIMzme37KpCKUVEPQ6ajE",
  authDomain: "sitemdk-7beab.firebaseapp.com",
  projectId: "sitemdk-7beab",
  storageBucket: "sitemdk-7beab.firebasestorage.app",
  messagingSenderId: "1087058702653",
  appId: "1:1087058702653:web:f6bd098955c7f30f1f1554",
  measurementId: "G-808LYD3455"
};

const VAPID_PUBLIC_KEY = "BGuz9u1FT7nWyHIdZctogMkvTM074XOwydVduvqR2c1NRYfScWrISdMf5WIbVaUX2tKvoTfLtlriYKqSxhdOFlE";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const messaging = getMessaging(app);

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
    emailError.textContent = error.code === "auth/invalid-credential"
      ? "Неверный email или пароль."
      : `Ошибка входа: ${error.code || error.message}`;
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
    emailError.textContent = error.code === "auth/email-already-in-use"
      ? "Этот email уже зарегистрирован. Попробуйте войти."
      : `Ошибка регистрации: ${error.code || error.message}`;
  }
});

// ======== Выход ========
document.getElementById('LOGOUTbtn').addEventListener('click', () => {
  signOut(auth)
    .then(() => console.log("Вы вышли из аккаунта"))
    .catch((error) => console.error("Ошибка выхода:", error));
});

// ======== Push-уведомления ========
const pushStatus = document.getElementById('push-status');

async function enablePush() {
    if (!('serviceWorker' in navigator) || !('Notification' in window)) {
      pushStatus.textContent = "Браузер не поддерживает push-уведомления.";
      return;
    }
    try {
      // 1. Сразу запрашиваем разрешение, пока жест клика активен!
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        pushStatus.textContent = "Вы отклонили уведомления.";
        return;
      }
  
      // 2. Только после этого регистрируем Service Worker
      const registration = await navigator.serviceWorker.register('./firebase-messaging-sw.js');
      console.log("Service Worker зарегистрирован:", registration);
  
      const token = await getToken(messaging, {
        vapidKey: VAPID_PUBLIC_KEY,
        serviceWorkerRegistration: registration
      });
  
      if (!token) {
        pushStatus.textContent = "Не удалось получить токен.";
        return;
      }
  
      console.log("FCM Token:", token);
      pushStatus.textContent = "Токен получен: " + token.slice(0, 20) + "...";
  
      const user = auth.currentUser;
      if (user) {
        await setDoc(doc(db, "users", user.uid), {
          pushToken: token,
          email: user.email || null,
          updatedAt: new Date()
        }, { merge: true });
        pushStatus.textContent += " | Токен сохранён в Firestore.";
      }
    } catch (err) {
      console.error("Ошибка push:", err);
      pushStatus.textContent = "Ошибка: " + (err.message || err);
    }
  }

document.getElementById('ENABLEpush').addEventListener('click', enablePush);

document.getElementById('TESTpush').addEventListener('click', async () => {
  if (Notification.permission !== 'granted') {
    pushStatus.textContent = "Сначала включите push-уведомления.";
    return;
  }
  const reg = await navigator.serviceWorker.getRegistration('./');
  if (reg) {
    reg.showNotification("Тестовое уведомление", {
      body: "Это локальное тестовое уведомление (без сервера).",
      icon: "./icon.png"
    });
  } else {
    pushStatus.textContent = "Service Worker не найден. Нажмите сначала «Включить push-уведомления».";
  }
});

onMessage(messaging, async (payload) => {
    console.log("Сообщение в foreground:", payload);
    const title = payload.notification?.title || "Новое уведомление";
    const body = payload.notification?.body || "";
    
    const reg = await navigator.serviceWorker.getRegistration();
    if (reg) {
      reg.showNotification(title, { body, icon: "./icon.png" });
    } else {
      console.log("Service Worker не найден для вывода уведомления.");
    }
  });

// ======== Отслеживание состояния входа ========
onAuthStateChanged(auth, (user) => {
  const loginArea = document.getElementById('login-area');
  const mainContent = document.getElementById('main-content');
  const userName = document.getElementById('user-name');

  if (!loginArea || !mainContent || !userName) {
    console.error("Не найдены элементы интерфейса!");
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

// ======== Firestore ========
document.getElementById('ADDcar')?.addEventListener('click', async () => {
  try {
    const docRef = await addDoc(collection(db, "cars"), {
      name: "BMW M5",
      year: 2024,
      createdAt: new Date()
    });
    console.log("Добавлена машина, ID:", docRef.id);
  } catch (e) {
    console.error("Ошибка добавления:", e);
  }
});

document.getElementById('LOADcars')?.addEventListener('click', async () => {
  const list = document.getElementById('cars-list');
  list.innerHTML = "";
  const snap = await getDocs(collection(db, "cars"));
  snap.forEach(d => {
    const li = document.createElement('li');
    li.textContent = `${d.data().name} (${d.data().year})`;
    list.appendChild(li);
  });
});
