const REGISTERED_USER_KEY = "registeredUser";
const CURRENT_USER_KEY = "currentUser";
const REMEMBER_ME_KEY = "rememberMe";

function safeParse(value, fallback = null) {
  try {
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function getStoredCurrentUserFromSession() {
  return safeParse(sessionStorage.getItem(CURRENT_USER_KEY), null);
}

function getStoredCurrentUserFromLocal() {
  return safeParse(localStorage.getItem(CURRENT_USER_KEY), null);
}

function normalizeStats(stats = {}) {
  return {
    logins: Number(stats.logins) || 0,
    profileUpdates: Number(stats.profileUpdates) || 0,
    projectsViewed: Number(stats.projectsViewed) || 0,
    messagesSent: Number(stats.messagesSent) || 0,
  };
}

function mergeUserData(user = {}, rememberMe = false) {
  return {
    ...user,
    avatar: user.avatar || "",
    rememberMe,
    stats: normalizeStats(user.stats),
  };
}

export function saveRegisteredUser(user) {
  const normalizedUser = {
    ...user,
    avatar: user.avatar || "",
    stats: normalizeStats(user.stats),
  };

  localStorage.setItem(REGISTERED_USER_KEY, JSON.stringify(normalizedUser));
}

export function getRegisteredUser() {
  return safeParse(localStorage.getItem(REGISTERED_USER_KEY), null);
}

export function saveCurrentUser(user, rememberMe = false) {
  const normalizedUser = mergeUserData(user, rememberMe);

  localStorage.setItem(REMEMBER_ME_KEY, JSON.stringify(rememberMe));

  if (rememberMe) {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(normalizedUser));
    sessionStorage.removeItem(CURRENT_USER_KEY);
  } else {
    sessionStorage.setItem(CURRENT_USER_KEY, JSON.stringify(normalizedUser));
    localStorage.removeItem(CURRENT_USER_KEY);
  }
}

export function getCurrentUser() {
  const sessionUser = getStoredCurrentUserFromSession();
  const localUser = getStoredCurrentUserFromLocal();

  return sessionUser || localUser || null;
}

export function clearCurrentUser() {
  sessionStorage.removeItem(CURRENT_USER_KEY);
  localStorage.removeItem(CURRENT_USER_KEY);
  localStorage.removeItem(REMEMBER_ME_KEY);
}

export function getRememberMe() {
  return safeParse(localStorage.getItem(REMEMBER_ME_KEY), false) || false;
}

export function incrementUserStat(statKey) {
  const currentUser = getCurrentUser();
  if (!currentUser) return;

  const registeredUser = getRegisteredUser();

  const currentStats = normalizeStats(currentUser.stats);
  const updatedStats = {
    ...currentStats,
    [statKey]: (currentStats[statKey] || 0) + 1,
  };

  const updatedCurrentUser = {
    ...currentUser,
    stats: updatedStats,
  };

  saveCurrentUser(updatedCurrentUser, currentUser.rememberMe || false);

  if (registeredUser) {
    const updatedRegisteredUser = {
      ...registeredUser,
      stats: updatedStats,
    };

    saveRegisteredUser(updatedRegisteredUser);
  }
}

export function updateCurrentUser(data = {}) {
  const currentUser = getCurrentUser();
  if (!currentUser) return null;

  const updatedUser = {
    ...currentUser,
    ...data,
    stats: data.stats
      ? normalizeStats(data.stats)
      : normalizeStats(currentUser.stats),
  };

  saveCurrentUser(updatedUser, currentUser.rememberMe || false);

  const registeredUser = getRegisteredUser();
  if (registeredUser) {
    saveRegisteredUser({
      ...registeredUser,
      ...data,
      stats: updatedUser.stats,
    });
  }

  return updatedUser;
}
