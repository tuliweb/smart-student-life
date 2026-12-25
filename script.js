
// =====================================
// 1. LOCAL STORAGE HELPER
// =====================================

function getData(key, defaultValue) {
    let data = localStorage.getItem(key);

    if (data === null) {
        return defaultValue;
    }

    return JSON.parse(data);
}

function saveData(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}


// =====================================
// 2. STUDY GOALS & PROGRESS
// =====================================

let studyTasks = document.querySelectorAll(".studyTask");

let savedGoals = getData("studyGoals", []);

studyTasks.forEach(function(task, index) {
    task.checked = savedGoals[index] || false;
});

function updateProgress() {

    let completed = 0;

    studyTasks.forEach(function(task) {
        if (task.checked) {
            completed++;
        }
    });

    let total = studyTasks.length;

    if (total === 0) return;

    let percentage = Math.round((completed / total) * 100);

    let fill = document.getElementById("progressFill");
    let text = document.getElementById("progressText");
    let number = document.getElementById("progressNumber");
    let count = document.getElementById("goalCount");

    if (fill) fill.style.width = percentage + "%";

    if (text) {
        text.innerText = percentage + "% Completed";
    }

    if (number) {
        number.innerText = percentage + "%";
    }

    if (count) {
        count.innerText = completed + "/" + total;
    }

    let goals = [];

    studyTasks.forEach(function(task) {
        goals.push(task.checked);
    });

    saveData("studyGoals", goals);
}

studyTasks.forEach(function(task) {
    task.addEventListener("change", updateProgress);
});

updateProgress();


// =====================================
// 3. ASSIGNMENT MANAGER
// =====================================

let assignments = getData("assignments", []);

function showAssignments() {

    let list = document.getElementById("assignmentList");

    if (!list) return;

    list.innerHTML = "";

    assignments.forEach(function(item, index) {

        let div = document.createElement("div");
        div.className = "assignment-item";

        let details = document.createElement("div");

        let title = document.createElement("strong");
        title.textContent = item.name;

        if (item.completed) {
            title.className = "completed";
        }

        let date = document.createElement("p");
        date.textContent = item.date
            ? "Deadline: " + item.date
            : "No deadline set";

        details.appendChild(title);
        details.appendChild(date);

        let completeBtn = document.createElement("button");
        completeBtn.textContent = item.completed
            ? "Completed"
            : "Complete";

        completeBtn.className = "complete-btn";

        completeBtn.addEventListener("click", function() {
            assignments[index].completed =
                !assignments[index].completed;

            saveData("assignments", assignments);
            showAssignments();
        });

        let deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";

        deleteBtn.addEventListener("click", function() {
            assignments.splice(index, 1);

            saveData("assignments", assignments);
            showAssignments();
        });

        div.appendChild(details);
        div.appendChild(completeBtn);
        div.appendChild(deleteBtn);

        list.appendChild(div);
    });

    let pending = assignments.filter(function(item) {
        return !item.completed;
    }).length;

    let count = document.getElementById("assignmentCount");

    if (count) {
        count.innerText = pending;
    }
}

function addAssignment() {

    let input = document.getElementById("assignmentInput");
    let date = document.getElementById("assignmentDate");

    if (!input || input.value.trim() === "") {
        alert("Please enter an assignment name!");
        return;
    }

    assignments.push({
        name: input.value.trim(),
        date: date ? date.value : "",
        completed: false
    });

    saveData("assignments", assignments);

    input.value = "";

    if (date) date.value = "";

    showAssignments();
}

showAssignments();


// =====================================
// 4. POMODORO FOCUS TIMER
// =====================================

let timeLeft = 25 * 60;
let timerInterval = null;
let isBreak = false;

function displayTimer() {

    let timer = document.getElementById("timer");

    if (!timer) return;

    let minutes = Math.floor(timeLeft / 60);
    let seconds = timeLeft % 60;

    timer.innerText =
        String(minutes).padStart(2, "0") +
        ":" +
        String(seconds).padStart(2, "0");
}

function startTimer() {

    if (timerInterval !== null) return;

    let status = document.getElementById("timerStatus");

    if (status) {
        status.innerText = isBreak
            ? "Break Time! Relax."
            : "Stay Focused! Keep Studying.";
    }

    timerInterval = setInterval(function() {

        timeLeft--;

        displayTimer();

        if (timeLeft <= 0) {

            clearInterval(timerInterval);
            timerInterval = null;

            alert(isBreak
                ? "Break finished! Ready to study?"
                : "Study session completed! Take a 5 minute break.");

            isBreak = !isBreak;

            timeLeft = isBreak ? 5 * 60 : 25 * 60;

            if (status) {
                status.innerText = isBreak
                    ? "Great Job! Break Time."
                    : "Ready for the next session?";
            }

            displayTimer();
        }

    }, 1000);
}

