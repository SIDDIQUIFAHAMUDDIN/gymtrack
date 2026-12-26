/* =====================================================
   GYMTRACK - COMPLETE APP.JS
   ===================================================== */

"use strict";

const STORAGE = {
    history: "gymtrack_history",
    progress: "gymtrack_progress",
    planner: "gymtrack_planner",
    profile: "gymtrack_profile"
};


/* =====================================================
   EXERCISE DATA
   ===================================================== */

const workoutData = {

    chest: [
        ["Bench Press", "4", "10"],
        ["Incline Dumbbell Press", "3", "10"],
        ["Chest Fly", "3", "12"],
        ["Push Ups", "3", "15"]
    ],

    back: [
        ["Lat Pulldown", "4", "10"],
        ["Seated Cable Row", "3", "10"],
        ["One Arm Dumbbell Row", "3", "12"],
        ["Back Extension", "3", "12"]
    ],

    shoulders: [
        ["Shoulder Press", "4", "10"],
        ["Lateral Raise", "3", "12"],
        ["Front Raise", "3", "12"],
        ["Reverse Fly", "3", "12"]
    ],

    biceps: [
        ["Barbell Curl", "4", "10"],
        ["Dumbbell Curl", "3", "12"],
        ["Hammer Curl", "3", "12"]
    ],

    triceps: [
        ["Skull Crushers", "3", "10"],
        ["Triceps Pushdown", "3", "12"],
        ["Close Grip Bench Press", "3", "10"]
    ],

    legs: [
        ["Squats", "4", "10"],
        ["Leg Press", "3", "12"],
        ["Leg Curl", "3", "12"],
        ["Calf Raises", "4", "15"]
    ],

    abs: [
        ["Crunches", "3", "15"],
        ["Plank", "3", "30 sec"],
        ["Bicycle Crunch", "3", "15"]
    ]

};

const workoutTips = {
    chest: "Use controlled pressing movements and maintain proper form.",
    back: "Focus on controlled pulling and avoid using momentum.",
    shoulders: "Use comfortable ranges of motion and controlled movements.",
    biceps: "Keep your movements controlled and avoid swinging.",
    triceps: "Maintain stable elbows and use controlled repetitions.",
    legs: "Prioritize technique, balance and appropriate recovery.",
    abs: "Focus on controlled movements and steady breathing."
};


/* =====================================================
   STORAGE HELPERS
   ===================================================== */

function getData(key, defaultValue) {

    try {
        const saved = localStorage.getItem(key);

        return saved ? JSON.parse(saved) : defaultValue;

    } catch (error) {
        console.error("Storage read error:", error);
        return defaultValue;
    }

}

function saveData(key, value) {

    try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;

    } catch (error) {
        console.error("Storage save error:", error);
        showToast("Unable to save data. Check browser storage.");
        return false;
    }

}

function showToast(message) {

    const toast = document.getElementById("toast");

    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(showToast.timeout);

    showToast.timeout = setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);

}


/* =====================================================
   NAVIGATION
   ===================================================== */

function setupNavigation() {

    const menuBtn = document.getElementById("menuBtn");
    const navLinks = document.getElementById("navLinks");

    if (!menuBtn || !navLinks) return;

    menuBtn.addEventListener("click", () => {

        const open = navLinks.classList.toggle("open");

        menuBtn.setAttribute("aria-expanded", String(open));
        menuBtn.textContent = open ? "✕" : "☰";

    });

    navLinks.addEventListener("click", event => {

        if (event.target.closest("a")) {

            navLinks.classList.remove("open");

            menuBtn.setAttribute("aria-expanded", "false");
            menuBtn.textContent = "☰";

        }

    });

}


/* =====================================================
   WORKOUT PAGE
   ===================================================== */

let selectedWorkout = "chest";
let completed = [];

