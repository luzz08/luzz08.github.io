import { initializeApp } from "https://www.gstatic.com/firebasejs/13.2.0/firebase-app.js";
import { getAuth, signInWithPopup, GithubAuthProvider, signOut, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/13.2.0/firebase-auth.js";
import { getDatabase, ref, push, onValue } from "https://www.gstatic.com/firebasejs/13.2.0/firebase-database.js";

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
const db = getDatabase(app);
const productsRef = ref(db, 'products');

const githubProvider = new GithubAuthProvider();

document.getElementById('LOGINgit').addEventListener('click', () => signInWithPopup(auth, githubProvider).catch(console.error));
document.getElementById('LOGOUTbtn').addEventListener('click', () => signOut(auth));

document.getElementById('LOGINemail').addEventListener('click', async () => {
  const email = document.getElementById('login-email').value;
  const pass = document.getElementById('login-password').value;
  if (!email || !pass) return alert("Заполните Email и Пароль!");
  try {
    await signInWithEmailAndPassword(auth, email, pass);
  } catch (err) {
    if (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
      try {
        await createUserWithEmailAndPassword(auth, email, pass);
      } catch (regErr) {
        alert("Ошибка регистрации: " + regErr.message);
      }
    } else {
      alert("Ошибка входа: " + err.message);
    }
  }
});

onAuthStateChanged(auth, (user) => {
  document.getElementById('login-area').style.display = user ? 'none' : 'block';
  document.getElementById('main-content').style.display = user ? 'block' : 'none';
  document.getElementById('admin-panel').style.display = user ? 'block' : 'none';
  if (user) document.getElementById('user-name').textContent = user.email;
});

document.getElementById('product-form').addEventListener('submit', (e) => {
  e.preventDefault();
  push(productsRef, {
    name: document.getElementById('prod-name').value,
    qty: document.getElementById('prod-qty').value,
    price: Number(document.getElementById('prod-price').value),
    tag: document.getElementById('prod-tag').value,
    img: "images/products/filadelfia.jpg"
  }).then(() => document.getElementById('product-form').reset());
});

onValue(productsRef, (snap) => {
  const container = document.getElementById('dishes-container');
  container.innerHTML = '';
  const data = snap.val();
  if (data) {
    Object.values(data).forEach(item => {
      container.innerHTML += `
        <div class="dish-card">
          ${item.tag ? `<div class="badge ${item.tag === 'НОВИНКА' ? 'new' : ''}">${item.tag}</div>` : ''}
          <div class="dish-img"><img src="${item.img}" alt="${item.name}"></div>
          <div class="dish-info">
            <div>
              <div class="dish-name">${item.name}</div>
              <div class="dish-weight">${item.qty}</div>
            </div>
          </div>
          <div class="dish-price-row">
            <div class="price">${item.price} ₽</div>
            <button class="add-btn">+</button>
          </div>
        </div>`;
    });
  }
});
