import {
  saveRegisteredUser,
  getRegisteredUser,
  saveCurrentUser,
  clearCurrentUser,
  incrementUserStat,
} from "./auth-storage.js";
import { renderAuthState } from "./auth-ui.js";
import { showToast } from "./toast.js";

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");
const logoutBtn = document.getElementById("logoutBtn");
const forgotPasswordBtn = document.getElementById("forgotPasswordBtn");

const authModal = document.getElementById("authModal");
const authUserTrigger = document.getElementById("authUserTrigger");
const authUserDropdown = document.getElementById("authUserDropdown");
const authUser = document.getElementById("authUser");

function getLoginFields() {
  return {
    email: loginForm?.querySelector('input[name="email"]')?.value.trim() || "",
    password: loginForm?.querySelector('input[name="password"]')?.value || "",
    rememberMe:
      loginForm?.querySelector('input[name="rememberMe"]')?.checked || false,
  };
}

function getRegisterFields() {
  return {
    fullName:
      registerForm?.querySelector('input[name="fullName"]')?.value.trim() || "",
    email:
      registerForm?.querySelector('input[name="email"]')?.value.trim() || "",
    password:
      registerForm?.querySelector('input[name="password"]')?.value || "",
    confirmPassword:
      registerForm?.querySelector('input[name="confirmPassword"]')?.value || "",
    termsAccepted:
      registerForm?.querySelector('input[name="terms"]')?.checked || false,
  };
}

function isValidEmail(email) {
  return /^\S+@\S+\.\S+$/.test(email);
}

function closeModal() {
  if (!authModal) return;
  authModal.classList.remove("show");
  authModal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function closeDropdown() {
  if (!authUserDropdown) return;
  authUserDropdown.classList.remove("show");
  authUserTrigger?.classList.remove("active");
}

function toggleDropdown() {
  if (!authUserDropdown) return;
  authUserDropdown.classList.toggle("show");
  authUserTrigger?.classList.toggle("active");
}

function handleForgotPassword(event) {
  event?.preventDefault();

  const email =
    loginForm?.querySelector('input[name="email"]')?.value.trim() || "";

  if (!email) {
    showToast("Please enter your email first.", "error");
    return;
  }

  if (!isValidEmail(email)) {
    showToast("Please enter a valid email address.", "error");
    return;
  }

  const registeredUser = getRegisteredUser();

  if (!registeredUser) {
    showToast("No registered user found. Please register first.", "info");
    return;
  }

  if (registeredUser.email.toLowerCase() !== email.toLowerCase()) {
    showToast("No account found with this email.", "error");
    return;
  }

  showToast("Password reset link sent successfully.", "success");
}

function handleRegisterSubmit(event) {
  event.preventDefault();

  const { fullName, email, password, confirmPassword, termsAccepted } =
    getRegisterFields();

  if (!fullName || !email || !password || !confirmPassword) {
    showToast("Please fill in all register fields.", "error");
    return;
  }

  if (!isValidEmail(email)) {
    showToast("Please enter a valid email address.", "error");
    return;
  }

  if (password.length < 6) {
    showToast("Password must be at least 6 characters.", "error");
    return;
  }

  if (password !== confirmPassword) {
    showToast("Passwords do not match.", "error");
    return;
  }

  if (!termsAccepted) {
    showToast("Please accept the terms and conditions.", "error");
    return;
  }

  const existingUser = getRegisteredUser();

  if (
    existingUser &&
    existingUser.email.toLowerCase() === email.toLowerCase()
  ) {
    showToast("This email is already registered.", "error");
    return;
  }

  const user = {
    fullName,
    email,
    password,
    avatar: "",
    stats: {
      logins: 1,
      profileUpdates: 0,
      projectsViewed: 0,
    },
  };

  saveRegisteredUser(user);
  saveCurrentUser({
    fullName: user.fullName,
    email: user.email,
    avatar: user.avatar,
    stats: user.stats,
  });

  renderAuthState();
  closeModal();
  closeDropdown();
  registerForm?.reset();

  showToast("Account created successfully.", "success");
}

function handleLoginSubmit(event) {
  event.preventDefault();

  const { email, password, rememberMe } = getLoginFields();
  const registeredUser = getRegisteredUser();

  if (!email || !password) {
    showToast("Please enter your email and password.", "error");
    return;
  }

  if (!registeredUser) {
    showToast("No registered user found. Please register first.", "info");
    return;
  }

  if (
    registeredUser.email.toLowerCase() !== email.toLowerCase() ||
    registeredUser.password !== password
  ) {
    showToast("Invalid email or password.", "error");
    return;
  }

  const currentUserData = {
    fullName: registeredUser.fullName,
    email: registeredUser.email,
    avatar: registeredUser.avatar || "",
    stats: registeredUser.stats || {
      logins: 0,
      profileUpdates: 0,
      projectsViewed: 0,
    },
    rememberMe,
  };

  saveCurrentUser(currentUserData);
  incrementUserStat("logins");

  renderAuthState();
  closeModal();
  closeDropdown();
  loginForm?.reset();

  showToast("Login successful.", "success");
}

function handleLogout(event) {
  event.preventDefault();
  clearCurrentUser();
  renderAuthState();
  closeDropdown();
  showToast("Logged out successfully.", "info");
}

export function initAuthActions() {
  if (registerForm) {
    registerForm.addEventListener("submit", handleRegisterSubmit);
  }

  if (loginForm) {
    loginForm.addEventListener("submit", handleLoginSubmit);
  }

  if (forgotPasswordBtn) {
    forgotPasswordBtn.addEventListener("click", handleForgotPassword);
  }

  if (logoutBtn) {
    logoutBtn.addEventListener("click", handleLogout);
  }

  if (authUserTrigger) {
    authUserTrigger.addEventListener("click", (event) => {
      event.stopPropagation();
      toggleDropdown();
    });
  }

  document.addEventListener("click", (event) => {
    if (!authUser?.contains(event.target)) {
      closeDropdown();
    }
  });
}
