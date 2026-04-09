import { projects } from "./projects-data.js";
import {
  getCurrentUser,
  getRegisteredUser,
  saveCurrentUser,
  saveRegisteredUser,
} from "./auth-storage.js";

const projectsGrid = document.getElementById("projectsGrid");
const projectsEmpty = document.getElementById("projectsEmpty");
const projectsSearch = document.getElementById("projectsSearch");
const filterButtons = document.querySelectorAll(".filter-btn");

let currentFilter = "all";
let currentSearchTerm = "";

function trackProjectView() {
  const currentUser = getCurrentUser();
  if (!currentUser) return;

  const updatedStats = {
    logins: currentUser.stats?.logins || 0,
    profileUpdates: currentUser.stats?.profileUpdates || 0,
    projectsViewed: (currentUser.stats?.projectsViewed || 0) + 1,
  };

  const updatedCurrentUser = {
    ...currentUser,
    stats: updatedStats,
  };

  saveCurrentUser(updatedCurrentUser);

  saveRegisteredUser({
    ...updatedCurrentUser,
    password:
      JSON.parse(localStorage.getItem("registeredUser"))?.password || "",
  });
}

function attachProjectTracking() {
  const projectCards = projectsGrid.querySelectorAll(".project-card");
  const projectButtons = projectsGrid.querySelectorAll(".project-buttons a");

  projectCards.forEach((card) => {
    card.addEventListener("click", () => {
      trackProjectView();
    });
  });

  projectButtons.forEach((button) => {
    button.addEventListener("click", (event) => {
      event.stopPropagation();
      trackProjectView();
    });
  });
}

function getCurrentLanguage() {
  return localStorage.getItem("language") || "en";
}

function getFilterLabels(lang) {
  return {
    all: lang === "ka" ? "ყველა" : "All",
    dashboard: lang === "ka" ? "დაფა" : "Dashboard",
    ecommerce: lang === "ka" ? "ონლაინ მაღაზია" : "Ecommerce",
    finance: lang === "ka" ? "ფინანსები" : "Finance",
    "landing-page": lang === "ka" ? "ლენდინგ გვერდი" : "Landing Page",
  };
}

function updateFilterButtonLabels() {
  const lang = getCurrentLanguage();
  const labels = getFilterLabels(lang);

  filterButtons.forEach((button) => {
    const filterValue = button.dataset.filter;
    if (labels[filterValue]) {
      button.textContent = labels[filterValue];
    }
  });
}

function getProjectCardTemplate(project, lang) {
  const title = project.title[lang] || project.title.en;
  const description = project.description[lang] || project.description.en;
  const alt = project.alt[lang] || project.alt.en;

  const demoLabel =
    lang === "ka" ? `${title} live დემოს გახსნა` : `Open ${title} live demo`;

  const githubLabel =
    lang === "ka"
      ? `${title} GitHub რეპოზიტორიის გახსნა`
      : `Open ${title} GitHub repository`;

  const tagsMarkup = project.tags.map((tag) => `<span>${tag}</span>`).join("");

  return `
    <article class="project-card js_wp_1" data-project-id="${project.id}">
      <div class="project-image">
        <img src="${project.image}" alt="${alt}" loading="lazy" />
      </div>

      <h3>${title}</h3>
      <p>${description}</p>

      <div class="project-meta">
        <div class="tags">
          ${tagsMarkup}
        </div>

        <div class="project-buttons">
          <a
            href="${project.demoUrl}"
            class="demo-btn"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="${demoLabel}"
          >
            <ion-icon name="eye-outline"></ion-icon>
          </a>

          <a
            href="${project.githubUrl}"
            class="github-btn"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="${githubLabel}"
          >
            <ion-icon name="logo-github"></ion-icon>
          </a>
        </div>
      </div>
    </article>
  `;
}

function getFilteredProjects() {
  const normalizedSearch = currentSearchTerm.trim().toLowerCase();

  return projects.filter((project) => {
    const titleEn = (project.title.en || "").toLowerCase();
    const titleKa = (project.title.ka || "").toLowerCase();
    const descriptionEn = (project.description.en || "").toLowerCase();
    const descriptionKa = (project.description.ka || "").toLowerCase();
    const tags = project.tags.join(" ").toLowerCase();
    const category = (project.category || "").toLowerCase();

    const matchesSearch =
      normalizedSearch === "" ||
      titleEn.includes(normalizedSearch) ||
      titleKa.includes(normalizedSearch) ||
      descriptionEn.includes(normalizedSearch) ||
      descriptionKa.includes(normalizedSearch) ||
      tags.includes(normalizedSearch) ||
      category.includes(normalizedSearch);

    const matchesFilter =
      currentFilter === "all" || project.category === currentFilter;

    return matchesSearch && matchesFilter;
  });
}

export function renderProjects(projectList = getFilteredProjects()) {
  if (!projectsGrid || !projectsEmpty) return;

  const lang = getCurrentLanguage();

  if (!projectList.length) {
    projectsGrid.innerHTML = "";
    projectsEmpty.hidden = false;
    projectsEmpty.textContent =
      lang === "ka" ? "პროექტები ვერ მოიძებნა." : "No projects found.";
    return;
  }

  projectsEmpty.hidden = true;

  const markup = projectList
    .map((project) => getProjectCardTemplate(project, lang))
    .join("");

  projectsGrid.innerHTML = markup;
  attachProjectTracking();
}

function setActiveFilterButton() {
  filterButtons.forEach((button) => {
    const isActive = button.dataset.filter === currentFilter;
    button.classList.toggle("active", isActive);
  });
}

export function initProjectFilters() {
  if (projectsSearch) {
    projectsSearch.addEventListener("input", (event) => {
      currentSearchTerm = event.target.value;
      renderProjects();
    });
  }

  if (filterButtons.length) {
    filterButtons.forEach((button) => {
      button.addEventListener("click", () => {
        currentFilter = button.dataset.filter;
        setActiveFilterButton();
        renderProjects();
      });
    });
  }

  setActiveFilterButton();
  updateFilterButtonLabels();
}

export function rerenderProjectsOnLanguageChange() {
  document.addEventListener("languageChanged", () => {
    updateFilterButtonLabels();
    renderProjects();
  });
}
