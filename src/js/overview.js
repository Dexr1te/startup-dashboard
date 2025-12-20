import { loadUserData } from "./storage.js";

$(document).ready(async function() {
  const growth = JSON.parse(localStorage.getItem('growth'));
  const overview = JSON.parse(localStorage.getItem('overview'));




  $('#totalUsers').text(overview.totalUsers);
  $('#monthlyRevenue').text(`$${overview.monthlyRevenue}`);
  $('#growthRate').text(`${overview.growthRate}%`);
  $('#burnRate').text(`$${overview.burnRate}`);

  // Прогресс-бары
  animateBar('#totalUsersBar', overview.totalUsers, 5000);
  animateBar('#revenueBar', overview.monthlyRevenue, 10000);
  animateBar('#growthBar', overview.growthRate, 100);
  animateBar('#burnBar', overview.burnRate, 5000);

  // User Activity Donut Chart
  const ctx = document.getElementById('userActivityChart').getContext('2d');
  new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['Active Users', 'Inactive Users'],
      datasets: [{
        data: [growth.activeUsers, growth.inactiveUsers],
        backgroundColor: ['#10B981', '#F59E0B'], // зелёный и оранжевый
        borderColor: ['#10B981', '#F59E0B'],
        borderWidth: 2
      }]
    },
    options: {
      cutout: '70%',
      plugins: {
        legend: {
          position: 'bottom',
          labels: { color: '#D1D5DB' } // цвет текста легенды
        }
      }
    }
  });
});

// Функция для анимации прогресс-бара
function animateBar(selector, value, max) {
  const percent = Math.min(Math.round((value / max) * 100), 100);
  $(selector).animate({ width: percent + '%' }, 800);
}
