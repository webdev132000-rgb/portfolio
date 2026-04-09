import {
  renderProjects,
  initProjectFilters,
  rerenderProjectsOnLanguageChange,
} from "./projects.js";
import { renderAuthState } from "./auth-ui.js";
import { initAuthActions } from "./auth-actions.js";
import { initProfile } from "./profile.js";

document.addEventListener("DOMContentLoaded", () => {
  renderProjects();
  initProjectFilters();
  rerenderProjectsOnLanguageChange();

  renderAuthState();
  initAuthActions();
  initProfile();
});
