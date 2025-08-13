// Select DOM elements
const balanceEl = document.getElementById('balance');
const incomeEl = document.getElementById('income');
const expenseEl = document.getElementById('expense');
const form = document.getElementById('transaction-form');
const descriptionInput = document.getElementById('description');
const amountInput = document.getElementById('amount');
const transactionList = document.getElementById('transaction-list');
const filterMonth = document.getElementById('filter-month');
const filterCategory = document.getElementById('filter-category');
const resetBtn = document.getElementById('reset-data');
let editId = null;

// Chart setup
const chartCtx = document.getElementById('financeChart').getContext('2d');
let financeChart = new Chart(chartCtx, {
  type: 'bar',
  data: {
    labels: ['Income', 'Expenses'],
    datasets: [{
      label: 'Money Flow',
      data: [0, 0],
      backgroundColor: ['#2ecc71', '#e74c3c'],
      borderColor: ['#27ae60', '#c0392b'],
      borderWidth: 1
    }]
  },
  options: {
    responsive: true,
    maintainAspectRatio: false
  }
});

// Load from localStorage or initialize
let transactions = JSON.parse(localStorage.getItem('transactions')) || [];

// Save to localStorage
function saveToLocalStorage() {
  localStorage.setItem('transactions', JSON.stringify(transactions));
}

// Update totals and chart
function updateValues() {
  const amounts = transactions.map(t => t.amount);
  const total = amounts.reduce((acc, val) => acc + val, 0).toFixed(2);
  const income = amounts.filter(val => val > 0).reduce((acc, val) => acc + val, 0).toFixed(2);
  const expense = (amounts.filter(val => val < 0).reduce((acc, val) => acc + val, 0) * -1).toFixed(2);

  balanceEl.textContent = `R${total}`;
  balanceEl.style.color = parseFloat(total) >= 0 ? 'green' : 'red';
  incomeEl.textContent = `R${income}`;
  expenseEl.textContent = `R${expense}`;

  financeChart.data.datasets[0].data = [parseFloat(income), parseFloat(expense)];
  financeChart.update();
}

// Render all transactions
function updateUI() {
  transactionList.innerHTML = '';

  let filtered = transactions.filter(t => {
    return (!filterMonth.value || t.date.startsWith(filterMonth.value)) &&
           (!filterCategory.value || t.category === filterCategory.value);
  });

  filtered.forEach(t => addTransactionToDOM(t));

  populateMonthFilter();
  updateValues();
  saveToLocalStorage();
}

// Add transaction to DOM with animation
function addTransactionToDOM(t) {
  const li = document.createElement('li');
  li.classList.add('transaction-item', 'fade-in');
  li.style.display = "flex";
  li.style.justifyContent = "space-between";
  li.style.alignItems = "center";

  li.innerHTML = `
    <div class="transaction-info">
      <span class="text">${t.description}</span>
      <span class="amount ${t.amount < 0 ? 'text-red' : 'text-green'}">
        R${Math.abs(t.amount).toFixed(2)}
      </span>
    </div>
    <div class="transaction-actions">
      <button onclick="deleteTransaction(${t.id}, this)" class="btn delete">🗑️</button>
      <button onclick="editTransaction(${t.id})" class="btn edit">✏️</button>
    </div>
  `;

  transactionList.appendChild(li);
}

// Delete with animation
function deleteTransaction(id, btn) {
  const li = btn.closest('li');
  li.classList.add('fade-out');
  setTimeout(() => {
    transactions = transactions.filter(t => t.id !== id);
    updateUI();
  }, 300);
}

function editTransaction(id) {
  const transaction = transactions.find(t => t.id === id);
  if (!transaction) return;

  descriptionInput.value = transaction.description;
  amountInput.value = transaction.amount;
  document.getElementById('category').value = transaction.category;
  document.getElementById('date').value = transaction.date;

  editId = id;
}

function populateMonthFilter() {
  const months = [...new Set(transactions.map(t => t.date.slice(0, 7)))];
  filterMonth.innerHTML = '<option value="">All Months</option>';
  months.forEach(m => {
    filterMonth.innerHTML += `<option value="${m}">${m}</option>`;
  });
}

resetBtn.addEventListener('click', () => {
  if (confirm('Are you sure you want to clear all transactions?')) {
    transactionList.classList.add('fade-out');
    setTimeout(() => {
      transactions = [];
      updateUI();
      transactionList.classList.remove('fade-out');
    }, 300);
  }
});

form.addEventListener('submit', function(e) {
  e.preventDefault();

  const description = descriptionInput.value.trim();
  const amount = parseFloat(amountInput.value);
  const category = document.getElementById('category').value;
  const date = document.getElementById('date').value;

  if (description === '' || isNaN(amount)) {
    alert('Please enter a valid description and amount');
    return;
  }

  if (editId !== null) {
    const index = transactions.findIndex(t => t.id === editId);
    if (index !== -1) {
      transactions[index] = { id: editId, description, amount, category, date };
    }
    editId = null;
  } else {
    transactions.push({ id: Date.now(), description, amount, category, date });
  }

  descriptionInput.value = '';
  amountInput.value = '';
  document.getElementById('category').value = '';
  document.getElementById('date').value = '';

  updateUI();
});

// Dark Mode Toggle
const toggleDarkModeBtn = document.getElementById("toggle-dark-mode");

toggleDarkModeBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");

    // Save mode to localStorage
    const isDarkMode = document.body.classList.contains("dark-mode");
    localStorage.setItem("darkMode", isDarkMode ? "enabled" : "disabled");
});

// Load dark mode preference on page load
if (localStorage.getItem("darkMode") === "enabled") {
    document.body.classList.add("dark-mode");
}


filterMonth.addEventListener('change', updateUI);
filterCategory.addEventListener('change', updateUI);

updateUI();
