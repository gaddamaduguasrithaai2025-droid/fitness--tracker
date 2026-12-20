"use strict";

const STORAGE_KEYS = {
  activities: "strideFitnessActivities",
  goals: "strideFitnessGoals"
};
const DEFAULT_GOALS = { steps: 8000, calories: 500, duration: 60 };
const TYPE_ICONS = { Walking: "🚶", Running: "🏃", Cycling: "🚴", Gym: "🏋️", Yoga: "🧘" };
const QUOTES = [
  { text: "“The only bad workout is the one that didn't happen.”", author: "Keep moving forward" },
  { text: "“It never gets easier. You just get stronger.”", author: "One day at a time" },
  { text: "“A little progress each day adds up to big results.”", author: "You've got this" },
  { text: "“Take care of your body. It's the only place you have to live.”", author: "Your future self says thanks" },
  { text: "“You don't have to be extreme, just consistent.”", author: "Show up for yourself" }
];

let activities = loadFromStorage(STORAGE_KEYS.activities, []);
let goals = { ...DEFAULT_GOALS, ...loadFromStorage(STORAGE_KEYS.goals, {}) };
let chartPeriod = "week";
let smallChart;
let largeChart;
let toastTimer;

const byId = (id) => document.getElementById(id);

function loadFromStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch (error) {
    console.error(`Unable to read ${key} from localStorage.`, error);
    return fallback;
  }
}

