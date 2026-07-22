const starterTransactions = [];
const subscriptions = [];

const form = document.querySelector("#transactionForm");
const nameInput = document.querySelector("#nameInput");
const amountInput = document.querySelector("#amountInput");
const typeInput = document.querySelector("#typeInput");
const transactionList = document.querySelector("#transactionList");
const subscriptionList = document.querySelector("#subscriptionList");
const owedList = document.querySelector("#owedList");
const alertRow = document.querySelector("#alertRow");
const clearButton = document.querySelector("#clearTransactions");
const subscriptionForm = document.querySelector("#subscriptionForm");
const subscriptionName = document.querySelector("#subscriptionName");
const subscriptionAmount = document.querySelector("#subscriptionAmount");
const subscriptionRenewal = document.querySelector("#subscriptionRenewal");
const subscriptionTotal = document.querySelector("#subscriptionTotal");
const savedTotal = document.querySelector("#savedTotal");
const spentTotal = document.querySelector("#spentTotal");
const owedTotal = document.querySelector("#owedTotal");
const goalName = document.querySelector("#goalName");
const goalAmount = document.querySelector("#goalAmount");
const goalLabel = document.querySelector("#goalLabel");
const goalPercent = document.querySelector("#goalPercent");
const goalMessage = document.querySelector("#goalMessage");
const progressFill = document.querySelector("#progressFill");
const jarFill = document.querySelector("#jarFill");
const jarCoins = document.querySelector("#jarCoins");
const jarPercent = document.querySelector("#jarPercent");

let transactions = [...starterTransactions];

function money(amount) {
  return `$${amount.toFixed(0)}`;
}

