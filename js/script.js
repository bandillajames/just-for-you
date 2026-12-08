
(() => {
  "use strict";

  const $ = (selector) => document.querySelector(selector);

  const steps = [
    $("#step-landing"),
    $("#step-date"),
    $("#step-calendar"),
    $("#step-time"),
    $("#step-food"),
    $("#step-result")
  ];

  const btnYes = $("#btn-yes");
  const btnNo = $("#btn-no");
  const noMessage = $("#no-message");

  const dateOptions = $("#date-options");
  const foodOptions = $("#food-options");

  const btnDateNext = $("#date-next");
  const datePicker = $("#date-picker");
  const btnCalNext = $("#cal-next");

  const timePicker = $("#time-picker");
  const btnTimeBack = $("#time-back");
  const btnTimeNext = $("#time-next");

  const btnFoodBack = $("#food-back");
  const btnFoodNext = $("#food-next");

  const btnSavePlan = $("#save-plan");
  const btnRestart = $("#restart");

  const CACHE_KEY = "willYouBeMyDate";

   const DATE_TYPES = [
  { emoji: "🕹️", label: "Arcade Games" },
  { emoji: "🌌", label: "Stargazing Walk" },
  { emoji: "🖼️", label: "Museum Date" },
  { emoji: "☕", label: "Coffee Date" },
  { emoji: "🍡", label: "Street Food Trip" },
  { emoji: "🌷", label: "Park Picnics" }
];

 const FOOD_TYPES = [
  { emoji: "🍕", label: "Pizza" },
  { emoji: "🍢", label: "Street Food" },
  { emoji: "🍜", label: "Ramen" },
  { emoji: "🍔", label: "Burgers" },
  { emoji: "🍟", label: "Fries" },
  { emoji: "🍧", label: "Halo-Halo" }
];

  let pickedDate = null;
  let pickedDay = null;
  let pickedTime = null;
  let pickedFood = null;

  // NAVIGATION

  function goToStep(target) {
    steps.forEach((step) => step.classList.remove("active"));
    target.classList.add("active");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // PLAYFUL NO BUTTON

  const noMessages = [
    "Hehe, not so fast! 🙈",
    "Oops! You almost got me! 😂",
    "Catch me if you can! 💗"
  ];

  let noAttempts = 0;
  const maxEscapes = Infinity;
  let noButtonTimer = null;

  function resetNoButtonPosition() {
    btnNo.classList.remove("running-away");
    btnNo.style.left = "";
    btnNo.style.top = "";
  }

  function moveNoButton() {
    if (noAttempts >= maxEscapes) return;

    const rect = btnNo.getBoundingClientRect();

    const maxX = Math.max(15, window.innerWidth - rect.width - 15);
    const maxY = Math.max(15, window.innerHeight - rect.height - 15);

    const randomX = 15 + Math.random() * Math.max(0, maxX - 15);
    const randomY = 15 + Math.random() * Math.max(0, maxY - 15);

    btnNo.classList.add("running-away");
    btnNo.style.left = randomX + "px";
    btnNo.style.top = randomY + "px";

    noMessage.textContent = noMessages[noAttempts];
    noMessage.classList.remove("bump");
    void noMessage.offsetWidth;
    noMessage.classList.add("bump");

    noAttempts++;

    if (noAttempts === maxEscapes) {
      clearTimeout(noButtonTimer);

      noButtonTimer = setTimeout(() => {
        resetNoButtonPosition();
        noMessage.textContent =
          "Hahaha, okay! I'll stop running. It's your choice. ♡";
      }, 700);
    }
  }

  btnNo.addEventListener("mouseenter", () => {
    if (noAttempts < maxEscapes) moveNoButton();
  });

  btnNo.addEventListener("click", () => {
    if (noAttempts < maxEscapes) {
      moveNoButton();
    } else {
      resetNoButtonPosition();
      noMessage.textContent =
        "No worries at all! Thanks for considering my invitation. ♡";
    }
  });

  // YES BUTTON

  btnYes.addEventListener("click", () => {
    goToStep($("#step-date"));
  });

  // BUILD OPTION BUTTONS

  function buildOptions(container, items, type, callback) {
    container.innerHTML = "";

    items.forEach((item) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "option";
      button.dataset[type] = item.label;

      const emoji = document.createElement("span");
      emoji.className = "opt-emoji";
      emoji.textContent = item.emoji;

      const label = document.createElement("span");
      label.textContent = item.label;

      button.append(emoji, label);

      button.addEventListener("click", () => {
        container.querySelectorAll(".option").forEach((option) => {
          option.classList.remove("selected");
        });

        button.classList.add("selected");
        callback(item.label);
      });

      container.appendChild(button);
    });
  }

  buildOptions(dateOptions, DATE_TYPES, "date", (label) => {
    pickedDate = label;
    btnDateNext.disabled = false;
    saveState();
  });

  buildOptions(foodOptions, FOOD_TYPES, "food", (label) => {
    pickedFood = label;
    btnFoodNext.disabled = false;
    saveState();
  });

  // SAVE AND RESTORE PROGRESS

  function saveState() {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({
        date: pickedDate,
        day: pickedDay,
        time: pickedTime,
        food: pickedFood
      }));
    } catch (error) {
      console.warn("Could not save progress.", error);
    }
  }

  function selectSavedOption(container, type, value) {
    const option = [...container.querySelectorAll(".option")].find(
      (item) => item.dataset[type] === value
    );

    if (option) option.classList.add("selected");
  }

  function restoreState() {
    let state = null;

    try {
      state = JSON.parse(localStorage.getItem(CACHE_KEY));
    } catch (error) {
      state = null;
    }

    if (!state) return;

    pickedDate = state.date || null;
    pickedDay = state.day || null;
    pickedTime = state.time || null;
    pickedFood = state.food || null;

    if (pickedDate) {
      selectSavedOption(dateOptions, "date", pickedDate);
      btnDateNext.disabled = false;
    }

    if (pickedDay) {
      datePicker.value = pickedDay;
      btnCalNext.disabled = false;
    }

    if (pickedTime) {
      timePicker.value = pickedTime;
      btnTimeNext.disabled = false;
    }

    if (pickedFood) {
      selectSavedOption(foodOptions, "food", pickedFood);
      btnFoodNext.disabled = false;
    }

    if (pickedDate && pickedDay && pickedTime && pickedFood) {
      updateSummary();
      goToStep($("#step-result"));
    } else if (pickedTime) {
      goToStep($("#step-food"));
    } else if (pickedDay) {
      goToStep($("#step-time"));
    } else if (pickedDate) {
      goToStep($("#step-calendar"));
    }
  }

  // DATE PICKER

  const today = new Date();

  datePicker.min = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
  ].join("-");

  btnDateNext.addEventListener("click", () => {
    if (pickedDate) goToStep($("#step-calendar"));
  });

  datePicker.addEventListener("change", () => {
    pickedDay = datePicker.value || null;
    btnCalNext.disabled = !pickedDay;
    saveState();
  });

  btnCalNext.addEventListener("click", () => {
    if (pickedDay) goToStep($("#step-time"));
  });

  // TIME PICKER

  btnTimeBack.addEventListener("click", () => {
    goToStep($("#step-calendar"));
  });

  timePicker.addEventListener("change", () => {
    pickedTime = timePicker.value || null;
    btnTimeNext.disabled = !pickedTime;
    saveState();
  });

  btnTimeNext.addEventListener("click", () => {
    if (pickedTime) goToStep($("#step-food"));
  });

  // FOOD SELECTION

  btnFoodBack.addEventListener("click", () => {
    goToStep($("#step-time"));
  });

  btnFoodNext.addEventListener("click", () => {
    if (!pickedFood) return;

    updateSummary();
    goToStep($("#step-result"));
    burstConfetti();
    saveState();
  });

  // DATE AND TIME FORMATTING

  function formatDay(value) {
    if (!value) return "—";

    return new Date(value + "T00:00:00").toLocaleDateString(
      undefined,
      {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric"
      }
    );
  }

  function formatTime(value) {
    if (!value) return "—";

    const [hour, minute] = value.split(":").map(Number);
    const suffix = hour >= 12 ? "PM" : "AM";
    const hour12 = ((hour + 11) % 12) + 1;

    return `${hour12}:${String(minute).padStart(2, "0")} ${suffix}`;
  }

  // SUMMARY

  function updateSummary() {
    $("#result-date").textContent = pickedDate || "—";
    $("#result-day").textContent = formatDay(pickedDay);
    $("#result-time").textContent = formatTime(pickedTime);
    $("#result-food").textContent = pickedFood || "—";
  }

  // CONFETTI

  function burstConfetti() {
    const colors = ["#d99aa5", "#e9c9a6", "#f1d8dc", "#b75e70", "#fff0d9"];
    const count = Math.min(55, Math.floor(window.innerWidth / 8));

    for (let i = 0; i < count; i++) {
      const piece = document.createElement("div");

      piece.className = "confetti";
      piece.style.left = Math.random() * 100 + "vw";
      piece.style.background = colors[
        Math.floor(Math.random() * colors.length)
      ];
      piece.style.width = "7px";
      piece.style.height = "10px";
      piece.style.borderRadius = "50%";
      piece.style.animationDuration = 3 + Math.random() * 2 + "s";

      document.body.appendChild(piece);
      setTimeout(() => piece.remove(), 6000);
    }
  }

  // DOWNLOAD PLAN

  function buildTxtContent() {
    return [
      "A LITTLE DATE PLAN ♡",
      "==============================",
      "",
      "Our plan: " + (pickedDate || "—"),
      "The day: " + formatDay(pickedDay),
      "The time: " + formatTime(pickedTime),
      "The food: " + (pickedFood || "—"),
      "",
      "Thanks for considering a little date with me.",
      "Looking forward to it! ♡"
    ].join("\n");
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[character]);
  }

  function buildHtmlContent() {
    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>A Little Date Plan ♡</title>
<style>
body {
  margin: 0;
  padding: 25px;
  min-height: 100vh;
  display: grid;
  place-items: center;
  background: #f8eeeb;
  color: #514047;
  font-family: Arial, sans-serif;
}
.card {
  width: 100%;
  max-width: 450px;
  padding: 35px;
  box-sizing: border-box;
  border-radius: 24px;
  background: #fffaf5;
  box-shadow: 0 20px 60px #86404f20;
  text-align: center;
}
h1 { color: #86404f; }
.item {
  margin: 12px 0;
  padding: 15px;
  border-radius: 12px;
  background: #f8e9e8;
}
.label { color: #927f83; font-size: 12px; }
.value { margin-top: 5px; color: #86404f; font-weight: bold; }
.note { margin-top: 25px; color: #b75e70; }
</style>
</head>
<body>
<div class="card">
<h1>A little date plan ♡</h1>
<p>Here's what our date could look like.</p>
<div class="item"><div class="label">OUR PLAN</div><div class="value">${escapeHtml(pickedDate || "—")}</div></div>
<div class="item"><div class="label">THE DAY</div><div class="value">${escapeHtml(formatDay(pickedDay))}</div></div>
<div class="item"><div class="label">THE TIME</div><div class="value">${escapeHtml(formatTime(pickedTime))}</div></div>
<div class="item"><div class="label">THE FOOD</div><div class="value">${escapeHtml(pickedFood || "—")}</div></div>
<p class="note">Thanks for considering a little date with me. ♡</p>
</div>
</body>
</html>`;
  }

  function downloadFile(filename, content, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = filename;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  btnSavePlan.addEventListener("click", () => {
    if (!pickedDate || !pickedDay || !pickedTime || !pickedFood) {
      alert("Please complete your date plan first.");
      return;
    }

    downloadFile(
      "our-date-plan.txt",
      buildTxtContent(),
      "text/plain;charset=utf-8"
    );

    downloadFile(
      "our-date-plan.html",
      buildHtmlContent(),
      "text/html;charset=utf-8"
    );
  });

  // RESTART

  btnRestart.addEventListener("click", () => {
    pickedDate = null;
    pickedDay = null;
    pickedTime = null;
    pickedFood = null;
    noAttempts = 0;

    clearTimeout(noButtonTimer);
    resetNoButtonPosition();

    btnNo.textContent = "Maybe another time 🙈";
    noMessage.textContent = "";

    btnDateNext.disabled = true;
    btnCalNext.disabled = true;
    btnTimeNext.disabled = true;
    btnFoodNext.disabled = true;

    datePicker.value = "";
    timePicker.value = "";

    dateOptions.querySelectorAll(".option").forEach((option) => {
      option.classList.remove("selected");
    });

    foodOptions.querySelectorAll(".option").forEach((option) => {
      option.classList.remove("selected");
    });

    try {
      localStorage.removeItem(CACHE_KEY);
    } catch (error) {
      console.warn("Could not clear saved progress.", error);
    }

    goToStep($("#step-landing"));
  });

  // START

  restoreState();

})();
/* =========================================
   ENVELOPE INTRO INTERACTION
========================================= */

document.addEventListener("DOMContentLoaded", () => {
  const intro = document.getElementById("letter-intro");
  const envelope = document.getElementById("envelope-wrapper");
  const openButton = document.getElementById("open-letter");
  const continueButton = document.getElementById("continue-letter");

  if (!intro || !envelope || !openButton || !continueButton) {
    return;
  }

  openButton.addEventListener("click", () => {
    envelope.classList.add("open");

    openButton.hidden = true;

    setTimeout(() => {
      continueButton.hidden = false;
    }, 1100);
  });

  continueButton.addEventListener("click", () => {
    intro.classList.add("leaving");

    setTimeout(() => {
      intro.remove();
    }, 750);
  });
});
