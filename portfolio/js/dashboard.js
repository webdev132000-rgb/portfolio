import { getCurrentUser } from "./auth-storage.js";
import { showToast } from "./toast.js";

const dashboardAvatar = document.getElementById("dashboardAvatar");
const dashboardName = document.getElementById("dashboardName");
const dashboardEmail = document.getElementById("dashboardEmail");

const dashboardProjectsViewed = document.getElementById(
  "dashboardProjectsViewed",
);
const dashboardLogins = document.getElementById("dashboardLogins");
const dashboardProfileUpdates = document.getElementById(
  "dashboardProfileUpdates",
);

function getInitials(fullName = "") {
  return fullName
    .trim()
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function renderAvatar(container, fullName, avatar) {
  if (!container) return;

  if (avatar) {
    container.innerHTML = `<img src="${avatar}" alt="${fullName}" />`;
  } else {
    container.textContent = getInitials(fullName) || "U";
  }
}

function applyTranslations() {
  const translations = {
    en: {
      "dashboard.back": "Back to Home",
      "dashboard.profile": "Profile Overview",
      "dashboard.subtitle": "Welcome back to your personal workspace.",
      "dashboard.stats": "Your Stats",
      "dashboard.activity": "Recent Activity",
      "dashboard.projects": "Projects Viewed",
      "dashboard.logins": "Logins",
      "dashboard.updates": "Profile Updates",
      "dashboard.messages": "Messages Sent",
      "dashboard.activity1": "Updated profile information",
      "dashboard.activity2": "Changed avatar image",
      "dashboard.activity3": "Logged into account",
      "dashboard.activity4": "Viewed portfolio projects",
      "dashboard.today": "Today",
      "dashboard.yesterday": "Yesterday",
      "dashboard.twoDaysAgo": "2 days ago",
      "dashboard.threeDaysAgo": "3 days ago",
    },
    ka: {
      "dashboard.back": "მთავარ გვერდზე დაბრუნება",
      "dashboard.profile": "პროფილის მიმოხილვა",
      "dashboard.subtitle": "კეთილი იყოს შენი დაბრუნება პირად სივრცეში.",
      "dashboard.stats": "შენი სტატისტიკა",
      "dashboard.activity": "ბოლო აქტივობა",
      "dashboard.projects": "ნანახი პროექტები",
      "dashboard.logins": "შესვლები",
      "dashboard.updates": "პროფილის განახლებები",
      "dashboard.messages": "გაგზავნილი შეტყობინებები",
      "dashboard.activity1": "განახლდა პროფილის ინფორმაცია",
      "dashboard.activity2": "შეიცვალა ავატარი",
      "dashboard.activity3": "მოხდა ანგარიშში შესვლა",
      "dashboard.activity4": "ნანახია პორტფოლიოს პროექტები",
      "dashboard.today": "დღეს",
      "dashboard.yesterday": "გუშინ",
      "dashboard.twoDaysAgo": "2 დღის წინ",
      "dashboard.threeDaysAgo": "3 დღის წინ",
    },
  };

  const lang = localStorage.getItem("language") || "en";
  const current = translations[lang] || translations.en;

  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const key = element.dataset.i18n;
    if (current[key]) {
      element.textContent = current[key];
    }
  });

  document.documentElement.lang = lang;
}

function initDashboard() {
  const currentUser = getCurrentUser();

  dashboardProjectsViewed.textContent = currentUser.stats?.projectsViewed || 0;
  dashboardLogins.textContent = currentUser.stats?.logins || 0;
  dashboardProfileUpdates.textContent = currentUser.stats?.profileUpdates || 0;

  if (!currentUser) {
    showToast("Please log in first.", "error");
    setTimeout(() => {
      window.location.href = "index.html";
    }, 800);
    return;
  }

  dashboardName.textContent = currentUser.fullName || "User Name";
  dashboardEmail.textContent = currentUser.email || "user@example.com";
  renderAvatar(
    dashboardAvatar,
    currentUser.fullName || "User",
    currentUser.avatar || "",
  );

  applyTranslations();
}

document.addEventListener("DOMContentLoaded", initDashboard);
