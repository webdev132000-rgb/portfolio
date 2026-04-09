const validateEmail = (email) => {
  return String(email)
    .toLowerCase()
    .match(
      /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
    );
};

// Contact Form Validation only
const contactFormEl = document.querySelector(".contact-form");

if (contactFormEl) {
  contactFormEl.addEventListener("submit", (e) => {
    const name = contactFormEl.querySelector('input[type="text"]').value;
    const email = contactFormEl.querySelector('input[type="email"]').value;
    const message = contactFormEl.querySelector("textarea").value;

    if (name.trim().length < 2) {
      e.preventDefault();
      alert("Please enter your full name.");
      return;
    }

    if (!validateEmail(email)) {
      e.preventDefault();
      alert("Please enter a valid email address.");
      return;
    }

    if (message.trim().length < 10) {
      e.preventDefault();
      alert("Message must be at least 10 characters long.");
      return;
    }
  });
}
