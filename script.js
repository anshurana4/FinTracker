const STORAGE_KEY = "fintrack-data";
const THEME_KEY = "fintrack-theme";

const CATEGORIES = {
  income: [
    "Salary",
    "Freelance",
    "Scholarship",
    "Business",
    "Other Income",
  ],
  expense: [
    "Food",
    "Shopping",
    "Transportation",
    "Education",
    "Entertainment",
    "Bills",
    "Healthcare",
    "Other Expense",
  ],
};

const CATEGORY_ICONS = {
  Salary: "💼",
  Freelance: "💻",
  Scholarship: "🎓",
  Business: "🏢",
  "Other Income": "💰",
  Food: "🍔",
  Shopping: "🛍️",
  Transportation: "🚌",
  Education: "📚",
  Entertainment: "🎬",
  Bills: "💡",
  Healthcare: "🏥",
  "Other Expense": "📦",
};

const getElement = (id) => document.getElementById(id);
const form = getElement("form");
const fields = form.elements;

let editingId = null;
let transactions = loadTransactions();


// Local storage

function loadTransactions() { // retrieve the string from local storage and convert it to a js object
    const data = localStorage.getItem(STORAGE_KEY);
    if (data === null) {
        return [];
    }
    return JSON.parse(data);
}

function saveTransactions() { // convert the js object to a string and save it in local storage
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}
 //SAME CODE WITH ARROW FUNCTION:-
// const saveTransactions = () => {
//     localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
// };

function formatMoney(amount) { // fuction to format the amount in Indian currency format
  return amount.toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
  });
}
// function formatMoney(amount) {
//   const formatter = new Intl.NumberFormat("en-IN", {
//     style: "currency",
//     currency: "INR"
//   });

//   return formatter.format(amount);
// }

function escapeHTML(text) { //Converts special HTML characters into safe codes so that user input is not treated as HTML code.
  return text.replace(/[&<>"']/g, (character) => {
    return `&#${character.charCodeAt(0)};`;
  });
}

function createOptions(items) {
  return items.map((item) => `<option>${item}</option>`).join("");
}

function getTodayISO() {
  const now = new Date();
  const localDate = new Date(now - now.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 10);
}

function showToast(message) {
  const toast = getElement("toast");

  toast.textContent = message;
  toast.classList.add("show");

  window.setTimeout(() => {
    toast.classList.remove("show");
  }, 2000);
}




function calculateSummary(items) {
  const calculateTotal = (type) => {
    return items
      .filter((transaction) => transaction.type === type)
      .reduce((total, transaction) => total + transaction.amount, 0);
  };

  const income = calculateTotal("income");
  const expense = calculateTotal("expense");

  return {
    income,
    expense,
    balance: income - expense,
  };
}




function filterTransactions() {
  const searchText = getElement("fSearch").value.trim().toLowerCase();
  const selectedType = getElement("fType").value;
  const selectedCategory = getElement("fCategory").value;
  const selectedMonth = getElement("fMonth").value;

  return transactions
    .filter((transaction) => {
      const matchesSearch = transaction.description
        .toLowerCase()
        .includes(searchText);
      const matchesType =
        !selectedType || transaction.type === selectedType;
      const matchesCategory =
        !selectedCategory || transaction.category === selectedCategory;
      const matchesMonth =
        !selectedMonth || transaction.date.startsWith(selectedMonth);

      return (
        matchesSearch &&
        matchesType &&
        matchesCategory &&
        matchesMonth
      );
    })
    .sort((first, second) => second.date.localeCompare(first.date));
}




function renderTransactions() {
  const filteredTransactions = filterTransactions();

  getElement("list").innerHTML = filteredTransactions
    .map((transaction) => {
      const {
        id,
        description,
        category,
        date,
        type,
        amount,
      } = transaction;

      const amountSign = type === "income" ? "+" : "−";
      const typeLabel = type === "income" ? "Income" : "Expense";

      return `
        <tr>
          <td data-label="Description">${escapeHTML(description)}</td>
          <td data-label="Category">${CATEGORY_ICONS[category]} ${category}</td>
          <td data-label="Date">${date}</td>
          <td data-label="Type">${typeLabel}</td>
          <td data-label="Amount" class="${type}">
            ${amountSign}${formatMoney(amount)}
          </td>
          <td data-label="Actions">
            <div>
              <button data-edit="${id}">Edit</button>
              <button class="danger" data-delete="${id}">Delete</button>
            </div>
          </td>
        </tr>
      `;
    })
    .join("");

  getElement("count").textContent =
    `${filteredTransactions.length} of ${transactions.length} transactions`;

  if (transactions.length === 0) {
    getElement("empty").textContent =
      "No transactions yet. Add your first transaction to start tracking.";
  } else if (filteredTransactions.length === 0) {
    getElement("empty").textContent =
      "No transactions match these filters.";
  } else {
    getElement("empty").textContent = "";
  }
}

