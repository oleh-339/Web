import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { clearAuthUser, getAuthEmail } from '../utils/auth';
import '../css/Header.css';

const Header = () => {
  const navigate = useNavigate();
  const cartItems = useSelector((state) => state.items);
  const userEmail = getAuthEmail();

  const totalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToAbout = (e) => {
    e.preventDefault();
    navigate('/');
    setTimeout(() => document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' }), 50);
  };

  const goToCart = () => {
    scrollToTop();
    navigate('/cart');
  };

  const handleLogout = () => {
    clearAuthUser();
    navigate('/login', { replace: true });
  };

  return (
    <header className="header">
      <Link to="/" onClick={scrollToTop} className="logo-link">
        <div className="logo-wrapper">
          <img
            src="/images/logo.png"
            alt="NeuroEdge Logo"
            className="logo-img"
            onError={(e) => { e.target.style.display = 'none'; }}
          />
        </div>
      </Link>

      <nav className="nav">
        <Link to="/" onClick={scrollToTop}>Головна</Link>
        <Link to="/catalog" onClick={scrollToTop}>Каталог</Link>
        <Link to="/#about" onClick={scrollToAbout}>Про нас</Link>
      </nav>

      <div className="header-actions">
        {userEmail && <span className="header-user-email">{userEmail}</span>}

        <button className="cart-btn" onClick={goToCart}>
          🛒 Кошик ({totalCount})
        </button>

        <button type="button" className="logout-btn" onClick={handleLogout}>
          Вийти
        </button>
      </div>
    </header>
  );
};

export default Header;