function showWorkout(type) {

    if (!Object.prototype.hasOwnProperty.call(workoutData, type)) {
        console.error("Invalid workout:", type);
        return;
    }

    selectedWorkout = type;

    const list = document.getElementById("exerciseList");

    if (!list) return;

    const exercises = workoutData[type];

    const title = document.getElementById("workoutTitle");

    const info = document.getElementById("workoutInfo");

    if (title) {
        title.textContent =
            type.charAt(0).toUpperCase() +
            type.slice(1) + " Workout";
    }

    if (info) {
        info.textContent =
            exercises.length +
            " exercises • Complete your session and save it.";
    }

    const tip = document.getElementById("workoutTip");

    if (tip) {
        tip.textContent = workoutTips[type];
    }

    list.innerHTML = "";

    exercises.forEach((exercise, index) => {

        const card = document.createElement("div");

        card.className = "exercise-card";

        const key = type + "-" + index;

        const isDone = completed.includes(key);

        card.innerHTML = `
            <div class="exercise-number">${index + 1}</div>

            <div class="exercise-info">
                <h3>${exercise[0]}</h3>
                <p>${type.toUpperCase()}</p>

                <div class="exercise-meta">
                    <span>${exercise[1]} Sets</span>
                    <span>${exercise[2]} Reps</span>
                </div>
            </div>

            <button
                class="check ${isDone ? "done" : ""}"
                type="button"
                data-index="${index}"
                aria-label="Toggle exercise completion"
                aria-pressed="${isDone}">
                ✓
            </button>
        `;

        list.appendChild(card);

    });

    document.querySelectorAll("[data-workout]").forEach(button => {

        const active = button.dataset.workout === type;

        button.classList.toggle("active", active);

        button.setAttribute("aria-pressed", String(active));

    });

    updateWorkoutProgress();

}


function setupWorkoutPage() {

    const list = document.getElementById("exerciseList");

    if (!list) return;

    const muscleContainer = document.querySelector(".muscle-buttons");

    if (muscleContainer) {

        muscleContainer.addEventListener("click", event => {

            const button = event.target.closest("[data-workout]");

            if (!button || !muscleContainer.contains(button)) return;

            showWorkout(button.dataset.workout);

        });

    }

    // Exercise completion - delegated event
    list.addEventListener("click", event => {

        const button = event.target.closest(".check");

        if (!button || !list.contains(button)) return;

        const key = selectedWorkout + "-" + button.dataset.index;

        if (completed.includes(key)) {

            completed = completed.filter(item => item !== key);

        } else {

            completed.push(key);

        }

        button.classList.toggle("done", completed.includes(key));

        button.setAttribute(
            "aria-pressed",
            String(completed.includes(key))
        );

        updateWorkoutProgress();

    });

    // Save button
    const saveButton = document.getElementById("startWorkout");

    if (saveButton) {
        saveButton.addEventListener("click", saveCurrentWorkout);
    }

    // Finish button
    const finishButton = document.getElementById("finishWorkout");

    if (finishButton) {
        finishButton.addEventListener("click", saveCurrentWorkout);
    }

    showWorkout("chest");

}


/* =====================================================
   WORKOUT PROGRESS
   ===================================================== */

function updateWorkoutProgress() {

    const exercises = workoutData[selectedWorkout];

    const total = exercises.length;

    const done = exercises.filter((_, index) =>
        completed.includes(selectedWorkout + "-" + index)
    ).length;

    const percent = total
        ? Math.round((done / total) * 100)
        : 0;

    const count = document.getElementById("completedCount");
    const percentage = document.getElementById("progressPercent");
    const bar = document.getElementById("workoutProgress");

    if (count) count.textContent = done + " / " + total;

    if (percentage) percentage.textContent = percent + "%";

    if (bar) bar.style.width = percent + "%";

    const status = document.getElementById("sessionStatus");
    const message = document.getElementById("sessionMessage");

    if (status && message) {

        if (done === total && total > 0) {
            status.textContent = "Completed";
            message.textContent = "All exercises completed!";
        } else if (done > 0) {
            status.textContent = "Active";
            message.textContent = "Keep going!";
        } else {
            status.textContent = "Ready";
            message.textContent = "Start your training.";
        }

    }

}


/* =====================================================
   SAVE WORKOUT
   ===================================================== */

function saveCurrentWorkout() {

    const exercises = workoutData[selectedWorkout];

    const done = exercises.filter((_, index) =>
        completed.includes(selectedWorkout + "-" + index)
    ).length;

    if (done === 0) {
        showToast("Complete at least one exercise before saving.");
        return;
    }

    const history = getData(STORAGE.history, []);

    const workout = {

        id: Date.now(),

        name:
            selectedWorkout.charAt(0).toUpperCase() +
            selectedWorkout.slice(1),

        date: new Date().toLocaleDateString(),

        time: new Date().toLocaleTimeString(),

        exercises: exercises.length,

        completed: done

    };

    history.unshift(workout);

    if (!saveData(STORAGE.history, history)) return;

    completed = [];

    showWorkout(selectedWorkout);

    showToast("Workout saved successfully!");

}


/* =====================================================
   TIMER
   ===================================================== */