function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Unable to save ${key} to localStorage.`, error);
    showToast("Couldn't save your data. Check your browser storage settings.");
  }
}

function localDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatNumber(number) {
  return Number(number || 0).toLocaleString();
}

function formatDate(dateString, options = { month: "short", day: "numeric" }) {
  const [year, month, day] = dateString.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString(undefined, options);
}

function activitiesForDate(dateString) {
  return activities.filter((activity) => activity.date === dateString);
}

function totalsFor(list) {
  return list.reduce((totals, activity) => {
    totals.steps += Number(activity.steps) || 0;
    totals.calories += Number(activity.calories) || 0;
    totals.duration += Number(activity.duration) || 0;
    return totals;
  }, { steps: 0, calories: 0, duration: 0 });
}

function showToast(message) {
  const toast = byId("toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2800);
}

function setHeaderDates() {
  const now = new Date();
  byId("today-label").textContent = now.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
  byId("full-date").textContent = now.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" });
  const quote = QUOTES[Math.floor((now.getFullYear() * 367 + now.getMonth() * 31 + now.getDate()) % QUOTES.length)];
  byId("motivation-quote").textContent = quote.text;
  byId("quote-author").textContent = quote.author;
}

function renderDashboard() {
  const todayTotals = totalsFor(activitiesForDate(localDateString(new Date())));
  byId("steps-total").textContent = formatNumber(todayTotals.steps);
  byId("calories-total").textContent = formatNumber(todayTotals.calories);
  byId("duration-total").textContent = formatNumber(todayTotals.duration);
  byId("distance-total").textContent = (todayTotals.steps * 0.000762).toFixed(2);
  byId("steps-in-goal").textContent = formatNumber(todayTotals.steps);
  byId("step-goal-value").textContent = formatNumber(goals.steps);

  const stepPercent = Math.min(100, Math.round(todayTotals.steps / goals.steps * 100));
  byId("goal-percent").textContent = `${stepPercent}%`;
  byId("goal-ring").style.setProperty("--progress", `${stepPercent}%`);
  byId("step-progress-bar").style.width = `${stepPercent}%`;
  byId("goal-message").textContent = stepPercent >= 100 ? "You smashed your step goal!" : stepPercent >= 60 ? "You're doing great!" : stepPercent > 0 ? "Keep building your momentum" : "Your journey starts here";
  byId("steps-remaining").textContent = stepPercent >= 100 ? "Daily step goal complete — amazing work!" : `${formatNumber(Math.max(0, goals.steps - todayTotals.steps))} steps to reach your goal`;
  byId("calorie-goal-progress").textContent = `${formatNumber(todayTotals.calories)} / ${formatNumber(goals.calories)} kcal`;
  byId("duration-goal-progress").textContent = `${formatNumber(todayTotals.duration)} / ${formatNumber(goals.duration)} min`;
  renderActivityList(byId("recent-activities"), [...activities].sort(sortNewest).slice(0, 4), false, byId("recent-empty"));
}

function sortNewest(first, second) {
  return second.date.localeCompare(first.date) || (second.createdAt || 0) - (first.createdAt || 0);
}

function renderActivityList(container, list, withActions, emptyElement) {
  container.replaceChildren();
  emptyElement.classList.toggle("visible", list.length === 0);
  list.forEach((activity) => {
    const row = document.createElement("div");
    row.className = "activity-row";

    const icon = document.createElement("span");
    icon.className = `activity-symbol type-${activity.type.toLowerCase()}`;
    icon.textContent = TYPE_ICONS[activity.type] || "✦";
    icon.setAttribute("aria-hidden", "true");

    const title = document.createElement("div");
    title.className = "activity-title";
    title.textContent = activity.name;

    const date = document.createElement("span");
    date.className = "activity-date";
    date.textContent = formatDate(activity.date);

    const stats = document.createElement("span");
    stats.className = "activity-meta";
    stats.innerHTML = `<strong>${formatNumber(activity.duration)} min</strong> · ${formatNumber(activity.calories)} kcal`;

    row.append(icon, title, date, stats);
    if (withActions) {
      const actions = document.createElement("div");
      actions.className = "activity-actions";
      const edit = document.createElement("button");
      edit.className = "icon-button";
      edit.type = "button";
      edit.title = "Edit activity";
      edit.setAttribute("aria-label", `Edit ${activity.name}`);
      edit.textContent = "✎";
      edit.addEventListener("click", () => openActivityForm(activity.id));
      const remove = document.createElement("button");
      remove.className = "icon-button delete";
      remove.type = "button";
      remove.title = "Delete activity";
      remove.setAttribute("aria-label", `Delete ${activity.name}`);
      remove.textContent = "×";
      remove.addEventListener("click", () => deleteActivity(activity.id));
      actions.append(edit, remove);
      row.append(actions);
    }
    container.append(row);
  });
}

function getPeriodRange(period) {
  const now = new Date();
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let start;
  if (period === "week") {
    start = new Date(end);
    start.setDate(start.getDate() - 6);
  } else if (period === "month") {
    start = new Date(end.getFullYear(), end.getMonth(), 1);
  } else {
    start = new Date(end.getFullYear(), 0, 1);
  }
  return { start, end };
}

function getPeriodDays(period) {
  const { start, end } = getPeriodRange(period);
  const days = [];
  for (const date = new Date(start); date <= end; date.setDate(date.getDate() + 1)) {
    days.push(new Date(date));
  }
  return days;
}

function createChartData(period) {
  const days = getPeriodDays(period);
  const labels = days.map((date) => {
    if (period === "year") return date.toLocaleDateString(undefined, { month: "short" });
    if (period === "month") return date.toLocaleDateString(undefined, { day: "numeric" });
    return date.toLocaleDateString(undefined, { weekday: "short" });
  });
  const steps = [];
  const calories = [];
  days.forEach((date) => {
    const totals = totalsFor(activitiesForDate(localDateString(date)));
    steps.push(totals.steps);
    calories.push(totals.calories);
  });

  if (period === "year") {
    const monthly = Array.from({ length: 12 }, (_, month) => ({ steps: 0, calories: 0 }));
    activities.forEach((activity) => {
      const [year, month] = activity.date.split("-").map(Number);
      if (year === new Date().getFullYear()) {
        monthly[month - 1].steps += Number(activity.steps) || 0;
        monthly[month - 1].calories += Number(activity.calories) || 0;
      }
    });
    return { labels: Array.from({ length: 12 }, (_, month) => new Date(new Date().getFullYear(), month, 1).toLocaleDateString(undefined, { month: "short" })), steps: monthly.map((month) => month.steps), calories: monthly.map((month) => month.calories) };
  }
  return { labels, steps, calories };
}

function chartOptions(period) {
  return {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { intersect: false, mode: "index" },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: "#292b40",
        padding: 10,
        titleFont: { family: "DM Sans", size: 10 },
        bodyFont: { family: "DM Sans", size: 10 },
        callbacks: { label: (context) => `${context.dataset.label}: ${formatNumber(context.parsed.y)}${context.dataset.label === "Steps" ? " steps" : " kcal"}` }
      }
    },
    scales: {
      x: { grid: { display: false }, border: { display: false }, ticks: { color: "#a2a5b4", font: { family: "DM Sans", size: period === "month" ? 8 : 9 }, maxTicksLimit: period === "month" ? 12 : 12, maxRotation: 0 } },
      y: { beginAtZero: true, border: { display: false, dash: [3, 4] }, grid: { color: "#f0f1f5" }, ticks: { color: "#a2a5b4", font: { family: "DM Sans", size: 9 }, maxTicksLimit: 5, callback: (value) => Number(value) >= 1000 ? `${Number(value) / 1000}k` : value } }
    }
  };
}

function updateOneChart(chart, data, period) {
  if (!chart) return null;
  chart.data.labels = data.labels;
  chart.data.datasets[0].data = data.steps;
  chart.data.datasets[1].data = data.calories;
  chart.options = chartOptions(period);
  chart.update();
  return chart;
}

function renderCharts() {
  const data = createChartData(chartPeriod);
  byId("chart-range-label").textContent = chartPeriod === "week" ? "Last 7 days" : chartPeriod === "month" ? "This month" : "This year";
  if (typeof Chart === "undefined") {
    byId("chart-fallback").hidden = false;
    return;
  }
  const datasetConfig = [
    { label: "Steps", data: data.steps, borderColor: "#8062e8", backgroundColor: "rgba(128, 98, 232, .09)", borderWidth: 2, pointRadius: 2, pointHoverRadius: 4, tension: .35, fill: true },
    { label: "Calories", data: data.calories, borderColor: "#f3a05d", backgroundColor: "rgba(243, 160, 93, .08)", borderWidth: 2, pointRadius: 2, pointHoverRadius: 4, tension: .35, fill: true }
  ];
  if (!smallChart) {
    smallChart = new Chart(byId("progress-chart"), { type: "line", data: { labels: data.labels, datasets: datasetConfig.map((item) => ({ ...item })) }, options: chartOptions(chartPeriod) });
  } else updateOneChart(smallChart, data, chartPeriod);
  if (!largeChart) {
    largeChart = new Chart(byId("progress-chart-large"), { type: "line", data: { labels: data.labels, datasets: datasetConfig.map((item) => ({ ...item })) }, options: chartOptions(chartPeriod) });
  } else updateOneChart(largeChart, data, chartPeriod);
}

function renderProgressSummary() {
  const { start } = getPeriodRange(chartPeriod);
  const startString = localDateString(start);
  const selected = activities.filter((activity) => activity.date >= startString && activity.date <= localDateString(new Date()));
  const totals = totalsFor(selected);
  const label = chartPeriod === "week" ? "This week" : chartPeriod === "month" ? "This month" : "This year";
  byId("period-steps").textContent = formatNumber(totals.steps);
  byId("period-calories").innerHTML = `${formatNumber(totals.calories)} <small>kcal</small>`;
  byId("period-duration").innerHTML = `${formatNumber(totals.duration)} <small>min</small>`;
  byId("period-activities").textContent = formatNumber(selected.length);
  ["steps", "calories", "duration", "activities"].forEach((metric) => { byId(`period-${metric}-caption`).textContent = label; });

  const typeCounts = ["Walking", "Running", "Cycling", "Gym", "Yoga"].map((type) => ({
    type,
    count: selected.filter((activity) => activity.type === type).length
  }));
  const breakdown = byId("type-breakdown");
  breakdown.replaceChildren();
  typeCounts.forEach(({ type, count }) => {
    const item = document.createElement("div");
    item.className = "breakdown-item";
    const labelRow = document.createElement("div");
    labelRow.innerHTML = `<span>${TYPE_ICONS[type]}</span> ${type}`;
    const countRow = document.createElement("strong");
    countRow.textContent = count;
    const unit = document.createElement("small");
    unit.textContent = count === 1 ? " workout" : " workouts";
    countRow.append(unit);
    item.append(labelRow, countRow);
    breakdown.append(item);
  });
}

function renderActivityHistory() {
  const timeFilter = byId("activity-filter").value;
  const typeFilter = byId("type-filter").value;
  const today = new Date();
  const weekStart = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 6);
  let list = [...activities].sort(sortNewest);
  if (timeFilter === "week") list = list.filter((activity) => activity.date >= localDateString(weekStart) && activity.date <= localDateString(today));
  if (timeFilter === "month") list = list.filter((activity) => activity.date.slice(0, 7) === localDateString(today).slice(0, 7));
  if (typeFilter !== "all") list = list.filter((activity) => activity.type === typeFilter);
  byId("activity-count").textContent = list.length;
  renderActivityList(byId("all-activities"), list, true, byId("history-empty"));
}

function renderAll() {
  renderDashboard();
  renderActivityHistory();
  renderProgressSummary();
  renderCharts();
}

function openActivityForm(activityId) {
  const form = byId("activity-form");
  form.reset();
  const activity = activities.find((item) => item.id === activityId);
  byId("activity-id").value = activity ? activity.id : "";
  byId("modal-title").textContent = activity ? "Edit activity" : "Add an activity";
  byId("save-activity").innerHTML = activity ? "Save changes <span>→</span>" : "Save activity <span>→</span>";
  byId("activity-date").value = activity ? activity.date : localDateString(new Date());
  if (activity) {
    byId("activity-name").value = activity.name;
    byId("activity-type").value = activity.type;
    byId("activity-duration").value = activity.duration;
    byId("activity-calories").value = activity.calories;
    byId("activity-steps").value = activity.steps;
  }
  byId("activity-modal").hidden = false;
  document.body.style.overflow = "hidden";
  byId("activity-name").focus();
}

function closeActivityForm() {
  byId("activity-modal").hidden = true;
  document.body.style.overflow = "";
}

function saveActivity(event) {
  event.preventDefault();
  const id = byId("activity-id").value;
  const previous = activities.find((item) => item.id === id);
  const activity = {
    id: id || (window.crypto && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`),
    name: byId("activity-name").value.trim(),
    type: byId("activity-type").value,
    duration: Number(byId("activity-duration").value),
    calories: Number(byId("activity-calories").value),
    steps: Number(byId("activity-steps").value),
    date: byId("activity-date").value,
    createdAt: previous ? previous.createdAt : Date.now()
  };
  if (!activity.name || !activity.date || activity.duration < 1 || activity.calories < 0 || activity.steps < 0) {
    showToast("Please check the activity details and try again.");
    return;
  }
  activities = previous ? activities.map((item) => item.id === id ? activity : item) : [...activities, activity];
  saveToStorage(STORAGE_KEYS.activities, activities);
  closeActivityForm();
  renderAll();
  showToast(previous ? "Activity updated." : "Activity saved. Nice work!");
}

