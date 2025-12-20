import { initializeApp } from "firebase/app";
import { getAuth, signInWithEmailAndPassword } from "firebase/auth";

const firebaseConfig = {
  // Keys
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

document.addEventListener('DOMContentLoaded', () => {
  const loginBtn = document.getElementById('loginBtn');
  const email = document.getElementById('email');
  const password = document.getElementById('password');

  if (!loginBtn) return; 

  loginBtn.onclick = () => {
    signInWithEmailAndPassword(auth, email.value, password.value)
      .then(userCredential => {
        const uid = userCredential.user.uid;
        localStorage.setItem('uid', uid); 
        window.location.href = 'index.html'; 
      })
      .catch(error => {
        console.error(error);
        alert("Ошибка авторизации: " + error.message);
      });
  };
});
