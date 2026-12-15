const FIELD_LABELS = {
  name: "Ім'я",
  firstName: "Ім'я",
  lastName: "Прізвище",
  email: "Електронна пошта",
  password: "Пароль",
  confirmPassword: "Повторіть пароль",
  phone: "Номер телефону",
  city: "Місто доставки",
  postOffice: "Відділення Нової Пошти",
  paymentMethod: "Спосіб оплати",
  acceptTerms: "Згода з умовами",
};

const FormErrorMessage = ({ error, touched, errors, submitCount, mode = "field" }) => {
  if (mode === "summary") {
    if (!submitCount || !errors || Object.keys(errors).length === 0) {
      return null;
    }

    const errorEntries = Object.entries(errors);

    return (
      <div className="form-error-summary" role="alert">
        <div className="form-error-summary__title">
          Будь ласка, виправте помилки перед оформленням ({errorEntries.length}):
        </div>
        <ul className="form-error-summary__list">
          {errorEntries.map(([fieldKey, message]) => (
            <li key={fieldKey} className="form-error-summary__item">
              <strong>{FIELD_LABELS[fieldKey] || fieldKey}:</strong> {message}
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (!touched || !error) {
    return null;
  }

  return (
    <div className="field-error-message" role="alert">
      <span className="field-error-message__icon">!</span>
      <span>{error}</span>
    </div>
  );
};

export default FormErrorMessage;