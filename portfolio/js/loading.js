document.body.classList.add("loading");

window.addEventListener("load", () => {
  const preloader = document.getElementById("preloader");

  if (!preloader) return;

  // spinner დარჩება 2 წამი
  setTimeout(() => {
    preloader.classList.add("hide");
    document.body.classList.remove("loading");

    setTimeout(() => {
      preloader.remove();
    }, 700);
  }, 1000); // ← აქ აკონტროლებ დროს
});