function pauseTimer() {

    clearInterval(timerInterval);
    timerInterval = null;

    let status = document.getElementById("timerStatus");

    if (status) {
        status.innerText = "Timer Paused";
    }
}

function resetTimer() {

    clearInterval(timerInterval);
    timerInterval = null;

    isBreak = false;
    timeLeft = 25 * 60;

    displayTimer();

    let status = document.getElementById("timerStatus");

    if (status) {
        status.innerText = "Ready to Focus?";
    }
}

displayTimer();


// =====================================
// 5. EXAM COUNTDOWN
// =====================================

let examInput = document.getElementById("examDate");

let savedDate = localStorage.getItem("examDate");

if (examInput && savedDate) {
    examInput.value = savedDate;
}

function updateCountdown() {

    let countdown = document.getElementById("countdown");

    if (!examInput || !countdown) return;

    let selectedDate = examInput.value;

    if (!selectedDate) {
        countdown.innerText = "Select Your Exam Date";
        return;
    }

    let exam = new Date(selectedDate + "T00:00:00");
    let today = new Date();

    today.setHours(0, 0, 0, 0);

    let difference = exam.getTime() - today.getTime();

    let days = Math.ceil(difference / (1000 * 60 * 60 * 24));

    if (days > 0) {
        countdown.innerText = days + " Days Left!";
    }
    else if (days === 0) {
        countdown.innerText = "Your Exam Is Today!";
    }
    else {
        countdown.innerText = "Your Exam Date Has Passed!";
    }
}

if (examInput) {

    examInput.addEventListener("change", function() {

        localStorage.setItem("examDate", examInput.value);

        updateCountdown();

    });

    updateCountdown();
}


// =====================================
// 6. REVISION CHECKLIST
// =====================================

let revisionTasks =
    document.querySelectorAll(".revisionTask");

let savedRevision = getData("revisionTasks", []);

revisionTasks.forEach(function(task, index) {
    task.checked = savedRevision[index] || false;
});

function updateRevision() {

    let completed = 0;
    let data = [];

    revisionTasks.forEach(function(task) {

        data.push(task.checked);

        if (task.checked) {
            completed++;
        }

    });

    saveData("revisionTasks", data);

    let result = document.getElementById("revisionProgress");

    if (result) {
        result.innerText =
            completed + "/" + revisionTasks.length + " Completed";
    }
}

revisionTasks.forEach(function(task) {
    task.addEventListener("change", updateRevision);
});

updateRevision();


// =====================================
// 7. DAILY ROUTINE PLANNER
// =====================================

let routines = getData("routines", []);

function showRoutines() {

    let list = document.getElementById("routineList");

    if (!list) return;

    list.innerHTML = "";

    routines.forEach(function(item, index) {

        let div = document.createElement("div");
        div.className = "assignment-item";

        let text = document.createElement("span");
        text.textContent = item;

        let button = document.createElement("button");
        button.textContent = "Delete";

        button.addEventListener("click", function() {

            routines.splice(index, 1);

            saveData("routines", routines);

            showRoutines();

        });

        div.appendChild(text);
        div.appendChild(button);

        list.appendChild(div);

    });
}

function addRoutine() {

    let input = document.getElementById("routineInput");

    if (!input || input.value.trim() === "") {
        alert("Please enter your task!");
        return;
    }

    routines.push(input.value.trim());

    saveData("routines", routines);

    input.value = "";

    showRoutines();
}

showRoutines();


// =====================================
// 8. MOTIVATIONAL QUOTE GENERATOR
// =====================================

let quotes = [

    "Believe in yourself. You are stronger than you think.",

    "Success starts with a single step.",

    "Never stop learning because life never stops teaching.",

    "Your future is created by what you do today.",

    "Dream big, work hard and stay humble.",

    "Small progress is still progress.",

    "Don't give up. Great things take time.",

    "Focus on your goals, not your distractions."

];

function newQuote() {

    let quote = document.getElementById("quoteText");

    if (!quote) return;

    let randomNumber = Math.floor(
        Math.random() * quotes.length
    );

    quote.innerText = quotes[randomNumber];
}
