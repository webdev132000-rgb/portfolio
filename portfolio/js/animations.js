// Animations to scroll

const items = document.querySelectorAll(".js_wp_1, .js_wp_2");

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        if (entry.target.classList.contains("js_wp_1")) {
          entry.target.classList.add("animate__animated", "animate__fadeIn");
        }

        if (entry.target.classList.contains("js_wp_2")) {
          entry.target.classList.add("animate__animated", "animate__fadeInUp");
        }

        observer.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.15,
  },
);

items.forEach((item) => observer.observe(item));

// FIX: immediately check visible elements
items.forEach((item) => {
  const rect = item.getBoundingClientRect();

  if (rect.top < window.innerHeight && rect.bottom > 0) {
    if (item.classList.contains("js_wp_1")) {
      item.classList.add("animate__animated", "animate__fadeIn");
    }

    if (item.classList.contains("js_wp_2")) {
      item.classList.add("animate__animated", "animate__fadeInUp");
    }
  }
});
