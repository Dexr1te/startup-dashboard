import { initializeApp } from "firebase/app";
import { getAuth, signInWithEmailAndPassword } from "firebase/auth";

const firebaseConfig = {
//Keys
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

document.addEventListener('DOMContentLoaded', () => {
  const loginBtn = document.getElementById('loginBtn');
  const email = document.getElementById('email');
  const password = document.getElementById('password');

  if (!loginBtn) return; // на случай, если скрипт подключён не на странице логина

  loginBtn.onclick = () => {
    signInWithEmailAndPassword(auth, email.value, password.value)
      .then(userCredential => {
        const uid = userCredential.user.uid;
        localStorage.setItem('uid', uid); // сохраняем UID
        window.location.href = 'index.html'; // редирект на дашборд
      })
      .catch(error => {
        console.error(error);
        alert("Ошибка авторизации: " + error.message);
      });
  };
});
