import { getCurrentUser } from "./auth-storage.js";

const ADMIN_EMAIL = "webdev132000@gmail.com";

const authUser = document.getElementById("authUser");
const authUserName = document.getElementById("authUserName");
const authUserAvatar = document.getElementById("authUserAvatar");
const authUserAvatarCard = document.getElementById("authUserAvatarCard");
const authUserFullName = document.getElementById("authUserFullName");
const authUserEmail = document.getElementById("authUserEmail");
const openAuthBtn = document.getElementById("openAuth");
const authUserDropdown = document.getElementById("authUserDropdown");
const authUserTrigger = document.getElementById("authUserTrigger");
const dashboardBtn = document.getElementById("dashboardBtn");
const adminPanelBtn = document.getElementById("adminPanelBtn");

function getInitials(fullName = "") {
  return fullName
    .trim()
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
}

export function renderAvatar(container, fullName = "", avatar = "") {
  if (!container) return;

  if (avatar) {
    container.innerHTML = `<img class="avatar-img" src="${avatar}" alt="${fullName || "User"}" />`;
    return;
  }

  container.innerHTML = "";
  container.textContent = getInitials(fullName) || "U";
}

function isAdmin(user) {
  return user?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();
}

function resetGuestState() {
  if (authUser) authUser.hidden = true;
  if (authUserName) authUserName.textContent = "";
  if (authUserFullName) authUserFullName.textContent = "User Name";
  if (authUserEmail) authUserEmail.textContent = "user@example.com";

  if (authUserAvatar) {
    authUserAvatar.innerHTML = "";
    authUserAvatar.textContent = "U";
  }

  if (authUserAvatarCard) {
    authUserAvatarCard.innerHTML = "";
    authUserAvatarCard.textContent = "U";
  }

  if (openAuthBtn) openAuthBtn.hidden = false;
  if (authUserDropdown) authUserDropdown.classList.remove("show");
  if (authUserTrigger) authUserTrigger.classList.remove("active");
  if (adminPanelBtn) adminPanelBtn.hidden = true;
}

function renderLoggedInState(currentUser) {
  if (!currentUser) {
    resetGuestState();
    return;
  }

  if (authUser) authUser.hidden = false;
  if (authUserName) authUserName.textContent = currentUser.fullName || "User";
  if (authUserFullName) {
    authUserFullName.textContent = currentUser.fullName || "User Name";
  }
  if (authUserEmail) {
    authUserEmail.textContent = currentUser.email || "user@example.com";
  }

  renderAvatar(
    authUserAvatar,
    currentUser.fullName || "User",
    currentUser.avatar || "",
  );

  renderAvatar(
    authUserAvatarCard,
    currentUser.fullName || "User",
    currentUser.avatar || "",
  );

  if (openAuthBtn) openAuthBtn.hidden = true;
  if (adminPanelBtn) adminPanelBtn.hidden = !isAdmin(currentUser);
}

export function renderAuthState() {
  const currentUser = getCurrentUser();

  const hasAuthUI =
    authUser ||
    authUserName ||
    authUserAvatar ||
    authUserAvatarCard ||
    authUserFullName ||
    authUserEmail ||
    openAuthBtn;

  if (!hasAuthUI) return;

  if (!currentUser) {
    resetGuestState();
    return;
  }

  renderLoggedInState(currentUser);
}

function initDashboardButton() {
  if (!dashboardBtn) return;

  dashboardBtn.addEventListener("click", () => {
    window.location.href = "./dashboard.html";
  });
}

function initAdminPanelButton() {
  if (!adminPanelBtn) return;

  adminPanelBtn.addEventListener("click", () => {
    window.location.href = "./admin.html";
  });
}

function closeDropdownOnEscape(event) {
  if (event.key !== "Escape") return;

  if (authUserDropdown) authUserDropdown.classList.remove("show");
  if (authUserTrigger) authUserTrigger.classList.remove("active");
}

function initAuthUI() {
  initDashboardButton();
  initAdminPanelButton();
  document.addEventListener("keydown", closeDropdownOnEscape);
  renderAuthState();
}

initAuthUI();