function setupWorkoutTimer() {

    const timer = document.getElementById("workoutTimer");

    if (!timer) return;

    let seconds = 0;
    let interval = null;

    function render() {

        const minutes = Math.floor(seconds / 60);
        const remaining = seconds % 60;

        timer.textContent =
            String(minutes).padStart(2, "0") +
            ":" +
            String(remaining).padStart(2, "0");

    }

    document.getElementById("timerStart").addEventListener("click", () => {

        if (interval !== null) return;

        interval = setInterval(() => {
            seconds++;
            render();
        }, 1000);

    });

    document.getElementById("timerPause").addEventListener("click", () => {

        clearInterval(interval);
        interval = null;

    });

    document.getElementById("timerReset").addEventListener("click", () => {

        clearInterval(interval);
        interval = null;

        seconds = 0;

        render();

    });

    render();

}


/* =====================================================
   EXERCISE LIBRARY
   ===================================================== */

function setupExerciseLibrary() {

    const list = document.getElementById("libraryList");

    if (!list) return;

    let currentFilter = "all";

    function render() {

        const searchInput = document.getElementById("exerciseSearch");

        const search = searchInput
            ? searchInput.value.toLowerCase().trim()
            : "";

        const allExercises = [];

        Object.keys(workoutData).forEach(muscle => {

            workoutData[muscle].forEach(exercise => {

                allExercises.push({
                    name: exercise[0],
                    sets: exercise[1],
                    reps: exercise[2],
                    muscle
                });

            });

        });

        const filtered = allExercises.filter(exercise => {

            const matchesFilter =
                currentFilter === "all" ||
                exercise.muscle === currentFilter;

            const matchesSearch =
                exercise.name.toLowerCase().includes(search) ||
                exercise.muscle.toLowerCase().includes(search);

            return matchesFilter && matchesSearch;

        });

        list.innerHTML = "";

        if (filtered.length === 0) {

            list.innerHTML = `<div class="empty">No exercises found.</div>`;
            return;

        }

        filtered.forEach((exercise, index) => {

            const card = document.createElement("div");

            card.className = "exercise-card";

            const number = document.createElement("div");
            number.className = "exercise-number";
            number.textContent = index + 1;

            const info = document.createElement("div");
            info.className = "exercise-info";

            const heading = document.createElement("h3");
            heading.textContent = exercise.name;

            const muscle = document.createElement("p");
            muscle.textContent = exercise.muscle.toUpperCase();

            const meta = document.createElement("div");
            meta.className = "exercise-meta";

            const sets = document.createElement("span");
            sets.textContent = exercise.sets + " Sets";

            const reps = document.createElement("span");
            reps.textContent = exercise.reps + " Reps";

            meta.append(sets, reps);
            info.append(heading, muscle, meta);
            card.append(number, info);

            list.appendChild(card);

        });

    }

    const search = document.getElementById("exerciseSearch");

    if (search) search.addEventListener("input", render);

    document.querySelectorAll("[data-filter]").forEach(button => {

        button.addEventListener("click", () => {

            currentFilter = button.dataset.filter;

            document.querySelectorAll("[data-filter]").forEach(btn => {
                btn.classList.toggle("active", btn === button);
            });

            render();

        });

    });

    render();

}


/* =====================================================
   HISTORY
   ===================================================== */

function setupHistory() {

    const list = document.getElementById("historyList");

    if (!list) return;

    function render() {

        const history = getData(STORAGE.history, []);

        list.innerHTML = "";

        if (!history.length) {
            list.innerHTML = `<div class="empty">No workouts completed yet.</div>`;
            return;
        }

        history.forEach(workout => {

            const item = document.createElement("div");

            item.className = "list-item";

            const details = document.createElement("div");

            const heading = document.createElement("h3");
            heading.textContent = workout.name + " Workout";

            const date = document.createElement("p");
            date.className = "muted";
            date.textContent = workout.date;

            const result = document.createElement("span");
            result.className = "pill accent";
            result.textContent =
                workout.completed + "/" + workout.exercises + " Done";

            details.append(heading, date);
            item.append(details, result);
            list.appendChild(item);

        });

    }

    render();

    const clearButton = document.getElementById("clearHistory");

    if (clearButton) {

        clearButton.addEventListener("click", () => {

            if (!confirm("Clear all workout history?")) return;

            if (!saveData(STORAGE.history, [])) return;

            render();
            showToast("History cleared!");

        });

    }

}


/* =====================================================
   PLANNER
   ===================================================== */

