import {
  getCurrentUser,
  getRegisteredUser,
  saveCurrentUser,
  saveRegisteredUser,
  clearCurrentUser,
  incrementUserStat,
} from "./auth-storage.js";
import { showToast } from "./toast.js";

const ADMIN_EMAIL = "webdev132000@gmail.com";

const elements = {
  adminUserName: document.getElementById("adminUserName"),
  adminUserEmail: document.getElementById("adminUserEmail"),
  adminUserRole: document.getElementById("adminUserRole"),

  adminLogins: document.getElementById("adminLogins"),
  adminProfileUpdates: document.getElementById("adminProfileUpdates"),
  adminProjectsViewed: document.getElementById("adminProjectsViewed"),
  adminMessagesSent: document.getElementById("adminMessagesSent"),

  resetStatsBtn: document.getElementById("resetStatsBtn"),
  clearAvatarBtn: document.getElementById("clearAvatarBtn"),
  deleteAccountBtn: document.getElementById("deleteAccountBtn"),
  increaseProjectsBtn: document.getElementById("increaseProjectsBtn"),
  increaseMessagesBtn: document.getElementById("increaseMessagesBtn"),
};

function redirectHome() {
  window.location.href = "index.html";
}

function isAdmin(user) {
  return user?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();
}

function getDefaultStats() {
  return {
    logins: 0,
    profileUpdates: 0,
    projectsViewed: 0,
    messagesSent: 0,
  };
}

function getSafeStats(user) {
  return {
    ...getDefaultStats(),
    ...(user?.stats || {}),
  };
}

function getCurrentAdminUser() {
  const currentUser = getCurrentUser();

  if (!currentUser || !isAdmin(currentUser)) {
    showToast("Admin access only.", "error");

    setTimeout(() => {
      redirectHome();
    }, 900);

    return null;
  }

  return currentUser;
}

function saveUpdatedUserData(updatedFields = {}) {
  const currentUser = getCurrentUser();
  const registeredUser = getRegisteredUser();

  if (!currentUser) return;

  const nextCurrentUser = {
    ...currentUser,
    ...updatedFields,
    stats: {
      ...getSafeStats(currentUser),
      ...(updatedFields.stats || {}),
    },
  };

  saveCurrentUser(nextCurrentUser, currentUser.rememberMe || false);

  if (registeredUser) {
    const nextRegisteredUser = {
      ...registeredUser,
      ...updatedFields,
      stats: {
        ...getSafeStats(registeredUser),
        ...(updatedFields.stats || {}),
      },
    };

    saveRegisteredUser(nextRegisteredUser);
  }
}

function renderAdminData() {
  const currentUser = getCurrentAdminUser();
  if (!currentUser) return;

  const stats = getSafeStats(currentUser);

  if (elements.adminUserName) {
    elements.adminUserName.textContent = currentUser.fullName || "Admin User";
  }

  if (elements.adminUserEmail) {
    elements.adminUserEmail.textContent = currentUser.email || ADMIN_EMAIL;
  }

  if (elements.adminUserRole) {
    elements.adminUserRole.textContent = "Admin";
  }

  if (elements.adminLogins) {
    elements.adminLogins.textContent = stats.logins;
  }

  if (elements.adminProfileUpdates) {
    elements.adminProfileUpdates.textContent = stats.profileUpdates;
  }

  if (elements.adminProjectsViewed) {
    elements.adminProjectsViewed.textContent = stats.projectsViewed;
  }

  if (elements.adminMessagesSent) {
    elements.adminMessagesSent.textContent = stats.messagesSent;
  }
}

function handleResetStats() {
  saveUpdatedUserData({
    stats: getDefaultStats(),
  });

  renderAdminData();
  showToast("Stats reset successfully.", "success");
}

function handleClearAvatar() {
  saveUpdatedUserData({
    avatar: "",
  });

  renderAdminData();
  showToast("Avatar removed successfully.", "info");
}

function handleDeleteAccount() {
  localStorage.removeItem("registeredUser");
  clearCurrentUser();

  showToast("Account deleted.", "info");

  setTimeout(() => {
    redirectHome();
  }, 900);
}

function handleIncreaseProjects() {
  incrementUserStat("projectsViewed");
  renderAdminData();
  showToast("Project view added.", "success");
}

function handleIncreaseMessages() {
  const currentUser = getCurrentUser();
  if (!currentUser) return;

  const currentStats = getSafeStats(currentUser);

  saveUpdatedUserData({
    stats: {
      ...currentStats,
      messagesSent: currentStats.messagesSent + 1,
    },
  });

  renderAdminData();
  showToast("Message count increased.", "success");
}

function bindEvents() {
  elements.resetStatsBtn?.addEventListener("click", handleResetStats);
  elements.clearAvatarBtn?.addEventListener("click", handleClearAvatar);
  elements.deleteAccountBtn?.addEventListener("click", handleDeleteAccount);
  elements.increaseProjectsBtn?.addEventListener(
    "click",
    handleIncreaseProjects,
  );
  elements.increaseMessagesBtn?.addEventListener(
    "click",
    handleIncreaseMessages,
  );
}

function initAdminPanel() {
  const currentUser = getCurrentAdminUser();
  if (!currentUser) return;

  renderAdminData();
  bindEvents();
}

document.addEventListener("DOMContentLoaded", initAdminPanel);
