document.addEventListener("DOMContentLoaded", () => {
    const searchInput = document.getElementById("topic-search");
    const searchButton = document.getElementById("search-button");
    const searchMessage = document.getElementById("search-message");
    const gradeCards = document.querySelectorAll(".grade-card");
    const currentYear = document.getElementById("current-year");

    // Display the current year automatically.
    if (currentYear) {
        currentYear.textContent = new Date().getFullYear();
    }

    // Search the grade cards.
    function searchChemistry() {
        if (!searchInput || !searchMessage) return;

        const query = searchInput.value.trim().toLowerCase();
        let visibleGrades = 0;

        gradeCards.forEach((card) => {
            const searchableText = (
                card.innerText + " " +
                (card.dataset.search || "")
            ).toLowerCase();

            const matches = searchableText.includes(query);

            card.classList.toggle(
                "search-hidden",
                query !== "" && !matches
            );

            if (query === "" || matches) {
                visibleGrades++;
            }
        });

        if (query === "") {
            searchMessage.textContent =
                "Explore Chemistry resources for all three grades.";
        } else if (visibleGrades > 0) {
            searchMessage.textContent =
                visibleGrades === 1
                    ? "1 matching grade found."
                    : `${visibleGrades} matching grades found.`;
        } else {
            searchMessage.textContent =
                "No matching grades found. Try Grade 10, Grade 11 or Grade 12.";
        }
    }

    if (searchButton) {
        searchButton.addEventListener("click", searchChemistry);
    }

    if (searchInput) {
        searchInput.addEventListener("input", searchChemistry);

        searchInput.addEventListener("keydown", (event) => {
            if (event.key === "Enter") {
                event.preventDefault();
                searchChemistry();
            }
        });
    }

    // Restore all grade cards when the search is cleared.
    if (searchInput) {
        searchInput.addEventListener("search", searchChemistry);
    }

    // Set the initial search message.
    if (searchMessage) {
        searchMessage.textContent =
            "Explore Chemistry resources for all three grades.";
    }
});