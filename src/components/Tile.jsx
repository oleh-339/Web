import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart, removeFromCart } from '../redux/actions';
import PrimaryButton from './PrimaryButton';
import '../css/TileSection.css';

const DEFAULT_CONNECTIVITY = 'BLE 5.2';

const Tile = ({ product }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const cartItems = useSelector((state) => state.items);

  const variants = product.variants?.length
    ? product.variants
    : [{ name: 'Obsidian Black', hex: '#18181b', image: product.image, inStock: product.inStock !== false }];

  const defaultVariant =
    variants.find((v) => product.inStock !== false && v.inStock) || variants[0];

  const [selectedVariant, setSelectedVariant] = useState(defaultVariant);

  const isAvailable = product.inStock !== false && selectedVariant.inStock;

  const currentCartItemId = `${product.id}_${selectedVariant.name}_${DEFAULT_CONNECTIVITY}`;
  const isInCart = cartItems.some((item) => item.cartItemId === currentCartItemId);

  const handleCardClick = () => {
    navigate(`/catalog/${product.id}`, {
      state: { selectedColor: selectedVariant.name },
    });
  };

  const handleColorSelect = (e, variant) => {
    e.stopPropagation();
    setSelectedVariant(variant);
  };

  const handleCartToggle = (e) => {
    e.stopPropagation();
    if (!isAvailable) return;

    if (isInCart) {
      dispatch(removeFromCart(currentCartItemId));
    } else {
      dispatch(
        addToCart(product, {
          color: selectedVariant.name,
          connectivity: DEFAULT_CONNECTIVITY,
          image: selectedVariant.image,
        })
      );
    }
  };

  return (
    <div
      className={`product-card ${product.inStock === false ? 'card-out-of-stock' : ''}`}
      onClick={handleCardClick}
    >
      <div className="product-img-wrapper">
        <img
          src={selectedVariant.image || product.image}
          alt={`${product.title} — ${selectedVariant.name}`}
          className="product-img"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = product.image;
          }}
        />
        <span className="product-badge">{product.category}</span>
      </div>

      <div className="product-info">
        <div className="color-swatches" onClick={(e) => e.stopPropagation()}>
          {variants.map((variant) => {
            const variantAvailable = product.inStock !== false && variant.inStock;
            const isActive = selectedVariant.name === variant.name;

            return (
              <button
                key={variant.name}
                type="button"
                title={`${variant.name}${!variantAvailable ? ' (Немає в наявності)' : ''}`}
                aria-label={variant.name}
                className={`color-swatch ${isActive ? 'active' : ''} ${!variantAvailable ? 'out-of-stock' : ''}`}
                style={{ backgroundColor: variant.hex }}
                onClick={(e) => handleColorSelect(e, variant)}
              />
            );
          })}
        </div>

        <h3 className="product-title">{product.title}</h3>
        <p className="product-desc">{product.description}</p>

        <div className="product-footer">
          <div className="price-tag">
            <small>Ціна</small>
            <span>{product.price} UAH</span>
          </div>

          <PrimaryButton
            disabled={!isAvailable}
            onClick={handleCartToggle}
            className={`card-buy-btn ${!isAvailable ? 'disabled' : ''} ${isInCart ? 'added' : ''}`}
          >
            {!isAvailable ? 'Немає в наявності' : isInCart ? '✓ Додано в кошик' : 'Купити'}
          </PrimaryButton>
        </div>
      </div>
    </div>
  );
};

export default Tile;