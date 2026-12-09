const josephScienceHubSearch = `
  <div class="jsh-search" id="jsh-search">
    <form class="jsh-search-form" id="jsh-search-form" role="search">
      <span class="jsh-search-icon" aria-hidden="true"></span>

      <input type="search" class="jsh-search-input" id="jsh-search-input" placeholder="Search subjects,topics,notes..." aria-label="Search Joseph Science Hub" autoComplete="off" aria-controls="jsh-search-results" aria-expanded="false" aria-haspopup="listbox" aria-autocomplete="list" />
      <button type="submit" class="jsh-search-submit" id="jsh-search-submit" aria-label="Submit search"></button>
    </form>

    <div class="jsh-search-results" id="jsh-search-results" role="listbox" aria-label="Search results" aria-live="polite"></div>
  </div>
`;
const pages = [
  { title: "Physics", url: "physics.html", description: "Mechanics, motion, forces, electricity, energy and waves.", keywords: "mechanics,motion,forces,electricity,energy,waves" },
  { title: "Chemistry", url: "chemistry.html", description: "Atoms, molecules, reactions, periodic table, acids and bases.", keywords: "atoms,molecules,reactions,periodic table,acids,bases" },
  { title: "Biology", url: "biology.html", description: "Cells, genetics, evolution, ecology, human anatomy and physiology.", keywords: "cells,genetics,evolution,ecology,human anatomy,human physiology" },
  { title: "Science Notes", url: "science-notes.html", description: "Comprehensive notes on various science topics.", keywords: "science notes,study material,educational resources" },
  { title: "Science Videos", url: "science-videos.html", description: "Educational videos covering a wide range of science subjects.", keywords: "science videos,educational videos,learning resources" }
];

document.addEventListener("DOMContentLoaded", function() {
  const form = document.getElementById("jsh-search-form");
  const input = document.getElementById("jsh-search-input");
  const resultsContainer = document.getElementById("jsh-search-results");

  // Stop safely if this page has no search bar
  if (!form || !input || !resultsContainer) {
    return;
  }

  function searchWebsite(query) {
    const trimmedQuery = query.trim().toLowerCase();

    resultsContainer.innerHTML = '<p class="jsh-search-no-results">No results found for "' + query.trim() + '".</p>';
    resultsContainer.hidden = false;

    if (!trimmedQuery) {
      resultsContainer.hidden = true;
      return;
    }

    const matches = pages.filter(function(page) {
      const searchableText = `${page.title} ${page.description} ${page.keywords}`.toLowerCase();
      return searchableText.includes(trimmedQuery);
    });

    if (matches.length === 0) {
      resultsContainer.innerHTML = `<p class="jsh-search-no-results">No results found for "${query.trim()}".</p>`;
      return;
    }

    matches.forEach(function(page) {
      const link = document.createElement("a");
      link.href = page.url;
      link.className = "jsh-search-result";
      link.style.textDecoration = "none";
      link.setAttribute("role", "option");

      const title = document.createElement("span");
      title.className = "jsh-search-result-title";
      title.textContent = page.title;

      const description = document.createElement("span");
      description.className = "jsh-search-result-description";
      description.textContent = page.description;

      link.appendChild(title);
      link.appendChild(description);
      resultsContainer.appendChild(link);
    });
  }

  // Prevent the form from refreshing the website
  form.addEventListener("submit", function(event) {
    event.preventDefault();
    searchWebsite(input.value);
  });

  // Show results while the user types
  input.addEventListener("input", function() {
    searchWebsite(input.value);
  });
});


/* ========================================
   JOSEPH SCIENCE HUB CBC MENU
======================================== */

document.addEventListener("DOMContentLoaded", function () {
    const menuButton = document.getElementById("jsh-menu-toggle");
    const menuPanel = document.getElementById("jsh-menu-panel");

    if (!menuButton || !menuPanel) {
        return;
    }

    function closeMenu() {
        menuPanel.hidden = true;
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-label", "Open navigation menu");
    }

    function openMenu() {
        menuPanel.hidden = false;
        menuButton.setAttribute("aria-expanded", "true");
        menuButton.setAttribute("aria-label", "Close navigation menu");
    }

    menuButton.addEventListener("click", function () {
        if (menuPanel.hidden) {
            openMenu();
        } else {
            closeMenu();
        }
    });

    document.addEventListener("click", function (event) {
        if (
            !menuButton.contains(event.target) &&
            !menuPanel.contains(event.target)
        ) {
            closeMenu();
        }
    });

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            closeMenu();
        }
    });

    menuPanel.querySelectorAll("a").forEach(function (link) {
        link.addEventListener("click", closeMenu);
    });
});

/* =========================================
   JSH ANIMATED NAVIGATION ACCORDIONS
========================================= */

document.addEventListener("DOMContentLoaded", function () {
    const accordionButtons = document.querySelectorAll(
        ".jsh-menu-accordion"
    );

    accordionButtons.forEach(function (button) {
        const submenuId = button.getAttribute("aria-controls");
        const submenu = document.getElementById(submenuId);
        const arrow = button.querySelector(".jsh-accordion-arrow");

        if (!submenu) return;

        button.addEventListener("click", function () {
            const isExpanded =
                button.getAttribute("aria-expanded") === "true";

            // Close other sections before opening a new one
            accordionButtons.forEach(function (otherButton) {
                if (otherButton === button) return;

                const otherId =
                    otherButton.getAttribute("aria-controls");
                const otherSubmenu =
                    document.getElementById(otherId);

                otherButton.setAttribute("aria-expanded", "false");

                if (otherSubmenu) {
                    otherSubmenu.hidden = true;
                }
            });

            // Toggle the selected section
            if (isExpanded) {
                button.setAttribute("aria-expanded", "false");
                submenu.hidden = true;
            } else {
                button.setAttribute("aria-expanded", "true");
                submenu.hidden = false;
            
            }
        });
    });
});

/* =========================================
   JOSEPH SCIENCE HUB AUTH SESSION
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    if (!window.supabase) {
        console.error("Supabase library not loaded.");
        return;
    }

    const SUPABASE_URL = "https://wirefeacpzgckowtxjdj.supabase.co";
    const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_9KAr-tqOejwCkl9NhBaX4A_kska5gNu";

    const supabaseClient = window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_PUBLISHABLE_KEY
    );

    const loginLink = document.getElementById("lms-login-link");
    const loginText = document.getElementById("lms-login-text");

    function updateLoginLink(session) {

        if (!loginLink || !loginText) return;

        if (session) {
            console.log("Logged-in user detected:", session.user.email);

            loginText.textContent = "Learning Dashboard";
            loginLink.href = "dashboard.html";

        } else {
            console.log("No active login session.");

            loginText.textContent = "Login to Learning Hub";
            loginLink.href = "login.html";
        }
    }

    // Check existing session
    supabaseClient.auth.getSession().then(({ data, error }) => {

        if (error) {
            console.error("Session check failed:", error.message);
            return;
        }

        updateLoginLink(data.session);

    });

    // Monitor login and logout events
    supabaseClient.auth.onAuthStateChange((event, session) => {

        console.log("Authentication event:", event);

        updateLoginLink(session);

    });

});