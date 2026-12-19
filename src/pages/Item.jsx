import { useState, useEffect } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProductById } from '../api/productsApi';
import { addToCart, removeFromCart } from '../redux/actions';
import Loader from '../components/Loader';
import '../css/Item.css';

const CONNECTIVITY_OPTIONS = [
  {
    id: 'BLE 5.2',
    tooltip: 'BLE 5.2 — енергоефективний, для смартфона (без доплат)',
    hasWifi: false,
    priceOffset: 0
  },
  {
    id: 'BLE + Wi-Fi Direct',
    tooltip: 'BLE + Wi-Fi Direct — потокова передача на ПК без затримок (+500 UAH)',
    hasWifi: true,
    priceOffset: 500
  },
];

const BluetoothIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6.5 6.5 17.5 17.5 12 23 12 1 17.5 6.5 6.5 17.5" />
  </svg>
);

const WifiIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12.55a11 11 0 0 1 14.08 0" />
    <path d="M1.42 9a16 16 0 0 1 21.16 0" />
    <path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
    <line x1="12" y1="20" x2="12.01" y2="20" />
  </svg>
);

const Item = () => {
  const { id } = useParams();
  const location = useLocation();
  const dispatch = useDispatch();
  const cartItems = useSelector((state) => state.items);

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorType, setErrorType] = useState(null); // 'notFound' | 'network' | null
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [selectedConnectivity, setSelectedConnectivity] = useState(
    CONNECTIVITY_OPTIONS[0].id
  );

  useEffect(() => {
    let isActive = true;
    setLoading(true);
    setErrorType(null);

    fetchProductById(id)
      .then((data) => {
        if (!isActive) return;
        setProduct(data);
        const variants = data.variants?.length
          ? data.variants
          : [{ name: 'Obsidian Black', hex: '#18181b', image: data.image, inStock: data.inStock !== false }];

        const passedColor = location.state?.selectedColor;
        const initialVariant =
          variants.find((v) => v.name === passedColor) ||
          variants.find((v) => data.inStock !== false && v.inStock) ||
          variants[0];

        setSelectedVariant(initialVariant);
      })
      .catch((err) => {
        console.error('Помилка завантаження товару:', err);
        if (!isActive) return;
        setProduct(null);
        setSelectedVariant(null);
        // 404 — товару немає, інакше — проблема з мережею/сервером
        setErrorType(err.response?.status === 404 ? 'notFound' : 'network');
      })
      .finally(() => {
        if (isActive) setLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, [id, location.state]);

  if (loading) {
    return <Loader />;
  }

  if (errorType === 'network') {
    return (
      <h2 style={{ textAlign: 'center', padding: '100px', color: 'var(--text)' }}>
        Не вдалося завантажити товар. Перевірте, чи запущено сервер.
      </h2>
    );
  }

  if (!product || !selectedVariant) {
    return <h2 style={{ textAlign: 'center', padding: '100px', color: 'var(--text)' }}>Товар не знайдено</h2>;
  }

  const variants = product.variants?.length ? product.variants : [selectedVariant];
  const isAvailable = product.inStock !== false && selectedVariant.inStock;

  const currentOption = CONNECTIVITY_OPTIONS.find(
    (option) => option.id === selectedConnectivity
  );
  const currentPrice = product.price + currentOption.priceOffset;

  const currentCartItemId = `${product.id}_${selectedVariant.name}_${selectedConnectivity}`;
  const isInCart = cartItems.some((item) => item.cartItemId === currentCartItemId);

  const handleCartToggle = () => {
    if (!isAvailable) return;

    if (isInCart) {
      dispatch(removeFromCart(currentCartItemId));
    } else {
      dispatch(
        addToCart(product, {
          color: selectedVariant.name,
          connectivity: selectedConnectivity,
          priceOffset: currentOption.priceOffset,
          image: selectedVariant.image,
        })
      );
    }
  };

  return (
    <div className="item-page">
      <Link to="/catalog" className="item-back-link">
        ← Повернутися до каталогу
      </Link>

      <div className="item-grid">
        <div className="item-image-box">
          <img
            src={selectedVariant.image || product.image}
            alt={product.title}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = product.image;
            }}
            style={{
              filter: !isAvailable ? 'grayscale(0.6) opacity(0.75)' : 'none',
            }}
          />
        </div>

        <div>
          <span className="item-category-badge">{product.category}</span>
          <h1 className="item-title">{product.title}</h1>
          <p className="item-description">{product.description}</p>

          <div className="item-option-group">
            <div className="item-option-label">
              Колір корпусу: <strong>{selectedVariant.name}</strong>
              {!isAvailable && <span className="item-out-note">(Немає в наявності)</span>}
            </div>
            <div className="color-swatches">
              {variants.map((variant) => {
                const variantAvailable = product.inStock !== false && variant.inStock;
                const isActive = selectedVariant.name === variant.name;

                return (
                  <button
                    key={variant.name}
                    type="button"
                    title={variant.name}
                    className={`color-swatch ${isActive ? 'active' : ''} ${!variantAvailable ? 'out-of-stock' : ''}`}
                    style={{ backgroundColor: variant.hex, width: '28px', height: '28px' }}
                    onClick={() => setSelectedVariant(variant)}
                  />
                );
              })}
            </div>
          </div>

          <div className="item-option-group">
            <div className="item-option-label">
              Модуль зв'язку: <strong>{selectedConnectivity}</strong>
            </div>
            <div className="connectivity-options">
              {CONNECTIVITY_OPTIONS.map((option) => {
                const isActive = selectedConnectivity === option.id;

                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-label={option.tooltip}
                    data-tooltip={option.tooltip}
                    className={`connectivity-btn ${isActive ? 'active' : ''}`}
                    onClick={() => setSelectedConnectivity(option.id)}
                  >
                    <BluetoothIcon />
                    {option.hasWifi && (
                      <>
                        <span className="connectivity-plus">+</span>
                        <WifiIcon />
                      </>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="item-price">{currentPrice} UAH</div>

          <button
            type="button"
            disabled={!isAvailable}
            onClick={handleCartToggle}
            className={`card-buy-btn ${!isAvailable ? 'disabled' : ''} ${isInCart ? 'added' : ''}`}
            style={{ minWidth: '230px', height: '48px', fontSize: '18px' }}
          >
            {!isAvailable ? 'Немає в наявності' : isInCart ? '✓ Додано в кошик' : 'Купити'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Item;