import { getAuth, signOut } from "firebase/auth";
import { app } from "./firebase";

const auth = getAuth(app);

document.addEventListener('DOMContentLoaded', () => {
  const logoutBtn = document.getElementById('logoutBtn');
  if (!logoutBtn) return;

  logoutBtn.addEventListener('click', async () => {
    try {
      await signOut(auth);

      // чистим локальные данные
      localStorage.clear();
      sessionStorage.clear();

      // редирект на логин
      window.location.replace('/src/components/login.html');
    } catch (err) {
      console.error('Logout error:', err);
      alert('Ошибка при выходе');
    }
  });
});
