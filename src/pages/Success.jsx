import { Link, useLocation, Navigate } from "react-router-dom";
import "../css/Success.css";

const Success = () => {
  const location = useLocation();
  const order = location.state?.order;

  if (!order) {
    return <Navigate to="/catalog" replace />;
  }

  return (
    <section className="success-page">
      <div className="success-card">
        <div className="success-badge">✓</div>

        <h1 className="success-title">Замовлення успішно оформлено!</h1>
        <p className="success-subtitle">
          Дякуємо за довіру до <strong>NeuroEdge</strong>. Наш менеджер зв&apos;яжеться з вами
          найближчим часом для підтвердження відправки.
        </p>

        <div className="success-details">
          <div className="success-details__row">
            <span>Номер замовлення:</span>
            <strong className="success-highlight">{order.orderNumber}</strong>
          </div>
          <div className="success-details__row">
            <span>Отримувач:</span>
            <strong>{order.customerName}</strong>
          </div>
          <div className="success-details__row">
            <span>Телефон:</span>
            <strong>{order.phone}</strong>
          </div>
          <div className="success-details__row">
            <span>Доставка:</span>
            <strong>
              м. {order.city}, Нова Пошта №{order.postOffice}
            </strong>
          </div>
          <div className="success-details__row">
            <span>Оплата:</span>
            <strong>{order.paymentMethod}</strong>
          </div>
          {order.promoCode && (
            <div className="success-details__row">
              <span>Застосований промокод:</span>
              <strong className="success-highlight">
                {order.promoCode} (-{order.discountAmount.toLocaleString("uk-UA")} UAH)
              </strong>
            </div>
          )}
          <div className="success-details__row success-details__row--total">
            <span>Сума до сплати:</span>
            <strong className="success-highlight">
              {order.finalTotal.toLocaleString("uk-UA")} UAH
            </strong>
          </div>
        </div>

        <div className="success-actions">
          <Link to="/catalog" className="success-btn-primary">
            Повернутися до каталогу
          </Link>
          <Link to="/" className="success-btn-secondary">
            На головну
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Success;