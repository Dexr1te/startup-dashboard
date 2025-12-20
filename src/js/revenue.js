$(document).ready(function () {
    const FIN_KEY = 'finance';
    const LEGACY_KEY = 'revenue';
  
    function loadFinance() {
      const legacy = localStorage.getItem(LEGACY_KEY);
      if (legacy) {
        try {
          const r = JSON.parse(legacy);
          const migrated = {
            income: Number(r.income || 0),
            expenses: Number(r.expenses || 0),
            profit: Number(r.profit || 0),
            mrr: Number(r.mrr || 0),
            categories: Array.isArray(r.categories) ? r.categories : ['Sales', 'Marketing', 'R&D', 'Other'],
            transactions: Array.isArray(r.transactions) ? r.transactions : []
          };
          localStorage.setItem(FIN_KEY, JSON.stringify(migrated));
          localStorage.removeItem(LEGACY_KEY);
          return migrated;
        } catch (e) {
          console.warn('Legacy revenue parse failed', e);
        }
      }
  
      const raw = localStorage.getItem(FIN_KEY);
      if (!raw) {
        const init = {
          income: 0,
          expenses: 0,
          profit: 0,
          mrr: 0,
          categories: ['Sales', 'Marketing', 'R&D', 'Other'],
          transactions: []
        };
        localStorage.setItem(FIN_KEY, JSON.stringify(init));
        return init;
      }
  
      try {
        const obj = JSON.parse(raw);
        if (!Array.isArray(obj.transactions)) obj.transactions = [];
        if (!Array.isArray(obj.categories)) obj.categories = ['Sales', 'Marketing', 'R&D', 'Other'];
        return obj;
      } catch (e) {
        console.error('Invalid finance in localStorage, resetting', e);
        const init = {
          income: 0,
          expenses: 0,
          profit: 0,
          mrr: 0,
          categories: ['Sales', 'Marketing', 'R&D', 'Other'],
          transactions: []
        };
        localStorage.setItem(FIN_KEY, JSON.stringify(init));
        return init;
      }
    }
  
    function saveFinance(f) {
      try {
        localStorage.setItem(FIN_KEY, JSON.stringify(f));
      } catch (e) {
        console.error('Failed to save finance', e);
      }
    }
  
    let finance = loadFinance();
  
    const $income = $('#income');
    const $expenses = $('#expenses');
    const $profit = $('#profit');
    const $mrr = $('#mrr');
    const $transactionsList = $('#transactions-list');
    const $categoriesList = $('#categories-list');
    const $forecastSlider = $('#forecast-slider');
    const $forecastValue = $('#forecast-value');
    const $forecastChart = $('#forecast-chart');
  
    function renderAll() {
      renderCards();
      renderCategories();
      renderTransactions();
      renderForecast(+($forecastSlider.val() || 3));
    }
  
    function renderCards() {
      animateNumber($income, finance.income);
      animateNumber($expenses, finance.expenses);
      animateNumber($profit, finance.profit);
      animateNumber($mrr, finance.mrr);
  
      $profit.removeClass('text-green-400 text-red-400 text-yellow-400');
      if (finance.profit > 0) $profit.addClass('text-green-400');
      else if (finance.profit < 0) $profit.addClass('text-red-400');
      else $profit.addClass('text-yellow-400');
  
      const $barIncome = $('#bar-income');
      const $barExpenses = $('#bar-expenses');
      if ($barIncome.length && $barExpenses.length) {
        const max = Math.max(1, Math.abs(finance.income), Math.abs(finance.expenses));
        $barIncome.css('width', (Math.abs(finance.income) / max * 100) + '%');
        $barExpenses.css('width', (Math.abs(finance.expenses) / max * 100) + '%');
      }
    }
  
    function animateNumber($el, target) {
      const start = parseFloat($el.data('anim')) || parseFloat($el.text().replace(/[^0-9.-]+/g, "")) || 0;
      const duration = 500;
      const startTime = performance.now();
  
      function step(now) {
        const t = Math.min(1, (now - startTime) / duration);
        const value = start + (target - start) * t;
        $el.text('$' + value.toFixed(2));
        if (t < 1) requestAnimationFrame(step);
        else $el.data('anim', target);
      }
      requestAnimationFrame(step);
    }
  
    function renderCategories() {
      if (!$categoriesList.length) return;
      $categoriesList.empty();
      finance.categories.forEach(cat => {
        const total = finance.transactions
          .filter(t => t.category === cat)
          .reduce((s, t) => s + (t.type === 'income' ? t.amount : -t.amount), 0);
        const color = total >= 0 ? 'text-green-400' : 'text-red-400';
        $categoriesList.append(`<span class="px-3 py-1 bg-gray-700 rounded text-sm">${cat} <span class="${color} ml-2 font-medium">$${total.toFixed(2)}</span></span>`);
      });
    }
  
    function renderTransactions() {
      if (!$transactionsList.length) return;
      $transactionsList.empty();
      if (!finance.transactions.length) {
        $transactionsList.append('<li class="text-sm text-gray-400">No transactions yet</li>');
        return;
      }
  
      finance.transactions.slice().reverse().forEach(tx => {
        const amount = Number(tx.amount) || 0;
        const sign = tx.type === 'income' ? '+' : '-';
        const color = tx.type === 'income' ? 'text-green-400' : 'text-red-400';
        const dateStr = tx.date ? new Date(tx.date).toLocaleString() : '';
        const notePart = tx.note ? '· ' + tx.note : '';
        $transactionsList.append(`
          <li class="flex items-center justify-between p-2 border rounded bg-gray-800">
            <div>
              <div class="text-sm ${color} font-medium">${sign}$${amount.toFixed(2)} <span class="text-xs text-gray-400">· ${tx.category}</span></div>
              <div class="text-xs text-gray-500">${dateStr} ${notePart}</div>
            </div>
          </li>
        `);
      });
    }
  
    function renderForecast(months = 3) {
      if (!$forecastChart.length) return;
      $forecastChart.empty();
      const monthlyAvg = computeMonthlyAverageProfit();
      const values = [];
      for (let i = 1; i <= months; i++) values.push(monthlyAvg * i);
      const maxAbs = Math.max(1, ...values.map(v => Math.abs(v)));
      values.forEach((v, idx) => {
        const percent = Math.max(6, (Math.abs(v) / maxAbs) * 100);
        const color = v >= 0 ? 'bg-green-400' : 'bg-red-500';
        const amountLabel = `$${v.toFixed(2)}`;
        const $bar = $(`<div class="${color} rounded-t text-xs text-black flex items-end justify-center" title="${amountLabel}">${idx + 1}</div>`);
        $bar.css({ width: `${Math.floor(100 / months)}%`, height: `${percent}%`, transition: 'height 400ms' });
        $forecastChart.append($bar);
      });
    }
  
    function computeMonthlyAverageProfit() {
      if (!finance.transactions.length) return 0;
      const byMonth = {};
      finance.transactions.forEach(t => {
        const d = new Date(t.date);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        byMonth[key] = (byMonth[key] || 0) + (t.type === 'income' ? t.amount : -t.amount);
      });
      const months = Object.keys(byMonth).length || 1;
      return Object.values(byMonth).reduce((s, v) => s + v, 0) / months;
    }
  
    $forecastSlider.on('input change', function () {
      const months = +$(this).val();
      $forecastValue.text(months);
      renderForecast(months);
    });
  
    renderAll();
  
    saveFinance(finance);
  });
  