function setupPlanner() {

    const form = document.getElementById("plannerForm");
    const list = document.getElementById("plannerList");

    if (!form || !list) return;

    function render() {

        const planner = getData(STORAGE.planner, []);

        list.innerHTML = "";

        if (!planner.length) {
            list.innerHTML = `<div class="empty">No workouts planned yet.</div>`;
            return;
        }

        planner.forEach((plan, index) => {

            const item = document.createElement("div");
            item.className = "list-item";

            const details = document.createElement("div");

            const heading = document.createElement("h3");
            heading.textContent = plan.day;

            const description = document.createElement("p");
            description.className = "muted";
            description.textContent = plan.workout;

            const button = document.createElement("button");
            button.className = "btn btn-danger";
            button.textContent = "Delete";
            button.type = "button";

            button.addEventListener("click", () => {

                const current = getData(STORAGE.planner, []);

                current.splice(index, 1);

                if (!saveData(STORAGE.planner, current)) return;

                render();
                showToast("Workout removed!");

            });

            details.append(heading, description);
            item.append(details, button);
            list.appendChild(item);

        });

    }

    form.addEventListener("submit", event => {

        event.preventDefault();

        const day = document.getElementById("plannerDay");
        const workout = document.getElementById("plannerWorkout");

        if (!day || !workout || !day.value || !workout.value) {
            showToast("Complete the planner fields.");
            return;
        }

        const planner = getData(STORAGE.planner, []);

        planner.push({
            day: day.value,
            workout: workout.value
        });

        if (!saveData(STORAGE.planner, planner)) return;

        form.reset();
        render();
        showToast("Workout added!");

    });

    render();

}


/* =====================================================
   PROGRESS
   ===================================================== */

function setupProgress() {

    const form = document.getElementById("progressForm");
    const list = document.getElementById("progressList");

    if (!form || !list) return;

    function render() {

        const progress = getData(STORAGE.progress, []);

        list.innerHTML = "";

        if (!progress.length) {
            list.innerHTML = `<div class="empty">No progress entries yet.</div>`;
            return;
        }

        progress.forEach(entry => {

            const item = document.createElement("div");
            item.className = "list-item";

            const details = document.createElement("div");

            const heading = document.createElement("h3");
            heading.textContent = entry.weight + " kg";

            const date = document.createElement("p");
            date.className = "muted";
            date.textContent = entry.date;

            details.append(heading, date);
            item.appendChild(details);
            list.appendChild(item);

        });

    }

    form.addEventListener("submit", event => {

        event.preventDefault();

        const input = document.getElementById("progressWeight");

        const weight = Number(input.value);

        if (!Number.isFinite(weight) || weight <= 0) {
            showToast("Enter a valid weight.");
            return;
        }

        const progress = getData(STORAGE.progress, []);

        progress.unshift({
            weight,
            date: new Date().toLocaleDateString()
        });

        if (!saveData(STORAGE.progress, progress)) return;

        input.value = "";

        render();

        showToast("Progress saved!");

    });

    render();

}


/* =====================================================
   DASHBOARD
   ===================================================== */

function setupDashboard() {

    const workouts = document.getElementById("statWorkouts");
    const progress = document.getElementById("statProgress");
    const weight = document.getElementById("statWeight");
    const recent = document.getElementById("recentWorkouts");

    if (!workouts && !progress && !weight && !recent) return;

    const history = getData(STORAGE.history, []);
    const progressData = getData(STORAGE.progress, []);

    const profile = getData(STORAGE.profile, {
        name: "Gym Member"
    });

    if (workouts) workouts.textContent = history.length;

    if (progress) progress.textContent = progressData.length;

    if (weight) {

        const latest = progressData[0];

        weight.textContent = latest && latest.weight
            ? latest.weight + " kg"
            : "--";

    }

    const name = document.getElementById("dashboardName");

    if (name) name.textContent = profile.name || "Gym Member";

    const streak = document.getElementById("statStreak");

    if (streak) streak.textContent = history.length > 0 ? "1" : "0";

    if (recent) {

        recent.innerHTML = "";

        if (!history.length) {
            recent.innerHTML = `<div class="empty">No workouts completed yet.</div>`;
            return;
        }

        history.slice(0, 5).forEach(workout => {

            const item = document.createElement("div");
            item.className = "list-item";

            const details = document.createElement("div");

            const heading = document.createElement("h3");
            heading.textContent = workout.name + " Workout";

            const date = document.createElement("p");
            date.className = "muted";
            date.textContent = workout.date;

            const result = document.createElement("span");
            result.className = "pill accent";
            result.textContent = workout.completed + "/" + workout.exercises;

            details.append(heading, date);
            item.append(details, result);

            recent.appendChild(item);

        });

    }

}


/* =====================================================
   INITIALIZE
   ===================================================== */

document.addEventListener("DOMContentLoaded", function() {

    setupNavigation();

    setupWorkoutPage();

    setupWorkoutTimer();

    setupExerciseLibrary();

    setupHistory();

    setupPlanner();

    setupProgress();

    setupDashboard();

});
