
/* =========================================
   GYMTRACK - MAIN JAVASCRIPT
   Theme: Red & Black
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // 1. STORAGE FUNCTIONS
    // =====================================

    function getData(key, fallback = []) {
        try {
            const data = JSON.parse(localStorage.getItem(key));
            return data ?? fallback;
        } catch {
            return fallback;
        }
    }

    function saveData(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
    }

    function today() {
        return new Date().toLocaleDateString("en-IN");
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

    // =====================================
    // 2. WORKOUT DATABASE
    // =====================================

    const workoutData = {
        chest: [
            { name: "Bench Press", sets: "4 Sets × 10 Reps" },
            { name: "Incline Dumbbell Press", sets: "3 Sets × 10 Reps" },
            { name: "Chest Fly", sets: "3 Sets × 12 Reps" },
            { name: "Push Ups", sets: "3 Sets × 15 Reps" }
        ],

        back: [
            { name: "Lat Pulldown", sets: "4 Sets × 10 Reps" },
            { name: "Cable Row", sets: "3 Sets × 10 Reps" },
            { name: "One Arm Dumbbell Row", sets: "3 Sets × 10 Reps" },
            { name: "Back Extension", sets: "3 Sets × 12 Reps" }
        ],

        shoulders: [
            { name: "Shoulder Press", sets: "4 Sets × 10 Reps" },
            { name: "Lateral Raise", sets: "3 Sets × 12 Reps" },
            { name: "Front Raise", sets: "3 Sets × 12 Reps" },
            { name: "Reverse Fly", sets: "3 Sets × 12 Reps" }
        ],

        biceps: [
            { name: "Barbell Curl", sets: "3 Sets × 12 Reps" },
            { name: "Hammer Curl", sets: "3 Sets × 12 Reps" },
            { name: "Dumbbell Curl", sets: "3 Sets × 10 Reps" }
        ],

        triceps: [
            { name: "Tricep Pushdown", sets: "3 Sets × 12 Reps" },
            { name: "Overhead Extension", sets: "3 Sets × 12 Reps" },
            { name: "Close Grip Press", sets: "3 Sets × 10 Reps" }
        ],

        legs: [
            { name: "Squats", sets: "4 Sets × 10 Reps" },
            { name: "Leg Press", sets: "3 Sets × 12 Reps" },
            { name: "Leg Extension", sets: "3 Sets × 12 Reps" },
            { name: "Leg Curl", sets: "3 Sets × 12 Reps" }
        ],

        abs: [
            { name: "Crunches", sets: "3 Sets × 15 Reps" },
            { name: "Plank", sets: "3 Sets × 30 Seconds" },
            { name: "Leg Raises", sets: "3 Sets × 12 Reps" }
        ]
    };

    // =====================================
    // 3. MOBILE NAVIGATION
    // =====================================

    const menuBtn = document.querySelector(".menu-btn");
    const navLinks = document.querySelector(".nav-links");

    if (menuBtn && navLinks) {
        menuBtn.addEventListener("click", () => {
            navLinks.classList.toggle("show");
        });

        navLinks.querySelectorAll("a").forEach(link => {
            link.addEventListener("click", () => {
                navLinks.classList.remove("show");
            });
        });
    }

    // Highlight current page
    const currentPage = location.pathname.split("/").pop() || "index.html";

    document.querySelectorAll(".nav-links a").forEach(link => {
        const linkPage = link.getAttribute("href")?.split("/").pop();

        if (linkPage === currentPage) {
            link.classList.add("active");
        }
    });

    // =====================================
    // 4. WORKOUT PAGE
    // =====================================

    const muscleButtons = document.querySelectorAll("[data-muscle]");
    const workoutList = document.getElementById("workoutList");
    const completeWorkout = document.getElementById("completeWorkout");

    let selectedMuscle = "chest";

    function renderWorkout(muscle) {
        if (!workoutList || !workoutData[muscle]) return;

        selectedMuscle = muscle;

        muscleButtons.forEach(button => {
            button.classList.toggle(
                "active",
                button.dataset.muscle === muscle
            );
        });

        workoutList.innerHTML = workoutData[muscle].map((exercise, index) => `
            <div class="exercise-card">
                <h3>${index + 1}. ${escapeHTML(exercise.name)}</h3>
                <p class="sets">${escapeHTML(exercise.sets)}</p>
            </div>
        `).join("");

        const exerciseCount = document.getElementById("exerciseCount");

        if (exerciseCount) {
            exerciseCount.textContent = workoutData[muscle].length;
        }
    }

    muscleButtons.forEach(button => {
        button.addEventListener("click", () => {
            renderWorkout(button.dataset.muscle);
        });
    });

    if (workoutList && muscleButtons.length > 0) {
        const firstMuscle = muscleButtons[0].dataset.muscle;

        if (workoutData[firstMuscle]) {
            renderWorkout(firstMuscle);
        } else {
            renderWorkout("chest");
        }
    }

    if (completeWorkout) {
        completeWorkout.addEventListener("click", () => {
            const history = getData("gymtrack_history");

            history.push({
                id: Date.now(),
                muscle: selectedMuscle,
                date: today(),
                completedAt: new Date().toISOString()
            });

            saveData("gymtrack_history", history);

            alert("Workout completed successfully!");

            updateDashboard();
        });
    }

    // =====================================
    // 5. DASHBOARD
    // =====================================

    function updateDashboard() {
        const history = getData("gymtrack_history");
        const profile = getData("gymtrack_profile", {});

        const totalWorkouts = document.getElementById("totalWorkouts");
        const todayWorkouts = document.getElementById("todayWorkouts");
        const exerciseCount = document.getElementById("exerciseCount");
        const userName = document.getElementById("userName");
        const userWeight = document.getElementById("userWeight");
        const userGoal = document.getElementById("userGoal");

        if (totalWorkouts) {
            totalWorkouts.textContent = history.length;
        }

        if (todayWorkouts) {
            todayWorkouts.textContent = history.filter(
                item => item.date === today()
            ).length;
        }

        if (userName) {
            userName.textContent = profile.name || "Athlete";
        }

        if (userWeight) {
            userWeight.textContent = profile.weight
                ? `${profile.weight} kg`
                : "--";
        }

        if (userGoal) {
            userGoal.textContent = profile.goal || "Set your goal";
        }

        if (exerciseCount && !workoutList) {
            exerciseCount.textContent = Object.values(workoutData)
                .reduce((total, exercises) => total + exercises.length, 0);
        }
    }

    updateDashboard();

    // =====================================
    // 6. PROFILE PAGE
    // =====================================

    const profileForm = document.getElementById("profileForm");

    if (profileForm) {
        const profile = getData("gymtrack_profile", {});

        ["name", "age", "weight", "height", "goal"].forEach(field => {
            const input = profileForm.querySelector(`[name="${field}"]`);

            if (input && profile[field] !== undefined) {
                input.value = profile[field];
            }
        });

        profileForm.addEventListener("submit", event => {
            event.preventDefault();

            const formData = new FormData(profileForm);
            const newProfile = {};

            ["name", "age", "weight", "height", "goal"].forEach(field => {
                newProfile[field] = formData.get(field) || "";
            });

            saveData("gymtrack_profile", newProfile);

            alert("Profile saved successfully!");

            updateDashboard();
        });
    }

    // =====================================
    // 7. PLANNER PAGE
    // =====================================

    const plannerForm = document.getElementById("plannerForm");
    const plannerList = document.getElementById("plannerList");

    function renderPlanner() {
        if (!plannerList) return;

        const plans = getData("gymtrack_planner");

        if (plans.length === 0) {
            plannerList.innerHTML = `
                <p class="muted">No activities added yet.</p>
            `;
            return;
        }

        plannerList.innerHTML = plans.map(plan => `
            <div class="planner-item">
                <div>
                    <h3>${escapeHTML(plan.activity)}</h3>
                    <p>${escapeHTML(plan.day)}</p>
                </div>

                <button class="btn btn-danger"
                    data-delete-plan="${plan.id}">
                    Delete
                </button>
            </div>
        `).join("");
    }

    if (plannerForm) {
        plannerForm.addEventListener("submit", event => {
            event.preventDefault();

            const day = document.getElementById("plannerDay");
            const activity = document.getElementById("plannerActivity");

            if (!day || !activity || !day.value || !activity.value.trim()) {
                alert("Please fill in all planner fields.");
                return;
            }

            const plans = getData("gymtrack_planner");

            plans.push({
                id: Date.now(),
                day: day.value,
                activity: activity.value.trim()
            });

            saveData("gymtrack_planner", plans);

            plannerForm.reset();
            renderPlanner();
        });
    }

    if (plannerList) {
        plannerList.addEventListener("click", event => {
            const button = event.target.closest("[data-delete-plan]");

            if (!button) return;

            const id = Number(button.dataset.deletePlan);

            const updatedPlans = getData("gymtrack_planner")
                .filter(plan => plan.id !== id);

            saveData("gymtrack_planner", updatedPlans);
            renderPlanner();
        });

        renderPlanner();
    }

    // =====================================
    // 8. PROGRESS PAGE
    // =====================================

    const progressForm = document.getElementById("progressForm");
    const progressHistory = document.getElementById("progressHistory");

    function renderProgress() {
        if (!progressHistory) return;

        const progress = getData("gymtrack_progress");

        if (progress.length === 0) {
            progressHistory.innerHTML = `
                <p class="muted">No progress entries yet.</p>
            `;
            return;
        }

        progressHistory.innerHTML = progress.slice().reverse().map(item => `
            <div class="progress-card">
                <h3>${escapeHTML(item.weight)} kg</h3>
                <p class="muted">${escapeHTML(item.date)}</p>
            </div>
        `).join("");
    }

    if (progressForm) {
        progressForm.addEventListener("submit", event => {
            event.preventDefault();

            const weightInput = document.getElementById("progressWeight");

            if (!weightInput || !weightInput.value) {
                alert("Please enter a value.");
                return;
            }

            const weight = Number(weightInput.value);

            if (!Number.isFinite(weight) || weight <= 0) {
                alert("Please enter a valid value.");
                return;
            }

            const progress = getData("gymtrack_progress");

            progress.push({
                id: Date.now(),
                weight,
                date: today()
            });

            saveData("gymtrack_progress", progress);

            progressForm.reset();
            renderProgress();
        });
    }

    renderProgress();

    // =====================================
    // 9. WORKOUT HISTORY PAGE
    // =====================================

    const historyList = document.getElementById("historyList");

    function renderHistory() {
        if (!historyList) return;

        const history = getData("gymtrack_history");

        if (history.length === 0) {
            historyList.innerHTML = `
                <p class="muted">No completed workouts yet.</p>
            `;
            return;
        }

        historyList.innerHTML = history.slice().reverse().map(item => `
            <div class="history-item">
                <div>
                    <h3>${escapeHTML(item.muscle || "Completed Workout")}</h3>
                    <small>${escapeHTML(item.date || "")}</small>
                </div>

                <button class="btn btn-danger"
                    data-delete-history="${item.id}">
                    Delete
                </button>
            </div>
        `).join("");
    }

    if (historyList) {
        historyList.addEventListener("click", event => {
            const button = event.target.closest("[data-delete-history]");

            if (!button) return;

            const id = Number(button.dataset.deleteHistory);

            const updatedHistory = getData("gymtrack_history")
                .filter(item => item.id !== id);

            saveData("gymtrack_history", updatedHistory);

            renderHistory();
            updateDashboard();
        });

        renderHistory();
    }

    // =====================================
    // 10. CURRENT DATE
    // =====================================

    const dateElements = document.querySelectorAll(".current-date");

    dateElements.forEach(element => {
        element.textContent = new Date().toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
           let trainerAssignments = JSON.parse(
    localStorage.getItem("gymtrack_trainer_assignments")
) || [];

function saveAssignments() {
    localStorage.setItem(
        "gymtrack_trainer_assignments",
        JSON.stringify(trainerAssignments)
    );
}

function assignTrainer() {
    const trainer = document.getElementById("trainerName")
        .value.trim();

    const client = document.getElementById("clientName")
        .value.trim();

    if (!trainer || !client) {
        alert("Please enter both trainer and client names.");
        return;
    }

    trainerAssignments.push({
        id: Date.now(),
        trainer: trainer,
        client: client
    });

    saveAssignments();
    displayAssignments();

    document.getElementById("trainerName").value = "";
    document.getElementById("clientName").value = "";
}

function displayAssignments() {
    const list = document.getElementById("assignmentList");

    list.innerHTML = "";

    trainerAssignments.forEach(item => {
        const row = document.createElement("tr");

        const trainerCell = document.createElement("td");
        trainerCell.textContent = item.trainer;

        const clientCell = document.createElement("td");
        clientCell.textContent = item.client;

        const actionCell = document.createElement("td");
        const removeButton = document.createElement("button");

        removeButton.textContent = "Remove";
        removeButton.onclick = () => {
            trainerAssignments = trainerAssignments.filter(
                assignment => assignment.id !== item.id
            );

            saveAssignments();
            displayAssignments();
        };

        actionCell.appendChild(removeButton);
        row.append(trainerCell, clientCell, actionCell);
        list.appendChild(row);
    });
}

displayAssignments();
        });
    });

});
