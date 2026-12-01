import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import {
  incrementQuantity,
  decrementQuantity,
  removeFromCart,
  clearCart,
} from "../redux/actions";
import "../css/Cart.css";

const Cart = () => {
  const cartItems = useSelector((state) => state.items);
  const dispatch = useDispatch();

  const [promoInput, setPromoInput] = useState("");
  const [discountApplied, setDiscountApplied] = useState(false);

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const totalQuantity = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const discountAmount = discountApplied ? Math.round(subtotal * 0.2) : 0;
  const finalTotal = subtotal - discountAmount;

  const handleApplyPromo = (e) => {
    e.preventDefault();
    if (promoInput.trim().toUpperCase() === "IOT2025") {
      setDiscountApplied(true);
    } else {
      alert("Невірний промокод");
    }
  };

  if (cartItems.length === 0) {
    return (
      <section className="cart-page cart-empty">
        <div className="cart-empty-box">
          <h2>Ваш кошик порожній</h2>
          <p>Оберіть спортивні датчики або девкіти NeuroEdge у каталозі.</p>
          <Link to="/catalog" className="buy-btn cart-back-btn">
            Перейти до каталогу
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="cart-page">
      <div className="cart-header">
        <h1 className="cart-title">Кошик замовлення</h1>
        <button
          className="cart-clear-btn"
          onClick={() => dispatch(clearCart())}
        >
          Очистити кошик
        </button>
      </div>

      <div className="cart-layout">
        <div className="cart-items-list">
          {cartItems.map((item) => (
            <div className="cart-item-card" key={item.cartItemId}>
              <img
                src={item.image}
                alt={item.title}
                className="cart-item-img"
              />

              <div className="cart-item-details">
                <span className="cart-item-category">{item.category}</span>
                <Link to={`/catalog/${item.id}`} className="cart-item-title">
                  {item.title}
                </Link>
                <div className="cart-item-options">
                  <span>
                    Колір:{" "}
                    <strong>{item.options?.color || "Obsidian Black"}</strong>
                  </span>
                  <span>
                    Модуль зв'язку:{" "}
                    <strong>
                      {item.options?.connectivity ||
                        item.options?.kit ||
                        "BLE 5.2"}
                    </strong>
                  </span>
                </div>
              </div>

              <div className="cart-item-controls">
                <button
                  className="qty-btn"
                  onClick={() => dispatch(decrementQuantity(item.cartItemId))}
                  aria-label="Зменшити кількість"
                >
                  −
                </button>
                <span className="qty-value">{item.quantity}</span>
                <button
                  className="qty-btn"
                  onClick={() => dispatch(incrementQuantity(item.cartItemId))}
                  aria-label="Збільшити кількість"
                >
                  +
                </button>
              </div>

              <div className="cart-item-price">
                <span>{item.price * item.quantity} UAH</span>
                <small>{item.price} UAH / шт.</small>
              </div>

              <button
                className="cart-remove-btn"
                onClick={() => dispatch(removeFromCart(item.cartItemId))}
                title="Видалити позицію"
              >
                ✕
              </button>
            </div>
          ))}
        </div>

        <aside className="cart-summary">
          <h3>Разом до сплати</h3>

          <div className="summary-row">
            <span>Товарів у кошику:</span>
            <span>{totalQuantity} шт.</span>
          </div>

          <div className="summary-row">
            <span>Вартість товарів:</span>
            <span>{subtotal} UAH</span>
          </div>

          {discountApplied && (
            <div className="summary-row discount-row">
              <span>Знижка (IOT2025 -20%):</span>
              <span>−{discountAmount} UAH</span>
            </div>
          )}

          <form className="promo-form" onSubmit={handleApplyPromo}>
            <input
              type="text"
              placeholder="Промокод"
              value={promoInput}
              onChange={(e) => setPromoInput(e.target.value)}
              disabled={discountApplied}
            />
            <button type="submit" disabled={discountApplied}>
              {discountApplied ? "✓" : "OK"}
            </button>
          </form>

          <div className="summary-total">
            <span>До сплати:</span>
            <span>{finalTotal} UAH</span>
          </div>

          <button
            className="buy-btn checkout-btn"
            onClick={() => alert("Перехід до оформлення замовлення!")}
          >
            Оформити замовлення
          </button>

          <Link to="/catalog" className="continue-shopping-link">
            ⭠ Продовжити покупки
          </Link>
        </aside>
      </div>
    </section>
  );
};

export default Cart;
