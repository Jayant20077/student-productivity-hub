document.addEventListener("DOMContentLoaded", () => {

  /* ================= STUDY TIMER ================= */
  const timerDisplay = document.getElementById("timer");
  const startBtn = document.getElementById("startBtn");
  const stopBtn = document.getElementById("stopBtn");

  let seconds = 0;
  let timerInterval = null;

  startBtn.addEventListener("click", () => {
    if (timerInterval) return;

    timerInterval = setInterval(() => {
      seconds++;

      const minutes = Math.floor(seconds / 60);
      const secs = seconds % 60;

      timerDisplay.textContent =
        `${minutes < 10 ? "0" : ""}${minutes}:${secs < 10 ? "0" : ""}${secs}`;
    }, 1000);
  });

  /* ================= STUDY HISTORY ================= */
  const sessionList = document.getElementById("sessionList");
  let sessions = JSON.parse(localStorage.getItem("sessions")) || [];

  function renderSessions() {
    sessionList.innerHTML = "";
    sessions.forEach(time => {
      const li = document.createElement("li");
      li.textContent = time;
      sessionList.appendChild(li);
    });
  }

  stopBtn.addEventListener("click", () => {
    clearInterval(timerInterval);
    timerInterval = null;

    const timeStudied = timerDisplay.textContent;
    sessions.push(timeStudied);
    localStorage.setItem("sessions", JSON.stringify(sessions));

    renderSessions();
    updateGoalProgress();
    updateTotalStudyTime();
  });

  renderSessions();

  /* ================= TASK LIST ================= */
  const taskInput = document.getElementById("taskInput");
  const addTaskBtn = document.getElementById("addTaskBtn");
  const taskList = document.getElementById("taskList");

  addTaskBtn.addEventListener("click", () => {
    if (!taskInput.value.trim()) return;

    const li = document.createElement("li");
    li.textContent = taskInput.value;
    li.onclick = () => li.remove();

    taskList.appendChild(li);
    taskInput.value = "";
  });

  /* ================= DARK MODE ================= */
  const darkModeBtn = document.getElementById("darkModeBtn");

  if (localStorage.getItem("darkMode") === "enabled") {
    document.body.classList.add("dark-mode");
  }

  darkModeBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
    localStorage.setItem(
      "darkMode",
      document.body.classList.contains("dark-mode") ? "enabled" : "disabled"
    );
  });

  /* ================= DAILY STUDY GOAL ================= */
  const goalInput = document.getElementById("goalInput");
  const saveGoalBtn = document.getElementById("saveGoalBtn");
  const goalStatus = document.getElementById("goalStatus");
  const goalProgress = document.getElementById("goalProgress");

  let dailyGoal = Number(localStorage.getItem("dailyGoal")) || null;
  if (dailyGoal) goalInput.value = dailyGoal;

  function getTotalMinutes() {
    let totalSeconds = 0;
    sessions.forEach(time => {
      const [m, s] = time.split(":").map(Number);
      totalSeconds += m * 60 + s;
    });
    return Math.floor(totalSeconds / 60);
  }

  function updateGoalProgress() {
    if (!dailyGoal) {
      goalStatus.textContent = "No goal set";
      goalProgress.value = 0;
      return;
    }

    const studied = getTotalMinutes();
    goalProgress.value = Math.min((studied / dailyGoal) * 100, 100);

    goalStatus.textContent =
      studied >= dailyGoal
        ? "🎉 Daily goal achieved!"
        : `Studied ${studied} / ${dailyGoal} minutes`;
  }

  saveGoalBtn.addEventListener("click", () => {
    dailyGoal = Number(goalInput.value);
    localStorage.setItem("dailyGoal", dailyGoal);
    updateGoalProgress();
  });

  updateGoalProgress();

  /* ================= STUDY STATISTICS ================= */
  const totalStudyTimeText = document.getElementById("totalStudyTime");
  const clearHistoryBtn = document.getElementById("clearHistoryBtn");

  function updateTotalStudyTime() {
    totalStudyTimeText.textContent = getTotalMinutes();
  }

  clearHistoryBtn.addEventListener("click", () => {
    const confirmClear = confirm("Are you sure you want to clear all study history?");
    if (!confirmClear) return;

    sessions = [];
    localStorage.removeItem("sessions");

    renderSessions();
    updateGoalProgress();
    updateTotalStudyTime();
  });

  updateTotalStudyTime();

  /* ================= POMODORO MODE ================= */
  const pomodoroModeText = document.getElementById("pomodoroMode");
  const startPomodoroBtn = document.getElementById("startPomodoroBtn");
  const stopPomodoroBtn = document.getElementById("stopPomodoroBtn");
  const pomodoroCountText = document.getElementById("pomodoroCount");

  let pomodoroSeconds = 25 * 60;
  let pomodoroInterval = null;
  let pomodoroMode = "focus";

  let pomodoroCount = Number(localStorage.getItem("pomodoroCount")) || 0;
  pomodoroCountText.textContent = pomodoroCount;

  function updatePomodoroUI() {
    const m = Math.floor(pomodoroSeconds / 60);
    const s = pomodoroSeconds % 60;

    timerDisplay.textContent =
      `${m < 10 ? "0" : ""}${m}:${s < 10 ? "0" : ""}${s}`;
    pomodoroModeText.textContent =
      pomodoroMode === "focus" ? "Mode: Focus" : "Mode: Break";
  }

  function startPomodoro() {
    if (pomodoroInterval) return;

    pomodoroInterval = setInterval(() => {
      pomodoroSeconds--;

      if (pomodoroSeconds <= 0) {
        if (pomodoroMode === "focus") {
          pomodoroMode = "break";
          pomodoroSeconds = 5 * 60;
        } else {
          pomodoroMode = "focus";
          pomodoroSeconds = 25 * 60;
          pomodoroCount++;
          pomodoroCountText.textContent = pomodoroCount;
          localStorage.setItem("pomodoroCount", pomodoroCount);
        }
      }

      updatePomodoroUI();
    }, 1000);
  }

  function stopPomodoro() {
    clearInterval(pomodoroInterval);
    pomodoroInterval = null;
  }

  startPomodoroBtn.onclick = () => {
    stopPomodoro();
    pomodoroMode = "focus";
    pomodoroSeconds = 25 * 60;
    updatePomodoroUI();
    startPomodoro();
  };

  stopPomodoroBtn.onclick = stopPomodoro;

});
