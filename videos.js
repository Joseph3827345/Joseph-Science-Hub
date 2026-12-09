// JOSEPH SCIENCE HUB
// VIDEO LESSON SEARCH AND FILTER SYSTEM

document.addEventListener("DOMContentLoaded", () => {

    const searchInput = document.getElementById("videoSearch");
    const filterButtons = document.querySelectorAll(".video-filter");
    const videoCategories = document.querySelectorAll(".video-category");
    const subjectCards = document.querySelectorAll(".video-subject-card");

    let activeSubject = "all";

    function filterLessons() {

        const searchTerm = searchInput.value.toLowerCase().trim();

        videoCategories.forEach(category => {

            const subject = category.dataset.subject;
            const content = category.textContent.toLowerCase();

            const matchesSubject =
                activeSubject === "all" || subject === activeSubject;

            const matchesSearch =
                content.includes(searchTerm);

            category.style.display =
                matchesSubject && matchesSearch ? "block" : "none";

        });

    }

    // SEARCH LESSONS
    searchInput.addEventListener("input", filterLessons);

    // FILTER BY SUBJECT
    filterButtons.forEach(button => {

        button.addEventListener("click", () => {

            filterButtons.forEach(item =>
                item.classList.remove("active")
            );

            button.classList.add("active");

            activeSubject = button.dataset.subject;

            filterLessons();

        });

    });

    // SUBJECT CARD NAVIGATION
    subjectCards.forEach(card => {

        card.addEventListener("click", () => {

            activeSubject = "all";
            searchInput.value = "";

            filterButtons.forEach(button => {
                button.classList.toggle(
                    "active",
                    button.dataset.subject === "all"
                );
            });

            filterLessons();

        });

    });

});