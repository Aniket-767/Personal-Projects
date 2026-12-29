// 1. Selecting DOM elements

const form = document.getElementById("transaction-form");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");

const balanceElement = document.getElementById("balance");
const incomeElement = document.getElementById("income");
const expenseElement = document.getElementById("expense");

const transactionList = document.getElementById("transaction-list");
const filterInput = document.getElementById("filter");


// 2. Loading & saving state (localStorage)

// let transactions = JSON.parse(localStorage.getItem("transactions")) || 
// []; — Reads the saved JSON string from localStorage, converts it back into an array, 
// and falls back to [] if nothing has been saved yet.
let transactions = JSON.parse(
    localStorage.getItem("transactions")
) || [];


// localStorage.setItem("transactions", JSON.stringify(transactions)); — Inside saveTransactions(), 
// converts the transactions array into a string and persists it across page reloads.
function saveTransactions() {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );
}


// 3. Currency formatting
// new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(amount); 
// — Formats numeric amounts using Indian Rupee (₹) rules so totals and rows display consistently.

function formatCurrency(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(amount);
}


// 4. Calculating totals
// transactions.filter(item => item.type === "income").reduce((sum, item) => sum + item.amount, 0)
// — Keeps only income items, then sums their amount values starting from 0.

// const balance = income - expense; — Computes net balance from the two filtered totals.

// balanceElement.textContent = formatCurrency(balance); — Updates the displayed balance (same pattern is used for incomeElement and expenseElement).
function calculateTotals() {
    const income = transactions
        .filter(item => item.type === "income")
        .reduce((sum, item) => sum + item.amount, 0);

    const expense = transactions
        .filter(item => item.type === "expense")
        .reduce((sum, item) => sum + item.amount, 0);

    const balance = income - expense;

    balanceElement.textContent = formatCurrency(balance);
    incomeElement.textContent = formatCurrency(income);
    expenseElement.textContent = formatCurrency(expense);
}

// 5. Rendering transactions
// transactionList.innerHTML = ""; — Clears old <li> items before re-rendering so entries aren't duplicated.
// const filteredTransactions = transactions.filter(item => filter === "all" || item.type === filter); 
// — Returns all items when "all" is selected, or only matching "income" / "expense" items.

// const li = document.createElement("li"); & details.textContent = ... 
// — Builds DOM nodes safely using textContent (preventing HTML/script injection from user descriptions).

// deleteButton.dataset.id = item.id; — Stores the transaction's unique ID on the button as data-id so clicks know which record to remove.
// li.append(details, deleteButton); — Inserts the text span and delete button into the row before appending li to transactionList.
// calculateTotals(); — Refreshes the summary cards at the end of every render.
function displayTransactions() {
    transactionList.innerHTML = "";

    const filter = filterInput.value;

    const filteredTransactions = transactions.filter(item => {
        return filter === "all" || item.type === filter;
    });

    filteredTransactions.forEach(item => {
        const li = document.createElement("li");

        const details = document.createElement("span");
        details.textContent =
            `${item.description} - ${formatCurrency(item.amount)}`;

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.classList.add("delete-btn");

        // Store transaction ID on button
        deleteButton.dataset.id = item.id;

        li.append(details, deleteButton);
        transactionList.appendChild(li);
    });

    calculateTotals();
}


// 6. Adding a transaction
// event.preventDefault(); — Stops the browser's default form reload behavior.
// const description = descriptionInput.value.trim(); & const amount = Number(amountInput.value); 
// — Cleans whitespace off the description and converts the input string to a number.
// if (!description || !Number.isFinite(amount) || amount <= 0) { ... return; } — Guards against blank descriptions, NaN/Infinity, or non-positive amounts.
// id: crypto.randomUUID() — Generates a unique ID for each new transaction object.
// transactions.push(transaction); saveTransactions(); displayTransactions(); form.reset(); — Adds the item, persists it, redraws the UI, and clears the form.
form.addEventListener("submit", function(event) {
    event.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;

    if (!description || !Number.isFinite(amount) || amount <= 0) {
        alert("Please enter valid transaction details.");
        return;
    }

    const transaction = {
        id: crypto.randomUUID(),
        description,
        amount,
        type
    };

    transactions.push(transaction);

    saveTransactions();
    displayTransactions();

    form.reset();
});


// 7. Deleting via event delegation & filtering
// transactionList.addEventListener("click", function(event) { ... }) 
// — Uses one listener on the parent list instead of attaching separate listeners to every delete button.
// if (!event.target.matches(".delete-btn")) return; — Ignores clicks that didn't land on a delete button.
// transactions = transactions.filter(item => item.id !== id); — Removes only the matching transaction and leaves the rest intact.
transactionList.addEventListener("click", function(event) {
    if (!event.target.matches(".delete-btn")) {
        return;
    }

    const id = event.target.dataset.id;

    transactions = transactions.filter(item => item.id !== id);

    saveTransactions();
    displayTransactions();
});


// filterInput.addEventListener("change", displayTransactions); — Re-renders the list whenever the filter dropdown changes.

filterInput.addEventListener("change", displayTransactions);


// displayTransactions(); — Runs the initial render on page load so saved transactions and totals appear immediately.

displayTransactions();