import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Formik, Form, Field } from 'formik';
import * as Yup from 'yup';
import { registerUser } from '../api/authApi';
import { EMAIL_REGEX, saveAuthUser } from '../utils/auth';
import FormErrorMessage from '../components/FormErrorMessage';
import '../css/Checkout.css';
import '../css/Auth.css';

const registerValidationSchema = Yup.object({
  name: Yup.string()
    .trim()
    .min(2, "Ім'я повинно містити щонайменше 2 символи")
    .max(40, "Ім'я не може перевищувати 40 символів")
    .required("Ім'я є обов'язковим"),
  email: Yup.string()
    .trim()
    .email('Введено некоректний формат електронної пошти')
    .matches(EMAIL_REGEX, {
      message: 'Введено некоректний формат електронної пошти',
      excludeEmptyString: true,
    })
    .required("Електронна пошта є обов'язковою"),
  password: Yup.string()
    .min(6, 'Пароль повинен містити щонайменше 6 символів')
    .required("Пароль є обов'язковим"),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref('password'), null], 'Паролі не співпадають')
    .required('Підтвердіть пароль'),
});

const Register = () => {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');

  const handleRegisterSubmit = async (values, { setSubmitting }) => {
    setServerError('');
    try {
      const data = await registerUser({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
      });

      saveAuthUser(data.user);
      navigate('/', { replace: true });
    } catch (error) {
      const message =
        error.response?.data?.message ||
        'Не вдалося зареєструватися. Перевірте, чи запущено сервер.';
      setServerError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">
          <img
            src="/images/logo.png"
            alt="NeuroEdge Logo"
            className="auth-brand__logo"
            onError={(e) => { e.currentTarget.style.display = 'none'; }}
          />
          <span className="auth-brand__name">
            <span>Neuro</span>Edge
          </span>
        </div>

        <h1 className="auth-title">Реєстрація</h1>
        <p className="auth-subtitle">
          Створіть обліковий запис для роботи з системою NeuroEdge
        </p>

        <Formik
          initialValues={{
            name: '',
            email: '',
            password: '',
            confirmPassword: '',
          }}
          validationSchema={registerValidationSchema}
          onSubmit={handleRegisterSubmit}
        >
          {({ errors, touched, isSubmitting }) => (
            <Form className="auth-form" noValidate>
              <div className="form-group">
                <label htmlFor="name" className="form-label">
                  Ім&apos;я <span className="required-star">*</span>
                </label>
                <Field
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Олег"
                  className={`form-input ${
                    touched.name && errors.name ? 'form-input--error' : ''
                  }`}
                />
                <FormErrorMessage error={errors.name} touched={touched.name} />
              </div>

              <div className="form-group">
                <label htmlFor="email" className="form-label">
                  Email <span className="required-star">*</span>
                </label>
                <Field
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="oleh@lpnu.ua"
                  className={`form-input ${
                    touched.email && errors.email ? 'form-input--error' : ''
                  }`}
                />
                <FormErrorMessage error={errors.email} touched={touched.email} />
              </div>

              <div className="form-group">
                <label htmlFor="password" className="form-label">
                  Пароль <span className="required-star">*</span>
                </label>
                <Field
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Мінімум 6 символів"
                  className={`form-input ${
                    touched.password && errors.password ? 'form-input--error' : ''
                  }`}
                />
                <FormErrorMessage error={errors.password} touched={touched.password} />
              </div>

              <div className="form-group">
                <label htmlFor="confirmPassword" className="form-label">
                  Повторіть пароль <span className="required-star">*</span>
                </label>
                <Field
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Повторіть пароль"
                  className={`form-input ${
                    touched.confirmPassword && errors.confirmPassword
                      ? 'form-input--error'
                      : ''
                  }`}
                />
                <FormErrorMessage
                  error={errors.confirmPassword}
                  touched={touched.confirmPassword}
                />
              </div>

              {serverError && <div className="auth-server-error">{serverError}</div>}

              <button
                type="submit"
                className="auth-submit-btn"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Реєстрація...' : 'Зареєструватися'}
              </button>
            </Form>
          )}
        </Formik>

        <p className="auth-footer-text">
          Вже маєте акаунт?
          <Link to="/login" className="auth-link">
            Увійти
          </Link>
        </p>
      </div>
    </section>
  );
};

export default Register;