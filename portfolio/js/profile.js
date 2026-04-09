import {
  getCurrentUser,
  getRegisteredUser,
  saveRegisteredUser,
  updateCurrentUser,
} from "./auth-storage.js";
import { renderAuthState } from "./auth-ui.js";
import { showToast } from "./toast.js";

const profileBtn = document.getElementById("profileBtn");
const profileModal = document.getElementById("profileModal");
const closeProfile = document.getElementById("closeProfile");
const cancelProfile = document.getElementById("cancelProfile");
const profileForm = document.getElementById("profileForm");

const profileFullName = document.getElementById("profileFullName");
const profileEmail = document.getElementById("profileEmail");
const profilePassword = document.getElementById("profilePassword");
const profileConfirmPassword = document.getElementById(
  "profileConfirmPassword",
);
const profileAvatarLarge = document.getElementById("profileAvatarLarge");
const profileAvatarInput = document.getElementById("profileAvatarInput");
const removeAvatarBtn = document.getElementById("removeAvatarBtn");

const authUserDropdown = document.getElementById("authUserDropdown");
const authUserTrigger = document.getElementById("authUserTrigger");

const cropModal = document.getElementById("cropModal");
const cropImage = document.getElementById("cropImage");
const cropSave = document.getElementById("cropSave");
const cropCancel = document.getElementById("cropCancel");
const cropCancelBtn = document.getElementById("cropCancelBtn");
const zoomRange = document.getElementById("zoomRange");

let pendingAvatar = "";
let cropper = null;

function getInitials(fullName = "") {
  return fullName
    .trim()
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
}

function renderProfileAvatar(fullName = "", avatar = "") {
  if (!profileAvatarLarge) return;

  if (avatar) {
    profileAvatarLarge.innerHTML = `<img class="avatar-img" src="${avatar}" alt="${fullName || "User"}" />`;
    return;
  }

  profileAvatarLarge.innerHTML = "";
  profileAvatarLarge.textContent = getInitials(fullName) || "U";
}

function closeDropdown() {
  authUserDropdown?.classList.remove("show");
  authUserTrigger?.classList.remove("active");
}

function openProfileModal() {
  const currentUser = getCurrentUser();

  if (!currentUser || !profileModal) {
    showToast("Please log in first.", "error");
    return;
  }

  closeDropdown();

  if (profileFullName) {
    profileFullName.value = currentUser.fullName || "";
  }

  if (profileEmail) {
    profileEmail.value = currentUser.email || "";
  }

  if (profilePassword) {
    profilePassword.value = "";
  }

  if (profileConfirmPassword) {
    profileConfirmPassword.value = "";
  }

  pendingAvatar = currentUser.avatar || "";

  if (profileAvatarInput) {
    profileAvatarInput.value = "";
  }

  renderProfileAvatar(currentUser.fullName || "", pendingAvatar);

  profileModal.classList.add("show");
  profileModal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";

  setTimeout(() => {
    profileFullName?.focus();
  }, 50);
}

function closeProfileModal() {
  if (!profileModal) return;

  profileModal.classList.remove("show");
  profileModal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function openCropModal() {
  if (!cropModal) return;

  cropModal.classList.add("show");
  cropModal.setAttribute("aria-hidden", "false");
}

function closeCropModal() {
  if (!cropModal) return;

  cropModal.classList.remove("show");
  cropModal.setAttribute("aria-hidden", "true");

  if (cropper) {
    cropper.destroy();
    cropper = null;
  }

  if (zoomRange) {
    zoomRange.value = "0";
  }

  if (cropImage) {
    cropImage.removeAttribute("src");
  }
}

function initCropper(imageSrc) {
  if (!cropImage || !window.Cropper) {
    showToast("Cropper library failed to load.", "error");
    return;
  }

  closeCropModal();
  openCropModal();

  cropImage.src = imageSrc;

  cropImage.onload = () => {
    if (cropper) {
      cropper.destroy();
      cropper = null;
    }

    cropper = new Cropper(cropImage, {
      aspectRatio: 1,
      viewMode: 1,
      dragMode: "move",
      autoCropArea: 1,
      responsive: true,
      restore: false,
      guides: false,
      center: false,
      highlight: false,
      cropBoxMovable: true,
      cropBoxResizable: false,
      toggleDragModeOnDblclick: false,
      background: false,
      minContainerWidth: 280,
      minContainerHeight: 280,
      ready() {
        if (zoomRange) {
          zoomRange.value = "0";
        }
      },
    });
  };
}

function isValidEmail(email) {
  return /^\S+@\S+\.\S+$/.test(email);
}

function handleAvatarChange(event) {
  const file = event.target.files?.[0];
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    showToast("Please choose a valid image file.", "error");
    event.target.value = "";
    return;
  }

  const maxSizeInMb = 5;
  if (file.size > maxSizeInMb * 1024 * 1024) {
    showToast("Image must be smaller than 5MB.", "error");
    event.target.value = "";
    return;
  }

  const reader = new FileReader();

  reader.onload = () => {
    initCropper(reader.result);
  };

  reader.readAsDataURL(file);
}