function deleteActivity(id) {
  const activity = activities.find((item) => item.id === id);
  if (!activity || !window.confirm(`Delete "${activity.name}" from your history?`)) return;
  activities = activities.filter((item) => item.id !== id);
  saveToStorage(STORAGE_KEYS.activities, activities);
  renderAll();
  showToast("Activity deleted.");
}

function setActiveView(viewName) {
  document.querySelectorAll(".view").forEach((view) => view.classList.toggle("active-view", view.id === `${viewName}-view`));
  document.querySelectorAll(".nav-link[data-view]").forEach((link) => link.classList.toggle("active", link.dataset.view === viewName));
  const titles = { dashboard: "Dashboard", activities: "Activities", progress: "Progress", goals: "My goals" };
  byId("page-title").textContent = titles[viewName] || "Dashboard";
  byId("sidebar").classList.remove("open");
  if (viewName === "progress") {
    renderProgressSummary();
    renderCharts();
  }
}

function saveGoals(event) {
  event.preventDefault();
  const nextGoals = {
    steps: Number(byId("goal-steps").value),
    calories: Number(byId("goal-calories").value),
    duration: Number(byId("goal-duration").value)
  };
  if (Object.values(nextGoals).some((value) => !Number.isFinite(value) || value <= 0)) {
    showToast("Enter a goal greater than zero for each target.");
    return;
  }
  goals = nextGoals;
  saveToStorage(STORAGE_KEYS.goals, goals);
  renderDashboard();
  showToast("Your daily goals have been saved.");
}

