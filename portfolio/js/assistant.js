window.addEventListener("load", function () {
  const chatbot = document.getElementById("chatbot");
  const chatbotToggle = document.getElementById("chatbotToggle");
  const chatbotWindow = document.getElementById("chatbotWindow");
  const chatbotClose = document.getElementById("chatbotClose");
  const chatbotForm = document.getElementById("chatbotForm");
  const chatbotInput = document.getElementById("chatbotInput");
  const chatbotMessages = document.getElementById("chatbotMessages");
  const chatbotSendBtn = document.getElementById("chatbotSendBtn");
  const chatbotChips = document.querySelectorAll(".chatbot-chip");

  if (
    !chatbot ||
    !chatbotToggle ||
    !chatbotWindow ||
    !chatbotClose ||
    !chatbotForm ||
    !chatbotInput ||
    !chatbotMessages ||
    !chatbotSendBtn
  ) {
    return;
  }

  function isOpen() {
    return !chatbotWindow.classList.contains("is-hidden");
  }

  function openChat() {
    chatbotWindow.classList.remove("is-hidden");
    chatbotWindow.setAttribute("aria-hidden", "false");
    chatbotToggle.setAttribute("aria-expanded", "true");

    setTimeout(() => {
      chatbotInput.focus();
    }, 50);
  }

  function closeChat() {
    chatbotWindow.classList.add("is-hidden");
    chatbotWindow.setAttribute("aria-hidden", "true");
    chatbotToggle.setAttribute("aria-expanded", "false");
    chatbotToggle.focus();
  }

  function addMessage(text, sender) {
    const messageEl = document.createElement("div");
    messageEl.className = `chatbot-message ${sender}`;
    messageEl.textContent = text;
    chatbotMessages.appendChild(messageEl);
    chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
  }

  function getLocalReply(text) {
    const message = text.toLowerCase();

    if (
      message.includes("price") ||
      message.includes("pricing") ||
      message.includes("cost") ||
      message.includes("ფასი") ||
      message.includes("ღირებულება")
    ) {
      return "We offer Basic, Standard, and Premium packages. If you want, tell me what kind of website you need and I’ll suggest the best package.";
    }

    if (
      message.includes("project") ||
      message.includes("portfolio") ||
      message.includes("პროექტ") ||
      message.includes("ნამუშევარი")
    ) {
      return "You can explore the Projects section to see dashboard, ecommerce, finance, and landing page examples.";
    }

    if (
      message.includes("contact") ||
      message.includes("email") ||
      message.includes("message") ||
      message.includes("კონტაქტ") ||
      message.includes("მეილი")
    ) {
      return "You can use the contact form on the page to send a message. I can also help you decide what to write.";
    }

    if (
      message.includes("service") ||
      message.includes("website") ||
      message.includes("landing") ||
      message.includes("სერვისი") ||
      message.includes("ვებსაიტი")
    ) {
      return "We build modern websites, landing pages, business sites, and custom digital products with clean UI and responsive design.";
    }

    if (
      message.includes("hello") ||
      message.includes("hi") ||
      message.includes("hey") ||
      message.includes("gamarjoba") ||
      message.includes("გამარჯობა")
    ) {
      return "Hello 👋 How can I help you today with services, pricing, projects, or contact?";
    }

    return "Thanks for your message. I can help with services, pricing, projects, or contact information.";
  }

  async function sendMessageToServer(text) {
    const response = await fetch("http://localhost:3000/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ message: text }),
    });

    if (!response.ok) {
      throw new Error("Server error");
    }

    return response.json();
  }

  chatbotToggle.addEventListener("click", function (event) {
    event.stopPropagation();

    if (isOpen()) {
      closeChat();
    } else {
      openChat();
    }
  });

  chatbotClose.addEventListener("click", function (event) {
    event.stopPropagation();
    closeChat();
  });

  chatbotWindow.addEventListener("click", function (event) {
    event.stopPropagation();
  });

  chatbotChips.forEach((chip) => {
    chip.addEventListener("click", function () {
      chatbotInput.value = chip.textContent;
      chatbotInput.focus();
    });
  });

  chatbotForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const text = chatbotInput.value.trim();
    if (!text) return;

    addMessage(text, "user");
    chatbotInput.value = "";
    chatbotSendBtn.disabled = true;

    const typingEl = document.createElement("div");
    typingEl.className = "chatbot-message bot";
    typingEl.textContent = "Typing...";
    chatbotMessages.appendChild(typingEl);
    chatbotMessages.scrollTop = chatbotMessages.scrollHeight;

    setTimeout(() => {
      typingEl.remove();

      const reply = getLocalReply(text);
      addMessage(reply, "bot");

      chatbotSendBtn.disabled = false;
      chatbotInput.focus();
    }, 400);
  });

  document.addEventListener("click", function (event) {
    if (isOpen() && !chatbot.contains(event.target)) {
      closeChat();
    }
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && isOpen()) {
      closeChat();
    }
  });
});
