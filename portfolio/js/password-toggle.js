const togglePasswordButtons = document.querySelectorAll(".toggle-password");

togglePasswordButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const input = button.parentElement.querySelector("input");
    const icon = button.querySelector("ion-icon");

    if (input.type === "password") {
      input.type = "text";
      icon.setAttribute("name", "eye-off-outline");
      button.setAttribute("aria-label", "Hide password");
    } else {
      input.type = "password";
      icon.setAttribute("name", "eye-outline");
      button.setAttribute("aria-label", "Show password");
    }
  });
});
