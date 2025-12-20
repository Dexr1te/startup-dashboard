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

    const rawRevenue = startup.revenue || {};

    const revenue = {
      income: Number(rawRevenue.income || 0),
      expenses: Number(rawRevenue.expenses || 0),
      profit:
        rawRevenue.profit !== undefined
          ? Number(rawRevenue.profit)
          : Number(rawRevenue.income || 0) - Number(rawRevenue.expenses || 0),

      mrr:
        rawRevenue.mrr !== undefined
          ? Number(rawRevenue.mrr)
          : Math.max(
              0,
              (Number(rawRevenue.income || 0) -
                Number(rawRevenue.expenses || 0)) / 12
            ),

      categories: Array.isArray(rawRevenue.categories)
        ? rawRevenue.categories
        : ["Sales", "Marketing", "R&D", "Other"],

      transactions: Array.isArray(rawRevenue.transactions)
        ? rawRevenue.transactions
        : []
    };

    const product = {
      completedFeatures: startup.completedFeatures || 0,
      totalFeatures: startup.totalFeatures || 0,
      tasks: startup.tasks || []
    };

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

loadUserData();