function initialize() {
  setHeaderDates();
  byId("goal-steps").value = goals.steps;
  byId("goal-calories").value = goals.calories;
  byId("goal-duration").value = goals.duration;
  document.querySelectorAll(".nav-link[data-view]").forEach((link) => link.addEventListener("click", () => setActiveView(link.dataset.view)));
  document.querySelectorAll("[data-go-to]").forEach((button) => button.addEventListener("click", () => setActiveView(button.dataset.goTo)));
  document.querySelectorAll("[data-open-form]").forEach((button) => button.addEventListener("click", () => openActivityForm()));
  byId("add-activity-top").addEventListener("click", () => openActivityForm());
  byId("close-modal").addEventListener("click", closeActivityForm);
  byId("cancel-modal").addEventListener("click", closeActivityForm);
  byId("activity-modal").addEventListener("click", (event) => { if (event.target === byId("activity-modal")) closeActivityForm(); });
  document.addEventListener("keydown", (event) => { if (event.key === "Escape" && !byId("activity-modal").hidden) closeActivityForm(); });
  byId("activity-form").addEventListener("submit", saveActivity);
  byId("goals-form").addEventListener("submit", saveGoals);
  byId("activity-filter").addEventListener("change", renderActivityHistory);
  byId("type-filter").addEventListener("change", renderActivityHistory);
  document.querySelectorAll(".period-button").forEach((button) => button.addEventListener("click", () => {
    chartPeriod = button.dataset.period;
    document.querySelectorAll(".period-button").forEach((item) => item.classList.toggle("active", item.dataset.period === chartPeriod));
    renderProgressSummary();
    renderCharts();
  }));
  byId("mobile-menu").addEventListener("click", () => byId("sidebar").classList.toggle("open"));
  byId("reset-data").addEventListener("click", () => {
    if (!window.confirm("This will permanently delete all activities and reset your goals on this device. Continue?")) return;
    activities = [];
    goals = { ...DEFAULT_GOALS };
    saveToStorage(STORAGE_KEYS.activities, activities);
    saveToStorage(STORAGE_KEYS.goals, goals);
    byId("goal-steps").value = goals.steps;
    byId("goal-calories").value = goals.calories;
    byId("goal-duration").value = goals.duration;
    renderAll();
    setActiveView("dashboard");
    showToast("Your tracker has been reset.");
  });
  if (typeof Chart === "undefined") byId("chart-fallback").hidden = false;
  renderAll();
}

document.addEventListener("DOMContentLoaded", initialize);