function createChartRow(label, value, total) {
  const percentage = total
    ? Math.round((value / total) * 100)
    : 0;

  return `
    <div class="row">
      ${label}: ${formatMoney(value)} (${percentage}%)
      <div class="bar">
        <i style="width:${percentage}%"></i>
      </div>
    </div>
  `;
}

function renderAnalytics() {
  const summary = calculateSummary(transactions);
  const totalFlow = summary.income + summary.expense;

  if (totalFlow) {
    const incomePercentage = Math.round(
      (summary.income / totalFlow) * 100,
    );
    const expensePercentage = Math.round(
      (summary.expense / totalFlow) * 100,
    );

    getElement("ratio").textContent =
      `Income ${incomePercentage}% · Expenses ${expensePercentage}%`;
  } else {
    getElement("ratio").textContent =
      "Add transactions to see analytics.";
  }

  const expenseRows = CATEGORIES.expense
    .map((category) => {
      const categoryTransactions = transactions.filter(
        (transaction) => transaction.category === category,
      );
      const categoryTotal =
        calculateSummary(categoryTransactions).expense;

      return categoryTotal
        ? createChartRow(category, categoryTotal, summary.expense)
        : "";
    })
    .join("");

  getElement("chart").innerHTML =
    expenseRows || "No expenses yet.";

  const months = [
    ...new Set(
      transactions.map((transaction) =>
        transaction.date.slice(0, 7),
      ),
    ),
  ]
    .sort()
    .reverse();

  getElement("monthly").innerHTML =
    months
      .map((month) => {
        const monthTransactions = transactions.filter(
          (transaction) => transaction.date.startsWith(month),
        );
        const monthSummary = calculateSummary(monthTransactions);

        return `
          <p>
            <b>${month}</b>: Income ${formatMoney(monthSummary.income)},
            Expenses ${formatMoney(monthSummary.expense)},
            Balance ${formatMoney(monthSummary.balance)}
          </p>
        `;
      })
      .join("") || "No data yet.";
}

function updateDashboard() {
  const summary = calculateSummary(transactions);

  getElement("income").textContent = formatMoney(summary.income);
  getElement("expense").textContent = formatMoney(summary.expense);
  getElement("balance").textContent = formatMoney(summary.balance);

  renderTransactions();
  renderAnalytics();
}


function setCategories() {
  fields.category.innerHTML =
    createOptions(CATEGORIES[fields.type.value]);
}

function openTransactionForm(transaction) {
  form.reset();
  getElement("error").textContent = "";
  editingId = transaction ? transaction.id : null;

  if (transaction) {
    fields.type.value = transaction.type;
  }

  setCategories();

  if (transaction) {
    fields.description.value = transaction.description;
    fields.amount.value = transaction.amount;
    fields.category.value = transaction.category;
    fields.date.value = transaction.date;
  } else {
    fields.date.value = getTodayISO();
  }

  getElement("formTitle").textContent =
    transaction ? "Save Changes" : "Add Transaction";
  getElement("saveBtn").textContent =
    transaction ? "Save Changes" : "Add Transaction";

  getElement("modal").showModal();
}

function validateForm(data) {
  if (!data.description) {
    return "Please enter a description.";
  }

  if (!(data.amount > 0) || !Number.isFinite(data.amount)) {
    return "Amount must be a positive number.";
  }

  if (!data.type || !data.category) {
    return "Please choose a type and category.";
  }

  if (!data.date) {
    return "Please choose a date.";
  }

  return "";
}

function addTransaction(data) {
  transactions = [
    ...transactions,
    {
      id: Date.now().toString(),
      ...data,
    },
  ];
}

