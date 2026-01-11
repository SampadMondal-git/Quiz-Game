let currentLevel = 0;
let score = 0;
let levels = [];
let userAnswers = {};
let locked = {};

async function startQuiz(category) {
  userAnswers = {};
  locked = {};

  document.getElementById("categoryScreen").classList.add("hidden");
  document.getElementById("quizScreen").classList.remove("hidden");
  document.getElementById("categoryTitle").textContent = category.toUpperCase() + " QUIZ";

  const res = await fetch("questions.json");
  const data = await res.json();

  levels = data[category];
  currentLevel = 0;
  score = 0;

  document.getElementById("score").textContent = "Score: 0";
  updateUI();
  updateProgress();
}

function updateUI() {
  const q = levels[currentLevel];

  document.getElementById("level").textContent = `LEVEL ${q.level}`;
  document.getElementById("questions").textContent = q.question.text;

  document.querySelectorAll(".option").forEach((el, i) => {
    el.textContent = q.question.options[i];
    el.className = "option";
  });

  // restore previous selection
  if (userAnswers[currentLevel]) {
    document.querySelectorAll(".option").forEach(opt => {
      if (opt.textContent === userAnswers[currentLevel]) {
        opt.classList.add("selected");

        if (locked[currentLevel]) {
          opt.classList.add(
            opt.textContent === q.question.correctAnswer ? "correct" : "wrong"
          );
        }
      }
    });
  }

  document.getElementById("prev").disabled = currentLevel === 0;
  document.getElementById("next").disabled = !locked[currentLevel];
}

function selectOption(el) {
  if (locked[currentLevel]) return;

  document.querySelectorAll(".option").forEach(o =>
    o.classList.remove("selected", "wrong")
  );

  el.classList.add("selected");
  userAnswers[currentLevel] = el.textContent;
}

function submitAnswer() {
  if (locked[currentLevel]) return;

  const selected = document.querySelector(".option.selected");
  if (!selected) return alert("Select an option");

  const correct = levels[currentLevel].question.correctAnswer;

  if (selected.textContent === correct) {
    selected.classList.add("correct");
    score += 10;
    locked[currentLevel] = true;
    document.getElementById("next").disabled = false;
  } else {
    selected.classList.add("wrong");

    setTimeout(() => {
      selected.classList.remove("wrong", "selected");
      userAnswers[currentLevel] = undefined;
    }, 600);
  }

  document.getElementById("score").textContent = `Score: ${score}`;
}

function nextLevel() {
  if (!locked[currentLevel]) return;

  if (currentLevel < levels.length - 1) {
    currentLevel++;
    updateUI();
    updateProgress();
  } else {
    document.getElementById("finalScore").textContent = score;
    document.getElementById("endModal").style.display = "flex";
  }
}

function prevLevel() {
  if (currentLevel > 0) {
    currentLevel--;
    updateUI();
    updateProgress();
  }
}

function updateProgress() {
  document.querySelector(".progress").style.width =
    `${((currentLevel + 1) / levels.length) * 100}%`;
}

function goHome() {
  document.getElementById("quizScreen").classList.add("hidden");
  document.getElementById("categoryScreen").classList.remove("hidden");
  document.getElementById("endModal").style.display = "none";
}
