import { getFirestore, doc, getDoc } from "firebase/firestore";
import { app } from "../js/auth/firebase";

const db = getFirestore(app);

export async function loadUserData() {
  const uid = localStorage.getItem('uid');

  if (!uid) {
    console.warn("Нет UID, редирект на login");
    window.location.href = 'login.html';
    return null;
  }

  try {
    const userDoc = await getDoc(doc(db, 'users', uid));

    if (!userDoc.exists()) {
      console.error("Документ пользователя не найден!");
      return null;
    }

    const data = userDoc.data();

    // Данные лежат в data.startup
    const startup = data.startup || {};

    const overview = {
      totalUsers: startup.totalUsers,
      monthlyRevenue: startup.monthlyRevenue,
      growthRate: startup.growthRate,
      burnRate: startup.burnRate
    };

    const growth = {
      activeUsers: startup.activeUsers,
      inactiveUsers: startup.inactiveUsers,
      sources: startup.sources || [],
      history: startup.history || { daily: [], weekly: [], monthly: [] }
    };

    const revenue = {
      income: startup.income || 0,
      expenses: startup.expenses || 0,
      profit: startup.profit || 0,
      mrr: startup.mrr || 0
    };

    const product = {
      completedFeatures: startup.completedFeatures || 0,
      totalFeatures: startup.totalFeatures || 0,
      tasks: startup.tasks || []
    };

    // Сохраняем в localStorage для использования в dashboard
    localStorage.setItem('overview', JSON.stringify(overview));
    localStorage.setItem('growth', JSON.stringify(growth));
    localStorage.setItem('revenue', JSON.stringify(revenue));
    localStorage.setItem('product', JSON.stringify(product));

    return { overview, growth, revenue, product };

  } catch (error) {
    console.error("Ошибка при загрузке данных:", error);
    return null;
  }
}

// Вызов функции для загрузки данных
loadUserData();
