import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Formik, Form, Field } from 'formik';
import * as Yup from 'yup';
import { loginUser } from '../api/authApi';
import { EMAIL_REGEX, saveAuthUser } from '../utils/auth';
import FormErrorMessage from '../components/FormErrorMessage';
import '../css/Checkout.css';
import '../css/Auth.css';

const loginValidationSchema = Yup.object({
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
});

const Login = () => {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');

  const handleLoginSubmit = async (values, { setSubmitting }) => {
    setServerError('');
    try {
      const data = await loginUser({
        email: values.email.trim(),
        password: values.password,
      });

      saveAuthUser(data.user);
      navigate('/', { replace: true });
    } catch (error) {
      const message =
        error.response?.data?.message ||
        'Не вдалося виконати вхід. Перевірте, чи запущено сервер.';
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

        <h1 className="auth-title">Вхід у систему</h1>
        <p className="auth-subtitle">
          Увійдіть у свій акаунт, щоб отримати доступ до каталогу та кошика
        </p>

        <Formik
          initialValues={{ email: '', password: '' }}
          validationSchema={loginValidationSchema}
          onSubmit={handleLoginSubmit}
        >
          {({ errors, touched, isSubmitting }) => (
            <Form className="auth-form" noValidate>
              <div className="form-group">
                <label htmlFor="email" className="form-label">
                  Електронна пошта <span className="required-star">*</span>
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
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className={`form-input ${
                    touched.password && errors.password ? 'form-input--error' : ''
                  }`}
                />
                <FormErrorMessage error={errors.password} touched={touched.password} />
              </div>

              {serverError && <div className="auth-server-error">{serverError}</div>}

              <button
                type="submit"
                className="auth-submit-btn"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Вхід...' : 'Увійти'}
              </button>
            </Form>
          )}
        </Formik>

        <p className="auth-footer-text">
          Немає облікового запису?
          <Link to="/register" className="auth-link">
            Зареєструватися
          </Link>
        </p>

        <div className="auth-demo-hint">
          Тестовий вхід: <strong>oleh@lpnu.ua</strong> / <strong>Password123</strong>
        </div>
      </div>
    </section>
  );
};

export default Login;