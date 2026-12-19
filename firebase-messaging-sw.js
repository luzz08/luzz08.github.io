importScripts("https://gstatic.com");
importScripts("https://gstatic.com");

firebase.initializeApp({
  apiKey: "AIzaSyDLobcX1w4HeIvIMzme37KpCKUVEPQ6ajE",
  authDomain: "https://firebaseapp.com",
  projectId: "sitemdk-7beab",
  storageBucket: "sitemdk-7beab.firebasestorage.app",
  messagingSenderId: "1087058702653",
  appId: "1:1087058702653:web:f6bd098955c7f30f1f1554"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log("Фоновое сообщение получено:", payload);
  const title = payload.notification?.title || "Новое уведомление";
  const options = {
    body: payload.notification?.body || ""
  };
  self.registration.showNotification(title, options);
});
