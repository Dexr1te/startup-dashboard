$(document).ready(function () {
  const growth = JSON.parse(localStorage.getItem('growth'));

  if (!growth) {
    console.warn('No growth data in localStorage');
    return;
  }

  // ===== KPI =====
  $('#activeUsers span:first').text(growth.activeUsers);
  $('#inactiveUsers').text(growth.inactiveUsers);

  const total = growth.activeUsers + growth.inactiveUsers;
  $('#activeRate').text(Math.round((growth.activeUsers / total) * 100));
  $('#activeChange').text('↑ 8%');

  // ===== Sources =====
  $('#sourcesList').empty();
  $('#sourceFilter').empty().append('<option value="all">All Sources</option>');

  growth.sources.forEach(src => {
    $('#sourcesList').append(`
      <li class="flex justify-between">
        <span>${src.name}</span>
        <span class="font-bold">${src.users}</span>
      </li>
    `);

    $('#sourceFilter').append(`
      <option value="${src.name}">${src.name}</option>
    `);
  });

  // ===== Tabs =====
  $('.tab-btn').on('click', function () {
    $('.tab-btn').removeClass('bg-green-900 text-green-400');
    $(this).addClass('bg-green-900 text-green-400');

    const period = $(this).text().toLowerCase();
    renderChart(growth.history[period]);
  });

  // ===== Chart Render =====
  function renderChart(data) {
    const chart = $('#growthChart');
    chart.empty();

    const max = Math.max(...data);

    data.forEach(value => {
      const bar = $('<div class="bg-green-400 w-full rounded-t-lg"></div>');
      bar.css('height', '0%');
      chart.append(bar);

      bar.animate(
        { height: (value / max * 100) + '%' },
        600
      );
    });
  }

  // Initial render
  renderChart(growth.history.daily);
});
