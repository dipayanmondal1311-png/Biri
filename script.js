
const days = [
  "Monday", "Tuesday", "Wednesday",
  "Thursday", "Friday", "Saturday", "Sunday"
];

let currentWeek = 0;

let records = JSON.parse(
  localStorage.getItem("weeklyRecords") || "{}"
);

// Get Monday of selected week
function getWeekStart() {
  const now = new Date();

  const date = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );

  date.setDate(
    date.getDate() -
    ((date.getDay() + 6) % 7) +
    currentWeek * 7
  );

  return date;
}

// Unique weekly key
function getWeekKey() {
  const date = getWeekStart();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// Format date
function formatDate(date) {
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

// Update week date range
function updateWeekLabel() {
  const start = getWeekStart();
  const end = new Date(start);

  end.setDate(end.getDate() + 6);

  document.getElementById("week").textContent =
    `${formatDate(start)} – ${formatDate(end)}`;
}

// Save records
function save() {
  localStorage.setItem(
    "weeklyRecords",
    JSON.stringify(records)
  );
}

// Get selected week records
function getEntries() {
  return records[getWeekKey()] || [];
}

// Safe HTML
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

// Render weekly attendance
function render() {
  updateWeekLabel();

  const entries = getEntries();
  const tbody = document.getElementById("tableBody");

  tbody.innerHTML = days.map(day => {
    const morning = entries.filter(
      e => e.day === day && e.slot === "morning"
    );

    const evening = entries.filter(
      e => e.day === day && e.slot === "evening"
    );

    const display = list =>
      list.length
        ? list.map(e =>
            `${escapeHTML(e.name)} (${e.quantity})`
          ).join("<br>")
        : "—";

    return `
      <tr>
        <td>${day}</td>
        <td>${display(morning)}</td>
        <td>${display(evening)}</td>
      </tr>
    `;
  }).join("");

  document.getElementById("total").textContent =
    entries.length;

  document.getElementById("people").textContent =
    new Set(
      entries.map(e => e.name.toLowerCase())
    ).size;
}

// Add general attendance entry
document.getElementById("entryForm")
  .addEventListener("submit", function(e) {
    e.preventDefault();

    const name = document
      .getElementById("personName")
      .value.trim();

    const day = document.getElementById("day").value;
    const slot = document.getElementById("slot").value;
    const quantity = Number(
      document.getElementById("quantity").value
    );

    if (!name || !Number.isInteger(quantity) || quantity < 1) {
      return;
    }

    const key = getWeekKey();

    if (!records[key]) {
      records[key] = [];
    }

    records[key].push({
      name,
      day,
      slot,
      quantity
    });

    save();
    render();

    document.getElementById("message").textContent =
      "Entry saved successfully!";

    this.reset();
  });

// Previous / Next week
function changeWeek(amount) {
  currentWeek += amount;
  render();
}

// Initial render
render();
