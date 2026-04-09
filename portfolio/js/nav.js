// Responsive Menu + Active Nav + Sticky Header

const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");
const navButtons = document.getElementById("navButtons");
const header = document.querySelector(".main-header");
const servicesSection = document.querySelector(".services");
const navLinks = document.querySelectorAll("#mainNav a");
const sections = document.querySelectorAll("section[id]");

function setBodyMenuState(isOpen) {
  document.body.classList.toggle("menu-open", isOpen);
}

function closeMobileMenu() {
  if (!menuToggle || !mainNav || !navButtons) return;
  menuToggle.classList.remove("active");
  mainNav.classList.remove("show");
  navButtons.classList.remove("show");
  menuToggle.setAttribute("aria-label", "Open menu");
  setBodyMenuState(false);
}

function openMobileMenu() {
  if (!menuToggle || !mainNav || !navButtons) return;
  menuToggle.classList.add("active");
  mainNav.classList.add("show");
  navButtons.classList.add("show");
  menuToggle.setAttribute("aria-label", "Close menu");
  setBodyMenuState(true);
}

if (menuToggle && mainNav && navButtons) {
  menuToggle.addEventListener("click", () => {
    const isOpen = mainNav.classList.contains("show");

    if (isOpen) {
      closeMobileMenu();
    } else {
      openMobileMenu();
    }
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      closeMobileMenu();
    });
  });

  document.addEventListener("click", (event) => {
    const clickedInsideMenu =
      mainNav.contains(event.target) ||
      navButtons.contains(event.target) ||
      menuToggle.contains(event.target);

    if (!clickedInsideMenu && mainNav.classList.contains("show")) {
      closeMobileMenu();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 1100) {
      closeMobileMenu();
    }
  });
}

function updateStickyHeader() {
  if (!header || !servicesSection) return;

  const triggerPoint = servicesSection.offsetTop - 100;

  if (window.scrollY >= triggerPoint) {
    header.classList.add("sticky");
  } else {
    header.classList.remove("sticky");
  }
}

function updateActiveNavLink() {
  let currentSectionId = "home";
  const headerHeight = header ? header.offsetHeight : 80;

  sections.forEach((section) => {
    const sectionTop = section.offsetTop - headerHeight - 120;
    const sectionHeight = section.offsetHeight;

    if (
      window.scrollY >= sectionTop &&
      window.scrollY < sectionTop + sectionHeight
    ) {
      currentSectionId = section.getAttribute("id");
    }
  });

  navLinks.forEach((link) => {
    link.classList.remove("active");

    const href = link.getAttribute("href");
    if (href === `#${currentSectionId}`) {
      link.classList.add("active");
    }
  });
}

window.addEventListener("scroll", () => {
  updateStickyHeader();
  updateActiveNavLink();
});

window.addEventListener("load", () => {
  updateStickyHeader();
  updateActiveNavLink();
});
