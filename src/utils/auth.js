export const AUTH_EMAIL_KEY = 'neuroedge_user_email';

// Єдиний регулярний вираз для перевірки email:
// використовується у Yup-схемах (Login, Register, Checkout) і для перевірки значення в localStorage
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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

// У localStorage зберігаємо лише email
export const saveAuthUser = ({ email }) => {
  localStorage.setItem(AUTH_EMAIL_KEY, email.trim());
};

export const clearAuthUser = () => {
  localStorage.removeItem(AUTH_EMAIL_KEY);
};
