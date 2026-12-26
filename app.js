/* =====================================================
   GYMTRACK - PROFESSIONAL APP.JS
   ===================================================== */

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
        ["One Arm Dumbbell Row", "3", "10"],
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

function getProfile() {
    const profile = getData(STORAGE.profile, {});

    return {
        ...profile,
        name: profile.name || "Gym Member",
        weight:
            Number.isFinite(Number(profile.weight)) &&
            profile.weight !== null &&
            profile.weight !== "" &&
            Number(profile.weight) > 0
                ? Number(profile.weight)
                : null
    };
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}


/* =====================================================
   NOTIFICATIONS
   ===================================================== */

function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("show");
    toast.style.display = "block";

    clearTimeout(showToast.timer);

    showToast.timer = setTimeout(() => {
        toast.classList.remove("show");
        toast.style.display = "";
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
        const open = navLinks.classList.toggle("active");
        navLinks.classList.toggle("open", open);

        menuBtn.setAttribute("aria-expanded", String(open));
        menuBtn.textContent = open ? "✕" : "☰";
    });

    navLinks.addEventListener("click", event => {
        if (event.target.closest("a")) {
            navLinks.classList.remove("active", "open");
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
    selectedWorkout = type;

    const list = document.getElementById("exerciseList");
    if (!list) return;

    const exercises = workoutData[type];
    if (!exercises) return;

    const title = document.getElementById("workoutTitle");

    if (title) {
        title.textContent =
            type.charAt(0).toUpperCase() +
            type.slice(1) + " Workout";
    }

    const info = document.getElementById("workoutInfo");

    if (info) {
        info.textContent =
            `${exercises.length} exercises • Complete your workout and save it to history.`;
    }

    list.innerHTML = "";

    exercises.forEach((exercise, index) => {
        const key = type + "-" + index;
        const isDone = completed.includes(key);

        const card = document.createElement("div");
        card.className = "exercise-card";

        card.innerHTML = `
            <div class="exercise-number">${index + 1}</div>

            <div class="exercise-info">
                <h3>${escapeHTML(exercise[0])}</h3>
                <p>${escapeHTML(type.toUpperCase())}</p>

                <div class="exercise-meta">
                    <span>${escapeHTML(exercise[1])} Sets</span>
                    <span>${escapeHTML(exercise[2])} Reps</span>
                </div>
            </div>

            <button class="check ${isDone ? "done" : ""}"
                data-index="${index}" type="button"
                aria-label="Mark exercise complete">
                ✓
            </button>
        `;

        list.appendChild(card);
    });

    list.querySelectorAll(".check").forEach(button => {
        button.addEventListener("click", () => {
            const key = selectedWorkout + "-" + button.dataset.index;

            if (completed.includes(key)) {
                completed = completed.filter(item => item !== key);
                button.classList.remove("done");
            } else {
                completed.push(key);
                button.classList.add("done");
            }
        });
    });

    document.querySelectorAll("[data-workout]").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.workout === type
        );
    });
}

function setupWorkoutPage() {
    const list = document.getElementById("exerciseList");
    if (!list) return;

    document.querySelectorAll("[data-workout]").forEach(button => {
        button.addEventListener("click", () => {
            showWorkout(button.dataset.workout);
        });
    });

    showWorkout("chest");

    const saveButton = document.getElementById("startWorkout");

    if (saveButton) {
        saveButton.addEventListener("click", saveCurrentWorkout);
    }
}


/* =====================================================
   SAVE WORKOUT
   ===================================================== */

function saveCurrentWorkout() {
    const history = getData(STORAGE.history, []);
    const exercises = workoutData[selectedWorkout];

    if (!exercises) return;

    const completedCount = exercises.filter((_, index) =>
        completed.includes(selectedWorkout + "-" + index)
    ).length;

    if (completedCount === 0) {
        showToast("Complete at least one exercise first.");
        return;
    }

    const now = new Date();

    const workout = {
        id: Date.now(),
        name:
            selectedWorkout.charAt(0).toUpperCase() +
            selectedWorkout.slice(1),
        date: now.toLocaleDateString(),
        dateISO: getLocalDateKey(now),
        time: now.toLocaleTimeString(),
        exercises: exercises.length,
        completed: completedCount
    };

    history.unshift(workout);

    if (!saveData(STORAGE.history, history)) return;

    completed = [];
    showWorkout(selectedWorkout);

    showToast("Workout saved successfully!");
}


/* =====================================================
   DATE HELPERS AND WORKOUT STREAK
   ===================================================== */

function getLocalDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function getWorkoutDate(workout) {
    if (workout.dateISO &&
        /^\d{4}-\d{2}-\d{2}$/.test(workout.dateISO)) {
        return workout.dateISO;
    }

    const parsed = new Date(workout.date);

    if (Number.isNaN(parsed.getTime())) return null;

    return getLocalDateKey(parsed);
}

function calculateStreak(history) {
    const dates = [...new Set(
        history.map(getWorkoutDate).filter(Boolean)
    )].sort().reverse();

    if (!dates.length) return 0;

    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);

    let cursor = getLocalDateKey(today);

    if (!dates.includes(cursor)) {
        cursor = getLocalDateKey(yesterday);

        if (!dates.includes(cursor)) return 0;
    }

    let streak = 0;

    for (const date of dates) {
        if (date !== cursor) break;

        streak++;

        const previous = new Date(cursor + "T12:00:00");
        previous.setDate(previous.getDate() - 1);
        cursor = getLocalDateKey(previous);
    }

    return streak;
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

        let allExercises = [];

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

        if (!filtered.length) {
            list.innerHTML = '<div class="empty">No exercises found.</div>';
            return;
        }

        filtered.forEach((exercise, index) => {
            const card = document.createElement("div");
            card.className = "exercise-card";

            card.innerHTML = `
                <div class="exercise-number">${index + 1}</div>

                <div class="exercise-info">
                    <h3>${escapeHTML(exercise.name)}</h3>
                    <p>${escapeHTML(exercise.muscle)}</p>

                    <div class="exercise-meta">
                        <span>${escapeHTML(exercise.sets)} Sets</span>
                        <span>${escapeHTML(exercise.reps)} Reps</span>
                    </div>
                </div>
            `;

            list.appendChild(card);
        });
    }

    const search = document.getElementById("exerciseSearch");

    if (search) {
        search.addEventListener("input", render);
    }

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

        if (!history.length) {
            list.innerHTML = '<div class="empty">No workouts completed yet.</div>';
            return;
        }

        list.innerHTML = "";

        history.forEach(workout => {
            const item = document.createElement("div");
            item.className = "list-item";

            item.innerHTML = `
                <div>
                    <h3>${escapeHTML(workout.name)} Workout</h3>
                    <p class="muted">${escapeHTML(workout.date)}</p>
                </div>

                <span class="pill accent">
                    ${Number(workout.completed) || 0}/${Number(workout.exercises) || 0} Done
                </span>
            `;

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

        if (!planner.length) {
            list.innerHTML = '<div class="empty">No workouts planned yet.</div>';
            return;
        }

        list.innerHTML = "";

        planner.forEach((plan, index) => {
            const item = document.createElement("div");
            item.className = "list-item";

            item.innerHTML = `
                <div>
                    <h3>${escapeHTML(plan.day)}</h3>
                    <p class="muted">${escapeHTML(plan.workout)}</p>
                </div>

                <button class="btn btn-danger"
                    data-delete="${index}" type="button">
                    Delete
                </button>
            `;

            list.appendChild(item);
        });

        list.querySelectorAll("[data-delete]").forEach(button => {
            button.addEventListener("click", () => {
                const planner = getData(STORAGE.planner, []);

                planner.splice(Number(button.dataset.delete), 1);

                if (!saveData(STORAGE.planner, planner)) return;

                render();
                showToast("Workout removed!");
            });
        });
    }

    form.addEventListener("submit", event => {
        event.preventDefault();

        const day = document.getElementById("plannerDay")?.value;
        const workout = document.getElementById("plannerWorkout")?.value;

        if (!day || !workout) {
            showToast("Please complete all fields.");
            return;
        }

        const planner = getData(STORAGE.planner, []);

        planner.push({ day, workout });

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

        if (!progress.length) {
            list.innerHTML = '<div class="empty">No progress entries yet.</div>';
            return;
        }

        list.innerHTML = "";

        progress.forEach(entry => {
            const item = document.createElement("div");
            item.className = "list-item";

            item.innerHTML = `
                <div>
                    <h3>${Number(entry.weight)} kg</h3>
                    <p class="muted">${escapeHTML(entry.date)}</p>
                </div>

                <span class="pill accent">Weight</span>
            `;

            list.appendChild(item);
        });
    }

    form.addEventListener("submit", event => {
        event.preventDefault();

        const input = document.getElementById("progressWeight");
        const weight = Number(input?.value);

        if (!Number.isFinite(weight) || weight <= 0 || weight > 500) {
            showToast("Enter a valid weight.");
            return;
        }

        const progress = getData(STORAGE.progress, []);

        progress.unshift({
            weight,
            date: new Date().toLocaleDateString(),
            dateISO: getLocalDateKey(new Date())
        });

        const profile = getProfile();
        profile.weight = weight;

        if (!saveData(STORAGE.progress, progress)) return;
        if (!saveData(STORAGE.profile, profile)) return;

        input.value = "";

        render();

        showToast("Progress and current weight updated!");

        if (document.getElementById("statWeight")) {
            setupDashboard();
        }
    });

    render();
}


/* =====================================================
   DASHBOARD WEIGHT SETUP
   ===================================================== */

function setupWeightEditor() {
    const weightDisplay = document.getElementById("statWeight");
    if (!weightDisplay) return;

    const card = weightDisplay.closest(".card");
    if (!card || card.querySelector("#editWeightBtn")) return;

    const button = document.createElement("button");

    button.id = "editWeightBtn";
    button.type = "button";
    button.className = "btn btn-secondary";
    button.textContent = "Set Weight";
    button.style.marginTop = "15px";
    button.style.padding = "9px 13px";
    button.style.fontSize = "12px";

    const form = document.createElement("form");
    form.id = "weightEditor";
    form.hidden = true;
    form.style.marginTop = "12px";

    form.innerHTML = `
        <label for="dashboardWeight"
            style="display:block;font-size:12px;margin-bottom:7px;color:#aaa">
            Your weight (kg)
        </label>

        <input id="dashboardWeight"
            type="number"
            min="1"
            max="500"
            step="0.1"
            placeholder="Enter weight"
            required
            style="width:100%;padding:10px;background:#222;color:white;border:1px solid #444;border-radius:6px">

        <div style="display:flex;gap:8px;margin-top:9px">
            <button type="submit" class="btn btn-primary"
                style="padding:9px 12px;font-size:12px">
                Save
            </button>

            <button type="button" id="cancelWeight"
                class="btn btn-secondary"
                style="padding:9px 12px;font-size:12px">
                Cancel
            </button>
        </div>
    `;

    card.append(button, form);

    button.addEventListener("click", () => {
        form.hidden = false;
        button.hidden = true;

        form.querySelector("input").value =
            getProfile().weight ?? "";

        form.querySelector("input").focus();
    });

    document.getElementById("cancelWeight").addEventListener("click", () => {
        form.hidden = true;
        button.hidden = false;
    });

    form.addEventListener("submit", event => {
        event.preventDefault();

        const input = document.getElementById("dashboardWeight");
        const value = Number(input.value);

        if (!Number.isFinite(value) || value <= 0 || value > 500) {
            showToast("Please enter a valid weight.");
            return;
        }

        const profile = getProfile();
        profile.weight = value;

        if (!saveData(STORAGE.profile, profile)) return;

        weightDisplay.textContent = value + " kg";

        form.hidden = true;
        button.hidden = false;
        button.textContent = "Edit Weight";

        showToast("Your weight has been saved!");
    });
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
    const profile = getProfile();

    if (workouts) {
        workouts.textContent = history.length;
    }

    if (progress) {
        progress.textContent = progressData.length;
    }

    if (weight) {
        weight.textContent = profile.weight !== null
            ? profile.weight + " kg"
            : "-- kg";
    }

    const name = document.getElementById("dashboardName");

    if (name) {
        name.textContent = profile.name;
    }

    const streak = document.getElementById("statStreak");

    if (streak) {
        streak.textContent = calculateStreak(history);
    }

    if (recent) {
        if (!history.length) {
            recent.innerHTML = `
                <div class="empty">
                    No workouts completed yet.
                    <br><br>
                    Start your first workout today!
                </div>
            `;
        } else {
            recent.innerHTML = "";

            history.slice(0, 5).forEach(workout => {
                const item = document.createElement("div");
                item.className = "list-item";

                item.innerHTML = `
                    <div>
                        <h3>${escapeHTML(workout.name)} Workout</h3>
                        <p class="muted">
                            ${escapeHTML(workout.date)}
                        </p>
                    </div>

                    <span class="pill accent">
                        ${Number(workout.completed) || 0}/${Number(workout.exercises) || 0}
                    </span>
                `;

                recent.appendChild(item);
            });
        }
    }

    setupWeightEditor();
}


/* =====================================================
   APPLICATION START
   ===================================================== */

document.addEventListener("DOMContentLoaded", () => {
    setupNavigation();
    setupWorkoutsPage();
    setupExerciseLibrary();
    setupHistory();
    setupPlanner();
    setupProgress();
    setupDashboard();

    console.log("GYMTRACK initialized successfully.");
});
