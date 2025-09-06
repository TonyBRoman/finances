const form = document.getElementById("calc-form");
const resultsSection = document.getElementById("results");
const clearHistoryBtn = document.getElementById("clear-history");

// 🔹 Formatear moneda en pesos mexicanos
function formatCurrency(value) {
  return value.toLocaleString("es-MX", {
    style: "currency",
    currency: "MXN"
  });
}

// 🔹 Animación de aparición
function addFadeIn(el) {
  el.classList.add("fade-in");
  setTimeout(() => el.classList.remove("fade-in"), 600);
}

// 🔹 Al cargar la página
window.addEventListener("DOMContentLoaded", () => {
  const fields = [
    ["currentBalance", "current-balance"],
    ["balanceToAvoidInterest", "balance"],
    ["annualInterest", "interest"],
    ["minimumPayment", "minimum-payment"],
    ["startDate", "start"],
    ["endDate", "end"],
    ["cardName", "cardName"]
  ];

  fields.forEach(([key, id]) => {
    document.getElementById(id).value = localStorage.getItem(key) || "";
  });

  loadHistory();
});

// 🔹 Mostrar/ocultar campo de pago
const madePaymentSelect = document.getElementById("made-payment");
const paymentAmountField = document.getElementById("payment-amount-field");

madePaymentSelect.addEventListener("change", () => {
  paymentAmountField.style.display = madePaymentSelect.value === "yes" ? "block" : "none";
});

// 🔹 Evento principal
form.addEventListener("submit", function (event) {
  event.preventDefault();

  const cardName = document.getElementById("cardName").value.trim();
  const cardColor = document.getElementById("cardColor").value;
  const currentBalance = parseFloat(document.getElementById("current-balance").value);
  const balanceToAvoidInterest = parseFloat(document.getElementById("balance").value);
  const annualInterest = parseFloat(document.getElementById("interest").value);
  const minimumPayment = parseFloat(document.getElementById("minimum-payment").value);
  const startDate = new Date(document.getElementById("start").value);
  const endDate = new Date(document.getElementById("end").value);
  const madePayment = document.getElementById("made-payment").value;
  const paymentAmount = parseFloat(document.getElementById("payment-amount").value) || 0;

  // Guardar inputs
  localStorage.setItem("cardName", cardName);
  localStorage.setItem("currentBalance", currentBalance);
  localStorage.setItem("balanceToAvoidInterest", balanceToAvoidInterest);
  localStorage.setItem("annualInterest", annualInterest);
  localStorage.setItem("minimumPayment", minimumPayment);
  localStorage.setItem("startDate", document.getElementById("start").value);
  localStorage.setItem("endDate", document.getElementById("end").value);

  // Validaciones
  if (!cardName || isNaN(currentBalance) || isNaN(balanceToAvoidInterest) || isNaN(annualInterest) ||
    isNaN(minimumPayment) || !startDate.getTime() || !endDate.getTime() ||
    currentBalance <= 0 || annualInterest < 0 || minimumPayment < 0 ||
    balanceToAvoidInterest < 0 || endDate <= startDate) {
    resultsSection.innerHTML = `<p style="color:red;">⚠️ Please enter valid values and make sure dates are correct.</p>`;
    return;
  }

  // Cálculo de intereses
  const days = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;
  const interestRateDecimal = annualInterest / 100;
  const interestCharged = currentBalance * (interestRateDecimal / 360) * days;

  // Escenarios
  const newBalanceNoPayment = currentBalance + interestCharged;
  const balanceAfterMinPayment = currentBalance - minimumPayment;
  const newBalanceWithMin = balanceAfterMinPayment + interestCharged;
  const newBalanceWithFull = currentBalance - balanceToAvoidInterest;

  let finalBalance, note, noteIcon = "";

  if (madePayment === "yes") {
    if (paymentAmount >= balanceToAvoidInterest) {
      finalBalance = currentBalance - paymentAmount;
      note = "You fully covered the balance to avoid interest.";
      noteIcon = "✅";
    } else {
      finalBalance = (currentBalance - paymentAmount) + interestCharged;
      note = `You still owe ${formatCurrency(balanceToAvoidInterest - paymentAmount)} to avoid interest.`;
      noteIcon = "⚠️";
    }
  } else {
    finalBalance = newBalanceNoPayment;
    note = "No payment made, interests applied.";
    noteIcon = "⚠️";
  }

  // Mostrar resultados con animación
  resultsSection.innerHTML = `
    <h2>Results for ${days} days</h2>
    <div class="card"><h3>Main Scenario</h3><p>Balance: ${formatCurrency(finalBalance)}</p><small>${noteIcon} ${note}</small></div>
    <div class="card"><h3>No Payment</h3><p>Balance: ${formatCurrency(newBalanceNoPayment)}</p><small>Includes ${formatCurrency(interestCharged)} of interest</small></div>
    <div class="card"><h3>Minimum Payment</h3><p>Balance: ${formatCurrency(newBalanceWithMin)}</p><small>Payment reduces principal slightly, interests remain.</small></div>
    <div class="card"><h3>Full Payment</h3><p>Balance: ${formatCurrency(newBalanceWithFull)}</p><small>No interests charged if full payment is made.</small></div>
  `;
  addFadeIn(resultsSection);

  // Guardar en historial
  const history = JSON.parse(localStorage.getItem("calcHistory")) || [];
  history.push({
    cardName,
    cardColor,
    date: new Date().toLocaleString("es-MX"),
    finalBalance,
    note: `${noteIcon} ${note}`
  });
  localStorage.setItem("calcHistory", JSON.stringify(history));

  loadHistory();
});

// 🔹 Historial
function loadHistory() {
  const history = JSON.parse(localStorage.getItem("calcHistory")) || [];
  const container = document.getElementById("history-content");

  if (history.length === 0) {
    container.innerHTML = "<p>No history yet.</p>";
    return;
  }

  container.innerHTML = history.reverse().map(entry => `
    <div class="card" style="border-left: 6px solid ${entry.cardColor}">
      <h3>${entry.cardName} - ${entry.date}</h3>
      <p><strong>Final Balance:</strong> ${formatCurrency(entry.finalBalance)}</p>
      <p><small>${entry.note}</small></p>
    </div>
  `).join("");

  // Acordeón
  document.querySelectorAll("#history-content .card").forEach(card => {
    card.addEventListener("click", () => card.classList.toggle("expanded"));
  });
}

// 🔹 Limpiar historial
clearHistoryBtn.addEventListener("click", () => {
  if (confirm("Are you sure you want to clear the history?")) {
    localStorage.removeItem("calcHistory");
    loadHistory();
  }
});


