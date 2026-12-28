
/* =========================================
   GYMTRACK - DIET JAVASCRIPT
   Image-Based Meal Tracker
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    const mealForm = document.getElementById("mealForm");
    const mealList = document.getElementById("mealList");
    const mealName = document.getElementById("mealName");
    const mealType = document.getElementById("mealType");

    const STORAGE_KEY = "gymtrack_diet";

    // =====================================
    // MEAL IMAGE DATABASE
    // =====================================

    const mealImages = {
        breakfast:
        "https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?w=800",

        lunch:
        "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800",

        dinner:
        "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800",

        snack:
        "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=800",

        other:
        "https://images.unsplash.com/photo-1547592180-85f173990554?w=800"
    };

    // =====================================
    // SAMPLE MEAL IDEAS
    // =====================================

    const mealIdeas = [
        {
            name: "Oats & Fresh Fruits",
            type: "breakfast",
            description: "A breakfast idea with oats and fruit."
        },
        {
            name: "Vegetable Rice Bowl",
            type: "lunch",
            description: "Rice served with colourful vegetables."
        },
        {
            name: "Healthy Salad Bowl",
            type: "dinner",
            description: "A colourful combination of vegetables."
        },
        {
            name: "Fruit & Nuts",
            type: "snack",
            description: "A simple snack idea."
        },
        {
            name: "Dal & Roti",
            type: "other",
            description: "A familiar, balanced meal idea."
        }
    ];

    // =====================================
    // STORAGE
    // =====================================

    function getMeals() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
        } catch {
            return [];
        }
    }

    function saveMeals(meals) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(meals));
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

    function getImage(type) {
        return mealImages[type] || mealImages.other;
    }

    // =====================================
    // DISPLAY MEAL IDEAS
    // =====================================

    const mealIdeasContainer =
        document.getElementById("mealIdeas");

    if (mealIdeasContainer) {
        mealIdeasContainer.innerHTML = mealIdeas.map(meal => `
            <article class="meal-card">
                <img
                    src="${getImage(meal.type)}"
                    alt="${escapeHTML(meal.name)}"
                    loading="lazy"
                >

                <div class="meal-card-content">
                    <span class="badge">
                        ${escapeHTML(meal.type)}
                    </span>

                    <h3>${escapeHTML(meal.name)}</h3>

                    <p>${escapeHTML(meal.description)}</p>
                </div>
            </article>
        `).join("");
    }

    // =====================================
    // DISPLAY SAVED MEALS
    // =====================================

    function renderMeals() {
        if (!mealList) return;

        const meals = getMeals();

        if (meals.length === 0) {
            mealList.innerHTML = `
                <div class="empty-meals">
                    <h3>No meals added yet</h3>
                    <p>Start building your meal journal.</p>
                </div>
            `;
            return;
        }

        mealList.innerHTML = meals.slice().reverse().map(meal => `
            <article class="meal-card saved-meal">

                <img
                    src="${getImage(meal.type)}"
                    alt="${escapeHTML(meal.name)}"
                    loading="lazy"
                >

                <div class="meal-card-content">

                    <span class="badge">
                        ${escapeHTML(meal.type)}
                    </span>

                    <h3>${escapeHTML(meal.name)}</h3>

                    <p>${escapeHTML(meal.date)}</p>

                    <button
                        class="btn btn-danger"
                        data-delete-meal="${meal.id}"
                        type="button"
                    >
                        Delete Meal
                    </button>

                </div>
            </article>
        `).join("");
    }

    // =====================================
    // ADD MEAL
    // =====================================

    if (mealForm) {
        mealForm.addEventListener("submit", event => {
            event.preventDefault();

            const name = mealName?.value.trim();
            const type = mealType?.value;

            if (!name || !type) {
                alert("Please enter your meal name and category.");
                return;
            }

            const meals = getMeals();

            meals.push({
                id: Date.now(),
                name,
                type,
                date: new Date().toLocaleDateString("en-IN")
            });

            saveMeals(meals);

            mealForm.reset();
            renderMeals();

            alert("Meal added successfully!");
        });
    }

    // =====================================
    // DELETE MEAL
    // =====================================

    if (mealList) {
        mealList.addEventListener("click", event => {

            const button = event.target.closest("[data-delete-meal]");

            if (!button) return;

            const id = Number(button.dataset.deleteMeal);

            const updatedMeals = getMeals().filter(
                meal => meal.id !== id
            );

            saveMeals(updatedMeals);
            renderMeals();
        });
    }

    // =====================================
    // INITIALIZE
    // =====================================

    renderMeals();

});
