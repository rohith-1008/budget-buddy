let expenses = JSON.parse(localStorage.getItem("expenses")) || [];
let categories = JSON.parse(localStorage.getItem("categories")) || [
  "Food", "Transport", "Utilities", "Entertainment", "Shopping", "Healthcare", "Education", "Others"
];

const form = document.getElementById("expense-form");
const list = document.getElementById("expense-list");
const totalDisplay = document.getElementById("total");
const categorySelect = document.getElementById("category");
const chartCanvas = document.getElementById("categoryChart");
const dateFilter = document.getElementById("filter-date");
let sortAscending = true;

// 1. Render Categories
function renderCategoryDropdown() {
  categorySelect.innerHTML = `<option value="">Select Category</option>`;
  categories.forEach(cat => {
    const opt = document.createElement("option");
    opt.value = cat;
    opt.textContent = cat;
    categorySelect.appendChild(opt);
  });
}

// 2. Add Category
document.getElementById("add-category").addEventListener("click", () => {
  const newCat = document.getElementById("new-category").value.trim();
  if (newCat && !categories.includes(newCat)) {
    categories.push(newCat);
    localStorage.setItem("categories", JSON.stringify(categories));
    document.getElementById("new-category").value = "";
    renderCategoryDropdown();
  } else {
    alert("Category is empty or already exists.");
  }
});

// 3. Render Expenses
function renderExpenses(filtered = null) {
  list.innerHTML = "";
  let total = 0;
  const source = filtered || expenses;

  source.forEach((exp, index) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${exp.title}</td>
      <td>₹${parseFloat(exp.amount).toFixed(2)}</td>
      <td>${exp.date}</td>
      <td>${exp.category}</td>
      <td><button onclick="deleteExpense(${index})">❌</button></td>
    `;
    list.appendChild(tr);
    total += parseFloat(exp.amount);
  });

  totalDisplay.textContent = total.toFixed(2);
  updateChart(source);
}

// 4. Delete
function deleteExpense(index) {
  expenses.splice(index, 1);
  localStorage.setItem("expenses", JSON.stringify(expenses));
  renderExpenses();
}

// 5. Submit Form
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const title = document.getElementById("title").value.trim();
  const amount = document.getElementById("amount").value;
  const date = document.getElementById("date").value;
  const category = categorySelect.value;

  if (!title || !amount || !date || !category) {
    alert("All fields are required.");
    return;
  }

  expenses.push({ title, amount, date, category });
  localStorage.setItem("expenses", JSON.stringify(expenses));
  form.reset();
  renderExpenses();
});

// 6. Dark Mode
document.getElementById("toggle-theme").addEventListener("click", () => {
  document.body.classList.toggle("dark-mode");
  localStorage.setItem("theme", document.body.classList.contains("dark-mode") ? "dark" : "light");
});
if (localStorage.getItem("theme") === "dark") {
  document.body.classList.add("dark-mode");
}

// 7. Export to CSV
document.getElementById("export-csv").addEventListener("click", () => {
  if (expenses.length === 0) return alert("No expenses to export.");
  const headers = ["Title", "Amount", "Date", "Category"];
  const rows = expenses.map(e => [e.title, e.amount, e.date, e.category]);
  const csv = [headers, ...rows].map(e => e.join(",")).join("\n");

  const link = document.createElement("a");
  link.href = "data:text/csv;charset=utf-8," + encodeURIComponent(csv);
  link.download = "expenses.csv";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
});

// 8. Chart
let chart;
function updateChart(data) {
  const categoryTotals = {};
  data.forEach(e => {
    categoryTotals[e.category] = (categoryTotals[e.category] || 0) + parseFloat(e.amount);
  });

  const labels = Object.keys(categoryTotals);
  const values = Object.values(categoryTotals);

  if (chart) chart.destroy();

  chart = new Chart(chartCanvas, {
    type: "pie",
    data: {
      labels: labels,
      datasets: [{
        data: values,
        backgroundColor: [
          "#2196f3", "#4caf50", "#ff9800", "#f44336", "#9c27b0", "#3f51b5", "#795548", "#009688"
        ]
      }]
    }
  });
}

// 9. Date Filter
dateFilter.addEventListener("input", () => {
  const selectedDate = dateFilter.value;
  if (!selectedDate) {
    renderExpenses();
    return;
  }
  const filtered = expenses.filter(e => e.date === selectedDate);
  renderExpenses(filtered);
});

document.getElementById("clear-filter").addEventListener("click", () => {
  dateFilter.value = "";
  renderExpenses();
});

// 10. Sorting
document.getElementById("sort-date").addEventListener("click", () => {
  expenses.sort((a, b) => {
    return sortAscending
      ? new Date(a.date) - new Date(b.date)
      : new Date(b.date) - new Date(a.date);
  });
  sortAscending = !sortAscending;
  renderExpenses();
});

// Init
renderCategoryDropdown();
renderExpenses();
