
document.addEventListener("DOMContentLoaded", () => {

    // GymTrack Diet System
    const mealForm = document.getElementById("mealForm");
    const mealName = document.getElementById("mealName");
    const mealType = document.getElementById("mealType");
    const mealCalories = document.getElementById("mealCalories");
    const mealProtein = document.getElementById("mealProtein");
    const mealList = document.getElementById("mealList");

    const today = new Date().toISOString().split("T")[0];

    let meals = JSON.parse(localStorage.getItem("gymtrack_diet")) || [];

    // Save meals
    function saveMeals() {
        localStorage.setItem("gymtrack_diet", JSON.stringify(meals));
    }

    // Render meals
    function renderMeals() {
        if (!mealList) return;

        mealList.innerHTML = "";

        const todaysMeals = meals.filter(meal => meal.date === today);

        todaysMeals.forEach(meal => {
            const item = document.createElement("div");
            item.className = "meal-item";

            const info = document.createElement("div");

            const heading = document.createElement("h3");
            heading.textContent = meal.name;

            const details = document.createElement("p");
            details.textContent =
                `${meal.type} | ${meal.calories} kcal | ${meal.protein}g Protein`;

            info.append(heading, details);

            const deleteBtn = document.createElement("button");
            deleteBtn.textContent = "Delete";
            deleteBtn.className = "delete-meal";

            deleteBtn.addEventListener("click", () => {
                meals = meals.filter(m => m.id !== meal.id);
                saveMeals();
                renderMeals();
            });

            item.append(info, deleteBtn);
            mealList.appendChild(item);
        });

        updateNutrition();
    }

    // Update nutrition totals
    function updateNutrition() {
        const todaysMeals = meals.filter(meal => meal.date === today);

        const totalCalories = todaysMeals.reduce(
            (sum, meal) => sum + meal.calories, 0
        );

        const totalProtein = todaysMeals.reduce(
            (sum, meal) => sum + meal.protein, 0
        );

        const calorieElement = document.getElementById("totalCalories");
        const proteinElement = document.getElementById("totalProtein");

        if (calorieElement) {
            calorieElement.textContent = totalCalories;
        }

        if (proteinElement) {
            proteinElement.textContent = proteinElement.textContent =
                totalProtein + "g";
        }
    }

    // Add meal
    if (mealForm) {
        mealForm.addEventListener("submit", event => {
            event.preventDefault();

            const name = mealName.value.trim();
            const calories = Number(mealCalories.value);
            const protein = Number(mealProtein.value);

            if (!name || !mealType.value ||
                calories < 0 || protein < 0 ||
                !Number.isFinite(calories) ||
                !Number.isFinite(protein)) {
                alert("Please enter valid meal details.");
                return;
            }

            meals.push({
                id: Date.now(),
                name,
                type: mealType.value,
                calories,
                protein,
                date: today
            });

            saveMeals();
            mealForm.reset();
            renderMeals();
        });
    }

    // Initial load
    renderMeals();

});