function escapeText(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function sumByType(type) {
  return transactions
    .filter((item) => item.type === type)
    .reduce((total, item) => total + item.amount, 0);
}

function subscriptionSum() {
  return subscriptions.reduce((total, item) => total + item.amount, 0);
}

function renderList(list, items, emptyMessage) {
  list.innerHTML = "";

  if (items.length === 0) {
    const emptyItem = document.createElement("li");
    emptyItem.innerHTML = `<strong>${emptyMessage}</strong><span class="amount saved">$0</span>`;
    list.append(emptyItem);
    return;
  }

  items.forEach((item) => {
    const row = document.createElement("li");
    row.innerHTML = `
      <span>
        <strong>${escapeText(item.name)}</strong>
        <small>${escapeText(item.detail || item.type)}</small>
      </span>
      <span class="amount ${item.type || "spent"}">${money(item.amount)}</span>
    `;
    list.append(row);
  });
}

function renderSubscriptions() {
  subscriptionList.innerHTML = "";
  subscriptionTotal.textContent = `${money(subscriptionSum())} monthly`;

  if (subscriptions.length === 0) {
    const emptyItem = document.createElement("li");
    emptyItem.innerHTML = `<strong>No subscriptions</strong><span class="amount saved">$0</span>`;
    subscriptionList.append(emptyItem);
    return;
  }

  subscriptions.forEach((item, index) => {
    const row = document.createElement("li");
    row.innerHTML = `
      <span>
        <strong>${escapeText(item.name)}</strong>
        <small>${escapeText(item.detail)}</small>
      </span>
      <span class="subscription-actions">
        <span class="amount spent">${money(item.amount)}</span>
        <button class="remove-button" type="button" data-subscription-index="${index}">Remove</button>
      </span>
    `;
    subscriptionList.append(row);
  });
}

function renderOwedList() {
  const owedItems = transactions
    .map((item, index) => ({ ...item, index }))
    .filter((item) => item.type === "owed");

  owedList.innerHTML = "";

  if (owedItems.length === 0) {
    const emptyItem = document.createElement("li");
    emptyItem.innerHTML = `<strong>Nothing owed</strong><span class="amount saved">$0</span>`;
    owedList.append(emptyItem);
    return;
  }

  owedItems.forEach((item) => {
    const row = document.createElement("li");
    row.innerHTML = `
      <span>
        <strong>${escapeText(item.name)}</strong>
        <small>owed</small>
      </span>
      <span class="item-actions">
        <span class="amount owed">${money(item.amount)}</span>
        <button class="remove-button" type="button" data-owed-index="${item.index}">Pay Off</button>
      </span>
    `;
    owedList.append(row);
  });
}

function renderAlerts(saved, owed, spent) {
  const nextSubscription = subscriptions[0];
  const messages = [
    {
      title: "Subscription check",
      body: nextSubscription ? `${nextSubscription.name} costs ${money(nextSubscription.amount)} and renews ${nextSubscription.detail}.` : "No subscriptions have been added yet."
    },
    {
      title: owed > 0 ? "Pay-back reminder" : "All clear",
      body: owed > 0 ? `You still owe ${money(owed)}. Try paying a little today.` : "You do not owe anything right now."
    },
    {
      title: "Saving streak",
      body: saved > spent ? "Nice progress. You have saved more than you spent." : "Add even $1 to your goal to keep moving."
    }
  ];

  alertRow.innerHTML = "";
  messages.forEach((message) => {
    const notice = document.createElement("article");
    notice.className = "notice";
    notice.innerHTML = `<strong>${message.title}</strong><p>${message.body}</p>`;
    alertRow.append(notice);
  });
}

function buildJarCoins(percent) {
  const coinCount = Math.round(5 + percent / 4);

  jarCoins.innerHTML = "";
  for (let index = 0; index < coinCount; index += 1) {
    const coin = document.createElement("span");
    const size = 28 + (index % 4) * 5;
    const left = (index * 19 + 6) % 82;
    const bottom = Math.floor(index / 5) * 17 + (index % 3) * 3;
    const rotate = (index * 37) % 42 - 21;

    coin.className = "jar-coin";
    coin.style.width = `${size}px`;
    coin.style.height = `${size}px`;
    coin.style.left = `${left}%`;
    coin.style.bottom = `${bottom}px`;
    coin.style.transform = `translateX(-50%) rotate(${rotate}deg)`;
    jarCoins.append(coin);
  }
}

function updateJar(percent) {
  const jarHeight = percent === 0 ? 0 : Math.max(12, percent);

  jarFill.style.height = `${jarHeight}%`;
  jarCoins.style.height = `${jarHeight}%`;
  jarPercent.textContent = `${percent}%`;
  buildJarCoins(percent);
}

function updateGoal(saved) {
  const target = Number(goalAmount.value);
  const hasTarget = target > 0;
  const percent = hasTarget ? Math.min(Math.round((saved / target) * 100), 100) : 0;
  const name = goalName.value.trim() || "No goal set";

  goalLabel.textContent = name;
  goalPercent.textContent = `${percent}%`;
  progressFill.style.width = `${percent}%`;
  goalMessage.textContent = hasTarget ? `${money(saved)} saved of ${money(target)}` : `${money(saved)} saved`;
  updateJar(percent);
}

function render() {
  const saved = sumByType("saved");
  const spent = sumByType("spent") + subscriptionSum();
  const owed = sumByType("owed");

  savedTotal.textContent = money(saved);
  spentTotal.textContent = money(spent);
  owedTotal.textContent = money(owed);

  renderList(transactionList, transactions, "No money moves yet");
  renderSubscriptions();
  renderOwedList();
  renderAlerts(saved, owed, spent);
  updateGoal(saved);
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = nameInput.value.trim();
  const amount = Number(amountInput.value);

  if (!name || amount <= 0) {
    return;
  }

  transactions.unshift({
    name,
    amount,
    type: typeInput.value
  });

  form.reset();
  typeInput.value = "spent";
  render();
});

subscriptionForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = subscriptionName.value.trim();
  const amount = Number(subscriptionAmount.value);
  const detail = subscriptionRenewal.value.trim();

  if (!name || amount <= 0 || !detail) {
    return;
  }

  subscriptions.unshift({
    name,
    amount,
    detail
  });

  subscriptionForm.reset();
  render();
});

subscriptionList.addEventListener("click", (event) => {
  const removeButton = event.target.closest("[data-subscription-index]");

  if (!removeButton) {
    return;
  }

  subscriptions.splice(Number(removeButton.dataset.subscriptionIndex), 1);
  render();
});

owedList.addEventListener("click", (event) => {
  const payOffButton = event.target.closest("[data-owed-index]");

  if (!payOffButton) {
    return;
  }

  transactions.splice(Number(payOffButton.dataset.owedIndex), 1);
  render();
});

clearButton.addEventListener("click", () => {
  transactions = [...starterTransactions];
  subscriptions.length = 0;
  goalName.value = "";
  goalAmount.value = "";
  render();
});

goalName.addEventListener("input", () => updateGoal(sumByType("saved")));
goalAmount.addEventListener("input", () => updateGoal(sumByType("saved")));

render();