function editTransaction(id, data) {
  transactions = transactions.map((transaction) =>
    transaction.id === id
      ? { ...transaction, ...data }
      : transaction,
  );
}

function deleteTransaction(id) {
  if (!window.confirm("Delete this transaction?")) {
    return;
  }

  transactions = transactions.filter(
    (transaction) => transaction.id !== id,
  );

  saveTransactions();
  updateDashboard();
  showToast("Transaction deleted");
}




function exportToCSV() {
  if (transactions.length === 0) {
    showToast("Nothing to export yet");
    return;
  }

  const formatCSVCell = (value) => {
    const safeValue = String(value).replace(
      /^[=+\-@]/,
      "'$&",
    );
    return `"${safeValue.replace(/"/g, '""')}"`;
  };

  const keys = [
    "date",
    "description",
    "category",
    "type",
    "amount",
  ];

  const rows = [
    keys,
    ...transactions.map((transaction) =>
      keys.map((key) => transaction[key]),
    ),
  ];

  const csv = rows
    .map((row) => row.map(formatCSVCell).join(","))
    .join("\n");

  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([csv], { type: "text/csv" }),
  );
  link.download = "fintrack.csv";
  link.click();
  URL.revokeObjectURL(link.href);

  showToast("CSV exported");
}

function toggleTheme() {
  const isDark =
    document.documentElement.classList.toggle("dark");
  localStorage.setItem(
    THEME_KEY,
    isDark ? "dark" : "light",
  );
}




function showView(view) {
  const viewIds = [
    "dashboard",
    "transactions",
    "analytics",
    "settings",
  ];

  viewIds.forEach((id) => {
    const shouldShow =
      id === view ||
      (view === "dashboard" && id === "transactions");

    getElement(id).hidden = !shouldShow;
  });

  getElement("listTitle").textContent =
    view === "dashboard"
      ? "Recent Transactions"
      : "All Transactions";

  document
    .querySelectorAll("[data-view]")
    .forEach((button) => {
      const isActive = button.dataset.view === view;
      button.classList.toggle("active", isActive);
    });
}


// Events

document.querySelector("nav").addEventListener("click", (event) => {
  const button = event.target.closest("[data-view]");

  if (button) {
    showView(button.dataset.view);
  }
});

getElement("list").addEventListener("click", (event) => {
  const { edit, delete: remove } = event.target.dataset;

  if (edit) {
    const transaction = transactions.find(
      (item) => item.id === edit,
    );
    openTransactionForm(transaction);
  }

  if (remove) {
    deleteTransaction(remove);
  }
});

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const data = Object.fromEntries(new FormData(form));
  data.description = data.description.trim();
  data.amount = Number(data.amount);

  const error = validateForm(data);
  getElement("error").textContent = error;

  if (error) {
    return;
  }

  if (editingId) {
    editTransaction(editingId, data);
  } else {
    addTransaction(data);
  }

  const wasEditing = Boolean(editingId);

  saveTransactions();
  updateDashboard();
  getElement("modal").close();
  showToast(wasEditing ? "Changes saved" : "Transaction added");
});

fields.type.addEventListener("change", setCategories);
getElement("addBtn").addEventListener("click", () => {
  openTransactionForm();
});
getElement("cancelBtn").addEventListener("click", () => {
  getElement("modal").close();
});

["fType", "fSearch", "fCategory", "fMonth"].forEach((id) => {
  getElement(id).addEventListener("input", renderTransactions);
});

getElement("themeBtn").addEventListener("click", toggleTheme);
getElement("csvBtn").addEventListener("click", exportToCSV);

getElement("clearBtn").addEventListener("click", () => {
  if (!window.confirm("Delete ALL transactions?")) {
    return;
  }

  transactions = [];
  saveTransactions();
  updateDashboard();
  showToast("All transactions deleted");
});




if (localStorage.getItem(THEME_KEY) === "dark") {
  document.documentElement.classList.add("dark");
}

getElement("fCategory").innerHTML =
  `<option value="">All Categories</option>` +
  createOptions([
    ...CATEGORIES.income,
    ...CATEGORIES.expense,
  ]);

getElement("today").textContent =
  new Date().toLocaleDateString("en-IN", {
    dateStyle: "full",
  });

showView("dashboard");
updateDashboard();