function handleCropSave() {
  if (!cropper) return;

  const canvas = cropper.getCroppedCanvas({
    width: 320,
    height: 320,
    imageSmoothingEnabled: true,
    imageSmoothingQuality: "high",
  });

  if (!canvas) {
    showToast("Failed to crop image.", "error");
    return;
  }

  pendingAvatar = canvas.toDataURL("image/png");
  renderProfileAvatar(profileFullName?.value || "", pendingAvatar);

  closeCropModal();
  showToast("Avatar updated successfully.", "success");
}

function syncRegisteredUserPasswordIfNeeded(newPassword) {
  if (!newPassword) return;

  const registeredUser = getRegisteredUser();
  if (!registeredUser) return;

  saveRegisteredUser({
    ...registeredUser,
    password: newPassword,
  });
}

function handleProfileSubmit(event) {
  event.preventDefault();

  const currentUser = getCurrentUser();
  const registeredUser = getRegisteredUser();

  if (!currentUser || !registeredUser) {
    showToast("No active user found.", "error");
    return;
  }

  const fullName = profileFullName?.value.trim() || "";
  const email = profileEmail?.value.trim() || "";
  const password = profilePassword?.value.trim() || "";
  const confirmPassword = profileConfirmPassword?.value.trim() || "";

  if (!fullName || !email) {
    showToast("Please fill in all required fields.", "error");
    return;
  }

  if (!isValidEmail(email)) {
    showToast("Please enter a valid email address.", "error");
    return;
  }

  if (password || confirmPassword) {
    if (password.length < 6) {
      showToast("Password must be at least 6 characters.", "error");
      return;
    }

    if (password !== confirmPassword) {
      showToast("Passwords do not match.", "error");
      return;
    }
  }

  const updatedStats = {
    ...(currentUser.stats || {}),
    profileUpdates: (currentUser.stats?.profileUpdates || 0) + 1,
  };

  updateCurrentUser({
    fullName,
    email,
    avatar: pendingAvatar,
    stats: updatedStats,
  });

  const latestRegisteredUser = getRegisteredUser();

  if (latestRegisteredUser) {
    saveRegisteredUser({
      ...latestRegisteredUser,
      fullName,
      email,
      avatar: pendingAvatar,
      stats: {
        ...(latestRegisteredUser.stats || {}),
        ...updatedStats,
      },
      password: password || latestRegisteredUser.password,
    });
  } else {
    syncRegisteredUserPasswordIfNeeded(password);
  }

  renderAuthState();
  closeProfileModal();
  showToast("Profile updated successfully.", "success");
}

function handleRemoveAvatar() {
  pendingAvatar = "";

  if (profileAvatarInput) {
    profileAvatarInput.value = "";
  }

  renderProfileAvatar(profileFullName?.value || "", "");
}

function handleZoomChange() {
  if (!cropper || !zoomRange) return;

  const zoomValue = Number(zoomRange.value);
  cropper.zoomTo(1 + zoomValue);
}

function handleProfileNameInput() {
  if (!pendingAvatar) {
    renderProfileAvatar(profileFullName?.value || "", "");
  }
}

function handleProfileModalBackdrop(event) {
  if (event.target === profileModal) {
    closeProfileModal();
  }
}

function handleCropModalBackdrop(event) {
  if (event.target === cropModal) {
    closeCropModal();
  }
}

function handleEscape(event) {
  if (event.key === "Escape" && cropModal?.classList.contains("show")) {
    closeCropModal();
    return;
  }

  if (event.key === "Escape" && profileModal?.classList.contains("show")) {
    closeProfileModal();
  }
}

export function initProfile() {
  profileBtn?.addEventListener("click", openProfileModal);
  closeProfile?.addEventListener("click", closeProfileModal);
  cancelProfile?.addEventListener("click", closeProfileModal);

  profileAvatarInput?.addEventListener("change", handleAvatarChange);
  removeAvatarBtn?.addEventListener("click", handleRemoveAvatar);

  cropSave?.addEventListener("click", handleCropSave);
  cropCancel?.addEventListener("click", closeCropModal);
  cropCancelBtn?.addEventListener("click", closeCropModal);

  zoomRange?.addEventListener("input", handleZoomChange);
  profileForm?.addEventListener("submit", handleProfileSubmit);

  profileModal?.addEventListener("click", handleProfileModalBackdrop);
  cropModal?.addEventListener("click", handleCropModalBackdrop);

  profileFullName?.addEventListener("input", handleProfileNameInput);

  document.addEventListener("keydown", handleEscape);
}
