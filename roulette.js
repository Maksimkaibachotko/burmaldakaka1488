const SPIN_DURATION = 3500;

let playerName = "";
let balance = 0;
let attempts = 10;
let spinning = false;
let currentRotation = 0;
let history = [];

function showScreen(id) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  document.getElementById("screen-" + id).classList.add("active");
}

function startGame() {
  const input = document.getElementById("name-input").value.trim();
  if (!input) return;

  playerName = input;
  balance = 0;
  attempts = 10;
  history = [];
  currentRotation = 0;
  spinning = false;

  const short = playerName.length > 10 ? playerName.slice(0, 10) + "…" : playerName;
  document.getElementById("player-name").textContent = playerName.toUpperCase();
  document.getElementById("win-name").textContent = short;
  document.getElementById("lose-name").textContent = short;

  const wheel = document.getElementById("wheel");
  wheel.style.transition = "none";
  wheel.style.transform = "rotate(0deg)";

  updateStats();
  document.getElementById("result-banner").className = "result-banner hidden";
  document.getElementById("history-list").innerHTML = "";
  document.getElementById("spin-btn").disabled = false;
  document.getElementById("spin-btn").textContent = "🎰 КРУТИТИ!";

  showScreen("game");
}

function updateStats() {
  document.getElementById("attempts-left").textContent = attempts;

  const balEl = document.getElementById("balance-value");
  const boxEl = document.getElementById("balance-box");
  balEl.textContent = (balance >= 0 ? "+" : "") + balance + " ₴";
  if (balance < 0) {
    balEl.classList.add("negative");
    boxEl.classList.add("negative");
  } else {
    balEl.classList.remove("negative");
    boxEl.classList.remove("negative");
  }
}

function spin() {
  if (spinning || attempts <= 0) return;
  spinning = true;

  document.getElementById("result-banner").className = "result-banner hidden";
  const btn = document.getElementById("spin-btn");
  btn.disabled = true;
  btn.textContent = "⏳ КРУТИТЬСЯ...";

  // WIN = right half (arrow at 0deg = right side of wheel)
  // Wheel segments: right half = WIN (angles -90..90 from right = 270..360 + 0..90 in standard)
  // Divider is vertical line. Arrow points right = 0deg.
  // arrowAngle on wheel = (-currentRotation) mod 360
  // WIN zone: 270..360 and 0..90 → i.e. within 90deg of 0
  // LOSE zone: 90..270
  // We pick landing angle in wheel coords, avoid ±15deg from 90 and 270

  const isWin = Math.random() < 0.5;

  let landingAngle;
  if (isWin) {
    // right half: -80..80 (±80 from 0)
    landingAngle = -80 + Math.random() * 160;
  } else {
    // left half: 100..260 (centered on 180)
    landingAngle = 100 + Math.random() * 160;
  }

  // Normalize to 0..360
  const normalLanding = ((landingAngle % 360) + 360) % 360;

  // We need: (-currentRotation - totalDelta) mod 360 = normalLanding
  // => totalDelta mod 360 = (-currentRotation - normalLanding) mod 360
  const needed = ((-currentRotation - normalLanding) % 360 + 360) % 360;
  const fullSpins = 360 * (6 + Math.floor(Math.random() * 5));
  const totalDelta = fullSpins + needed;
  currentRotation += totalDelta;

  const wheel = document.getElementById("wheel");
  wheel.style.transition = `transform ${SPIN_DURATION}ms cubic-bezier(0.15, 0.65, 0.1, 1)`;
  wheel.style.transform = `rotate(${currentRotation}deg)`;

  setTimeout(() => {
    spinning = false;
    const delta = isWin ? 100 : -100;
    balance += delta;
    attempts--;

    const res = {
      attempt: 10 - attempts,
      delta,
      label: isWin
        ? playerName + " ВИГРАВ 100 ГРН! 🤑"
        : playerName + " ПРОГРАВ 100 ГРН! 💀",
    };
    history.unshift(res);

    // Show banner
    const banner = document.getElementById("result-banner");
    banner.textContent = res.label;
    banner.className = "result-banner " + (isWin ? "win" : "lose");

    updateStats();
    updateHistory();

    if (attempts <= 0) {
      btn.disabled = true;
      btn.textContent = "ГРА ЗАКІНЧЕНА";
      setTimeout(showFinal, 1400);
    } else {
      btn.disabled = false;
      btn.textContent = "🎰 КРУТИТИ!";
    }
  }, SPIN_DURATION + 80);
}

function updateHistory() {
  const list = document.getElementById("history-list");
  list.innerHTML = history.map(h =>
    `<div class="entry ${h.delta > 0 ? 'win' : 'lose'}">
      #${h.attempt} → ${h.delta > 0 ? '+100 ₴ 🤑' : '-100 ₴ 💀'}
    </div>`
  ).join("");
}

function showFinal() {
  const wins = history.filter(h => h.delta > 0).length;
  const losses = history.filter(h => h.delta < 0).length;

  const emoji = balance > 0 ? "🏆" : balance < 0 ? "💸" : "🤝";
  const verdict =
    balance > 200 ? "ЛЕГЕНДА БУРМАЛДИ!" :
    balance > 0   ? "НЕПОГАНИЙ РЕЗУЛЬТАТ!" :
    balance === 0 ? "НІЧИЯ!" :
    balance > -200 ? "ТРОХИ НЕ ПОЩАСТИЛО..." :
    "БУРМАЛДА ЗАВЖДИ ВИГРАЄ 😂";

  document.getElementById("final-emoji").textContent = emoji;
  document.getElementById("final-player").textContent = playerName.toUpperCase() + " • 10/10 СПРОБ";

  const balEl = document.getElementById("final-balance");
  balEl.textContent = (balance >= 0 ? "+" : "") + balance + " ₴";
  balEl.className = "final-balance-value" + (balance > 0 ? "" : balance < 0 ? " negative" : " zero");

  const box = document.getElementById("final-balance-box");
  box.className = "final-balance-box" + (balance < 0 ? " negative" : "");

  document.getElementById("final-verdict").textContent = verdict;
  document.getElementById("final-wins").textContent = wins;
  document.getElementById("final-losses").textContent = losses;

  const hist = document.getElementById("final-history");
  hist.innerHTML = [...history].reverse().map((h, i) =>
    `<div class="entry ${h.delta > 0 ? 'win' : 'lose'}">
      <span>Спроба #${h.attempt}</span>
      <span>${h.delta > 0 ? '+100 ₴ 🤑' : '-100 ₴ 💀'}</span>
    </div>`
  ).join("");

  showScreen("final");
}

function closeGame() {
  document.getElementById("name-input").value = "";
  showScreen("intro");
}

// Enter key on input
document.getElementById("name-input").addEventListener("keydown", function(e) {
  if (e.key === "Enter") startGame();
});
