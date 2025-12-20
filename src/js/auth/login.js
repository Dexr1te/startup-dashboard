import { auth } from "./firebase";
import { signInWithEmailAndPassword }from "https://www.gstatic.com/firebasejs/9.23.0/firebase-auth.js";

    const errorEl = document.getElementById('error');

    document.getElementById('loginBtn').onclick = () => {
      signInWithEmailAndPassword(
        auth,
        email.value,
        password.value
      )
        .then(() => {
          window.location.href = "index.html";
        })
        .catch(err => {
          errorEl.textContent = err.message;
          errorEl.classList.remove('hidden');
        });
    };