"use strict";

/* =====================================
   GYMTRACK - APP.JS
   Homepage JavaScript
===================================== */


/* 1. MOBILE NAVIGATION */

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

if (menuToggle && navLinks) {

    menuToggle.addEventListener("click", () => {

        const isOpen = navLinks.classList.toggle("show");

        menuToggle.setAttribute("aria-expanded", isOpen);

        menuToggle.textContent = isOpen ? "✕" : "☰";

    });

    // Close menu after clicking a navigation link

    document.querySelectorAll(".nav-links a").forEach(link => {

        link.addEventListener("click", () => {

            navLinks.classList.remove("show");

            menuToggle.setAttribute("aria-expanded", "false");

            menuToggle.textContent = "☰";

        });

    });

}


/* 2. ACTIVE NAVIGATION */

const sections = document.querySelectorAll("main section[id]");
const navigationItems = document.querySelectorAll(".nav-links a");

if ("IntersectionObserver" in window) {

    const sectionObserver = new IntersectionObserver(entries => {

        entries.forEach(entry => {

            if (entry.isIntersecting) {

                navigationItems.forEach(link => {

                    link.classList.toggle(
                        "active",
                        link.getAttribute("href") === "#" + entry.target.id
                    );

                });

            }

        });

    }, {
        threshold: 0.3
    });

    sections.forEach(section => sectionObserver.observe(section));

}


/* 3. ANIMATED STATISTICS COUNTERS */

const counters = document.querySelectorAll(".counter");

if ("IntersectionObserver" in window) {

    const counterObserver = new IntersectionObserver(entries => {

        entries.forEach(entry => {

            if (!entry.isIntersecting) return;

            const counter = entry.target;

            const target = Number(counter.dataset.target);

            if (!Number.isFinite(target)) return;

            let current = 0;

            const increment = Math.max(1, Math.ceil(target / 50));

            const timer = setInterval(() => {

                current += increment;

                if (current >= target) {

                    current = target;

                    clearInterval(timer);

                }

                counter.textContent = current;

            }, 30);

            counterObserver.unobserve(counter);

        });

    }, {
        threshold: 0.5
    });

    counters.forEach(counter => counterObserver.observe(counter));

} else {

    counters.forEach(counter => {
        counter.textContent = counter.dataset.target;
    });

}


/* 4. WEEKLY WORKOUT SCHEDULE */

const trainingPlan = {

    Monday: {
        workout: "CHEST",
        description: "Upper body chest training session."
    },

    Tuesday: {
        workout: "BACK",
        description: "Back training and pulling movements."
    },

    Wednesday: {
        workout: "SHOULDERS",
        description: "Shoulder training and stability work."
    },

    Thursday: {
        workout: "ARMS",
        description: "Biceps and triceps training session."
    },

    Friday: {
        workout: "LEGS",
        description: "Lower body training session."
    },

    Saturday: {
        workout: "ABS",
        description: "Core training and abdominal exercises."
    },

    Sunday: {
        workout: "REST DAY",
        description: "Recovery and preparation for next week."
    }

};


const dayButtons = document.querySelectorAll(".day");

const selectedDay = document.getElementById("selectedDay");

const selectedWorkout = document.getElementById("selectedWorkout");

const scheduleDescription = document.getElementById("scheduleDescription");


dayButtons.forEach(button => {

    button.addEventListener("click", () => {

        const day = button.dataset.day;

        // Check whether the selected day exists

        if (!trainingPlan[day]) return;

        // Update active button

        dayButtons.forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");

        // Update schedule information

        selectedDay.textContent = day.toUpperCase();

        selectedWorkout.textContent = trainingPlan[day].workout;

        scheduleDescription.textContent =
            trainingPlan[day].description;

    });

});


/* 5. CONSOLE MESSAGE */

console.log(
    "%c GYMTRACK ",
    "background:#ed202b;color:white;font-size:20px;font-weight:bold;padding:10px;"
);

console.log(
    "%c Train Smart. Track Progress. Get Stronger.",
    "color:#ed202b;font-size:12px;font-weight:bold;"
);
