import './assets/main.css'
import { createApp } from 'vue'
import { initializeApp } from "firebase/app";
import { VueFire } from 'vuefire';
import App from './App.vue'
import router from './router'

const firebaseConfig = {
  apiKey: "AIzaSyDuygsYoqqAY9NMOnb3bqvVQiXQvgBl3IM",
  authDomain: "silvergym-45ea6.firebaseapp.com",
  projectId: "silvergym-45ea6",
  storageBucket: "silvergym-45ea6.firebasestorage.app",
  messagingSenderId: "133377739138",
  appId: "1:133377739138:web:1a7e2306bbb0f54e7e679b"
};


const firebaseApp = initializeApp(firebaseConfig);

const app = createApp(App)

app.use(router)
app.use(VueFire, {
  firebaseApp,
  modules: [],
})
app.mount('#app')
