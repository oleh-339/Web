import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './pages/Home';
import Catalog from './pages/Catalog';
import Item from './pages/Item';
import Cart from './pages/Cart';
import './App.css';

function App() {
  return (
    <Router>
      <div className="app-container">
        <div className="snow-container" aria-hidden="true">
          <span className="snowflake">❄</span>
          <span className="snowflake">❅</span>
          <span className="snowflake">❄</span>
          <span className="snowflake">❅</span>
          <span className="snowflake">❄</span>
          <span className="snowflake">❅</span>
          <span className="snowflake">❄</span>
          <span className="snowflake">❅</span>
          <span className="snowflake">❄</span>
          <span className="snowflake">❅</span>
          <span className="snowflake">❄</span>
          <span className="snowflake">❅</span>
          <span className="snowdrift" />
        </div>

        <Header />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/catalog" element={<Catalog />} />
            <Route path="/catalog/:id" element={<Item />} />
            <Route path="/cart" element={<Cart />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}

export default App;