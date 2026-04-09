// Registration / Auth Modal Accessibility

const openAuth = document.getElementById("openAuth");
const closeAuth = document.getElementById("closeAuth");
const authModal = document.getElementById("authModal");
const authBox = authModal ? authModal.querySelector(".auth-box") : null;

let lastFocusedElement = null;

function getFocusableElements(container) {
  if (!container) return [];
  return [
    ...container.querySelectorAll(
      'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ),
  ].filter((el) => el.offsetParent !== null);
}

function openModal() {
  if (!authModal) return;

  lastFocusedElement = document.activeElement;
  authModal.classList.add("show");
  authModal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";

  const focusable = getFocusableElements(authModal);
  if (focusable.length) {
    focusable[0].focus();
  } else if (authBox) {
    authBox.focus();
  }
}

function closeModal() {
  if (!authModal) return;

  authModal.classList.remove("show");
  authModal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";

  if (lastFocusedElement) {
    lastFocusedElement.focus();
  }
}

if (openAuth && closeAuth && authModal) {
  openAuth.addEventListener("click", openModal);
  closeAuth.addEventListener("click", closeModal);

  authModal.addEventListener("click", (e) => {
    if (e.target === authModal) {
      closeModal();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (!authModal.classList.contains("show")) return;

    if (e.key === "Escape") {
      closeModal();
      return;
    }

    if (e.key === "Tab") {
      const focusable = getFocusableElements(authModal);
      if (!focusable.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
}
