export const AUTH_EMAIL_KEY = 'neuroedge_user_email';
export const AUTH_NAME_KEY = 'neuroedge_user_name';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const getAuthEmail = () => {
  try {
    const email = localStorage.getItem(AUTH_EMAIL_KEY);
    if (!email || typeof email !== 'string') return null;

    const trimmed = email.trim();
    return EMAIL_REGEX.test(trimmed) ? trimmed : null;
  } catch (error) {
    console.error('Помилка читання localStorage:', error);
    return null;
  }
};

export const isAuthenticated = () => {
  return Boolean(getAuthEmail());
};

export const saveAuthUser = ({ email, name }) => {
  localStorage.setItem(AUTH_EMAIL_KEY, email.trim());
  if (name) {
    localStorage.setItem(AUTH_NAME_KEY, name.trim());
  }
};

export const clearAuthUser = () => {
  localStorage.removeItem(AUTH_EMAIL_KEY);
  localStorage.removeItem(AUTH_NAME_KEY);
};  