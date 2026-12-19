import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { Formik, Form, Field, useFormikContext } from "formik";
import * as Yup from "yup";
import { clearCart } from "../redux/actions";
import FormErrorMessage from "../components/FormErrorMessage";
import { EMAIL_REGEX } from "../utils/auth";
import "../css/Checkout.css";

const PROMO_CODES = {
  IOT2025: 0.2, // Знижка 20%
};

const CHECKOUT_DRAFT_KEY = "neuroedge_checkout_draft";
const CHECKOUT_PROMO_KEY = "neuroedge_checkout_promo";

const checkoutValidationSchema = Yup.object({
  firstName: Yup.string()
    .trim()
    .matches(
      /^[А-ЩЬЮЯҐЄІЇа-щьюяґєіїA-Za-z'’-]+$/,
      "Ім'я може містити лише літери, апостроф або дефіс"
    )
    .min(2, "Ім'я повинно містити щонайменше 2 символи")
    .max(30, "Ім'я не може перевищувати 30 символів")
    .required("Ім'я є обов'язковим для заповнення"),

  lastName: Yup.string()
    .trim()
    .matches(
      /^[А-ЩЬЮЯҐЄІЇа-щьюяґєіїA-Za-z'’-]+$/,
      "Прізвище може містити лише літери, апостроф або дефіс"
    )
    .min(2, "Прізвище повинно містити щонайменше 2 символи")
    .max(30, "Прізвище не може перевищувати 30 символів")
    .required("Прізвище є обов'язковим для заповнення"),

  email: Yup.string()
    .trim()
    .email("Введено некоректний формат електронної пошти")
    .matches(EMAIL_REGEX, {
      message: "Введено некоректний формат електронної пошти",
      excludeEmptyString: true,
    })
    .max(60, "Електронна пошта не може перевищувати 60 символів")
    .required("Електронна пошта є обов'язковою"),

  phone: Yup.string()
    .trim()
    .matches(
      /^\+380\d{9}$/,
      "Введіть номер у форматі +380XXXXXXXXX (наприклад, +380671234567)"
    )
    .required("Номер телефону є обов'язковим"),

  city: Yup.string()
    .trim()
    .matches(
      /^[А-ЩЬЮЯҐЄІЇа-щьюяґєіїA-Za-z\s'’-]+$/,
      "Назва міста може містити лише літери"
    )
    .min(2, "Назва міста повинна містити щонайменше 2 символи")
    .max(40, "Назва міста не може перевищувати 40 символів")
    .required("Вкажіть місто доставки"),

  // Числове поле (не string)
  postOffice: Yup.number()
    // Порожнє поле вважаємо відсутнім значенням, щоб спрацювало required,
    // а не typeError (текст на кшталт "abc" все одно дасть typeError)
    .transform((value, original) =>
      String(original ?? "").trim() === "" ? undefined : value
    )
    .typeError("Номер відділення Нової Пошти має бути цілим числом")
    .integer("Номер відділення має бути цілим числом")
    .min(1, "Номер відділення має бути не менше 1")
    .max(99999, "Номер відділення не може перевищувати 99999")
    .required("Вкажіть номер відділення Нової Пошти"),

  paymentMethod: Yup.string()
    .oneOf(["card", "cod"], "Оберіть коректний спосіб оплати")
    .required("Оберіть спосіб оплати"),

  // Булеве поле (не string)
  acceptTerms: Yup.boolean()
    .oneOf(
      [true],
      "Необхідно підтвердити згоду з умовами публічної оферти"
    )
    .required("Необхідно підтвердити згоду з умовами публічної оферти"),
});

const getInitialValues = () => {
  const defaultValues = {
    firstName: "",
    lastName: "",
    email: "",
    phone: "+380",
    city: "",
    postOffice: "",
    paymentMethod: "card",
    acceptTerms: false,
  };

  try {
    const savedDraft = sessionStorage.getItem(CHECKOUT_DRAFT_KEY);
    if (savedDraft) {
      // Згоду з офертою з чернетки ніколи не відновлюємо
      return { ...defaultValues, ...JSON.parse(savedDraft), acceptTerms: false };
    }
  } catch (error) {
    console.error("Помилка читання чернетки форми:", error);
  }

  return defaultValues;
};

const FormDraftSaver = () => {
  const { values } = useFormikContext();

  useEffect(() => {
    // Згоду з офертою (acceptTerms) у чернетку не зберігаємо
    const { acceptTerms, ...draft } = values;
    sessionStorage.setItem(CHECKOUT_DRAFT_KEY, JSON.stringify(draft));
  }, [values]);

  return null;
};

const Checkout = () => {
  const cartItems = useSelector((state) => state.items);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [initialValues] = useState(getInitialValues);
  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState(() => {
    const saved = sessionStorage.getItem(CHECKOUT_PROMO_KEY);
    return saved && PROMO_CODES[saved] ? saved : null;
  });
  const [promoError, setPromoError] = useState("");

  const subtotal = cartItems.reduce(
    (sum, item) => sum + Number(item.price) * Number(item.quantity),
    0
  );

  const discountRate = appliedPromo ? PROMO_CODES[appliedPromo] : 0;
  const discountAmount = Math.round(subtotal * discountRate);
  const finalTotal = subtotal - discountAmount;

  const handleApplyPromo = () => {
    const normalized = promoInput.trim().toUpperCase();
    if (!normalized) {
      setPromoError("Введіть промокод");
      return;
    }
    if (PROMO_CODES[normalized]) {
      setAppliedPromo(normalized);
      sessionStorage.setItem(CHECKOUT_PROMO_KEY, normalized);
      setPromoError("");
    } else {
      setAppliedPromo(null);
      sessionStorage.removeItem(CHECKOUT_PROMO_KEY);
      setPromoError("Недійсний промокод");
    }
  };

  const handleRemovePromo = () => {
    setAppliedPromo(null);
    sessionStorage.removeItem(CHECKOUT_PROMO_KEY);
    setPromoInput("");
    setPromoError("");
  };

  if (cartItems.length === 0) {
    return (
      <section className="checkout-page checkout-page--empty">
        <div className="checkout-empty-card">
          <h2>Ваш кошик порожній</h2>
          <p>Додайте пристрої з каталогу NeuroEdge, щоб оформити замовлення.</p>
          <Link to="/catalog" className="checkout-btn-primary">
            Перейти до каталогу
          </Link>
        </div>
      </section>
    );
  }

  const handleOrderSubmit = (values, { setSubmitting }) => {
    const orderNumber = `NE-${Math.floor(100000 + Math.random() * 900000)}`;

    const orderSummary = {
      orderNumber,
      customerName: `${values.firstName.trim()} ${values.lastName.trim()}`,
      email: values.email.trim(),
      phone: values.phone.trim(),
      city: values.city.trim(),
      postOffice: Number(values.postOffice),
      paymentMethod:
        values.paymentMethod === "card"
          ? "Онлайн-оплата карткою"
          : "Оплата при отриманні (післяплата)",
      promoCode: appliedPromo,
      discountAmount,
      finalTotal,
      itemsCount: cartItems.reduce((acc, item) => acc + item.quantity, 0),
    };

    sessionStorage.removeItem(CHECKOUT_DRAFT_KEY);
    sessionStorage.removeItem(CHECKOUT_PROMO_KEY);
    dispatch(clearCart());
    setSubmitting(false);

    navigate("/success", {
      state: { order: orderSummary },
      replace: true,
    });
  };

  return (
    <section className="checkout-page">
      <div className="checkout-container">
        <div className="checkout-header">
          <Link to="/cart" className="checkout-back-link">
            ← Повернутися до кошика
          </Link>
          <h1 className="checkout-title">Оформлення замовлення</h1>
          <p className="checkout-subtitle">
            Заповніть контактні дані та параметри доставки для підтвердження покупки
          </p>
        </div>

        <div className="checkout-grid">
          {/* Ліва колонка: форма Formik + Yup */}
          <div className="checkout-form-card">
            <Formik
              initialValues={initialValues}
              validationSchema={checkoutValidationSchema}
              onSubmit={handleOrderSubmit}
            >
              {({ errors, touched, submitCount, isSubmitting }) => (
                <Form className="checkout-form" noValidate>
                  <FormDraftSaver />

                  <h2 className="checkout-section-heading">1. Контактні дані отримувача</h2>

                  <div className="checkout-row-2">
                    <div className="form-group">
                      <label htmlFor="firstName" className="form-label">
                        Ім&apos;я <span className="required-star">*</span>
                      </label>
                      <Field
                        id="firstName"
                        name="firstName"
                        type="text"
                        autoComplete="given-name"
                        placeholder="Олег"
                        className={`form-input ${
                          touched.firstName && errors.firstName ? "form-input--error" : ""
                        }`}
                      />
                      <FormErrorMessage
                        error={errors.firstName}
                        touched={touched.firstName}
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="lastName" className="form-label">
                        Прізвище <span className="required-star">*</span>
                      </label>
                      <Field
                        id="lastName"
                        name="lastName"
                        type="text"
                        autoComplete="family-name"
                        placeholder="Мищишин"
                        className={`form-input ${
                          touched.lastName && errors.lastName ? "form-input--error" : ""
                        }`}
                      />
                      <FormErrorMessage
                        error={errors.lastName}
                        touched={touched.lastName}
                      />
                    </div>
                  </div>

                  <div className="checkout-row-2">
                    <div className="form-group">
                      <label htmlFor="email" className="form-label">
                        Електронна пошта <span className="required-star">*</span>
                      </label>
                      <Field
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        placeholder="name@example.com"
                        className={`form-input ${
                          touched.email && errors.email ? "form-input--error" : ""
                        }`}
                      />
                      <FormErrorMessage error={errors.email} touched={touched.email} />
                    </div>

                    <div className="form-group">
                      <label htmlFor="phone" className="form-label">
                        Номер телефону <span className="required-star">*</span>
                      </label>
                      <Field
                        id="phone"
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        placeholder="+380671234567"
                        className={`form-input ${
                          touched.phone && errors.phone ? "form-input--error" : ""
                        }`}
                      />
                      <FormErrorMessage error={errors.phone} touched={touched.phone} />
                    </div>
                  </div>

                  <h2 className="checkout-section-heading">2. Доставка (Нова Пошта)</h2>

                  <div className="checkout-row-2">
                    <div className="form-group">
                      <label htmlFor="city" className="form-label">
                        Місто <span className="required-star">*</span>
                      </label>
                      <Field
                        id="city"
                        name="city"
                        type="text"
                        autoComplete="address-level2"
                        placeholder="Львів"
                        className={`form-input ${
                          touched.city && errors.city ? "form-input--error" : ""
                        }`}
                      />
                      <FormErrorMessage error={errors.city} touched={touched.city} />
                    </div>

                    <div className="form-group">
                      <label htmlFor="postOffice" className="form-label">
                        Номер відділення <span className="required-star">*</span>
                      </label>
                      <Field
                        id="postOffice"
                        name="postOffice"
                        type="number"
                        min="1"
                        autoComplete="off"
                        placeholder="15"
                        className={`form-input ${
                          touched.postOffice && errors.postOffice
                            ? "form-input--error"
                            : ""
                        }`}
                      />
                      <FormErrorMessage
                        error={errors.postOffice}
                        touched={touched.postOffice}
                      />
                    </div>
                  </div>

                  <h2 className="checkout-section-heading">3. Спосіб оплати</h2>

                  <div className="payment-options">
                    <label className="payment-option">
                      <Field type="radio" name="paymentMethod" value="card" />
                      <span>Онлайн-оплата карткою (Visa / Mastercard)</span>
                    </label>
                    <label className="payment-option">
                      <Field type="radio" name="paymentMethod" value="cod" />
                      <span>Оплата при отриманні у відділенні</span>
                    </label>
                  </div>
                  <FormErrorMessage
                    error={errors.paymentMethod}
                    touched={touched.paymentMethod}
                  />

                  <div className="form-group form-group--checkbox">
                    <label className="checkbox-label">
                      <Field type="checkbox" name="acceptTerms" />
                      <span>
                        Я погоджуюся з умовами публічної оферти та обробкою персональних
                        даних <span className="required-star">*</span>
                      </span>
                    </label>
                    <FormErrorMessage
                      error={errors.acceptTerms}
                      touched={touched.acceptTerms}
                    />
                  </div>

                  {/* Загальний блок помилок при спробі відправки */}
                  <FormErrorMessage
                    mode="summary"
                    errors={errors}
                    submitCount={submitCount}
                  />

                  <button
                    type="submit"
                    className="checkout-submit-btn"
                    disabled={isSubmitting}
                  >
                    {isSubmitting
                      ? "Оформлення..."
                      : `Підтвердити замовлення • ${finalTotal.toLocaleString("uk-UA")} UAH`}
                  </button>
                </Form>
              )}
            </Formik>
          </div>

          {/* Права колонка: склад замовлення та промокод */}
          <aside className="checkout-summary-card">
            <h2 className="checkout-section-heading">Ваше замовлення</h2>

            <div className="checkout-items-list">
              {cartItems.map((item) => (
                <div key={item.cartItemId} className="checkout-summary-item">
                  <div className="checkout-summary-item__info">
                    <span className="checkout-summary-item__name">
                      {item.title}
                    </span>
                    <span className="checkout-summary-item__qty">
                      {item.options?.color || "Obsidian Black"} •{" "}
                      {item.options?.connectivity || "BLE 5.2"} •{" "}
                      {item.quantity} шт.
                    </span>
                  </div>
                  <span className="checkout-summary-item__price">
                    {(item.price * item.quantity).toLocaleString("uk-UA")} UAH
                  </span>
                </div>
              ))}
            </div>

            {/* Промокод на сторінці оформлення */}
            <div className="checkout-promo-box">
              <label htmlFor="promoCodeInput" className="checkout-promo-label">
                Промокод на знижку
              </label>

              {!appliedPromo ? (
                <div className="checkout-promo-controls">
                  <input
                    id="promoCodeInput"
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Наприклад, IOT2025"
                    className="form-input checkout-promo-input"
                  />
                  <button
                    type="button"
                    onClick={handleApplyPromo}
                    className="checkout-promo-btn"
                  >
                    Застосувати
                  </button>
                </div>
              ) : (
                <div className="checkout-promo-applied">
                  <span>
                    Промокод <strong>{appliedPromo}</strong> (-20%) активовано
                  </span>
                  <button
                    type="button"
                    onClick={handleRemovePromo}
                    className="checkout-promo-remove"
                  >
                    Скасувати
                  </button>
                </div>
              )}

              {promoError && <p className="checkout-promo-error">{promoError}</p>}
            </div>

            <div className="checkout-totals">
              <div className="checkout-totals__row">
                <span>Вартість товарів:</span>
                <span>{subtotal.toLocaleString("uk-UA")} UAH</span>
              </div>

              {discountAmount > 0 && (
                <div className="checkout-totals__row checkout-totals__row--discount">
                  <span>Знижка за промокодом ({appliedPromo}):</span>
                  <span>-{discountAmount.toLocaleString("uk-UA")} UAH</span>
                </div>
              )}

              <div className="checkout-totals__row">
                <span>Доставка (Нова Пошта):</span>
                <span className="checkout-free-delivery">За тарифами перевізника</span>
              </div>

              <div className="checkout-totals__divider" />

              <div className="checkout-totals__row checkout-totals__row--final">
                <span>До сплати:</span>
                <span>{finalTotal.toLocaleString("uk-UA")} UAH</span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
};

export default Checkout;