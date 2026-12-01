import {
  ADD_TO_CART,
  REMOVE_FROM_CART,
  INCREMENT_QUANTITY,
  DECREMENT_QUANTITY,
  CLEAR_CART,
} from './actions';

const loadCartFromStorage = () => {
  try {
    const saved = localStorage.getItem('neuroedge_cart');
    return saved ? JSON.parse(saved) : [];
  } catch (error) {
    console.error('Помилка читання кошика з localStorage:', error);
    return [];
  }
};

const initialState = {
  items: loadCartFromStorage(),
};

const cartReducer = (state = initialState, action) => {
  switch (action.type) {
    case ADD_TO_CART: {
      const { product, options } = action.payload;
      const color = options.color || 'Obsidian Black';
      const connectivity = options.connectivity || 'BLE 5.2';
      const cartItemId = `${product.id}_${color}_${connectivity}`;

      // Якщо цей варіант товару вже є у кошику, видаляємо його (Toggle-логіка)
      const existingIndex = state.items.findIndex(
        (item) => item.cartItemId === cartItemId
      );

      if (existingIndex !== -1) {
        return {
          ...state,
          items: state.items.filter((item) => item.cartItemId !== cartItemId),
        };
      }

      // Розрахунок додаткової вартості за Wi-Fi
      const priceOffset = connectivity === 'BLE + Wi-Fi Direct' ? 500 : 0;
      const finalPrice = product.price + priceOffset;

      const newItem = {
        cartItemId,
        id: product.id,
        title: product.title,
        price: finalPrice,
        image: options.image || product.image,
        category: product.category,
        options: { color, connectivity },
        quantity: 1,
      };

      return { ...state, items: [...state.items, newItem] };
    }

    case INCREMENT_QUANTITY: {
      return {
        ...state,
        items: state.items.map((item) =>
          item.cartItemId === action.payload
            ? { ...item, quantity: item.quantity + 1 }
            : item
        ),
      };
    }

    case DECREMENT_QUANTITY: {
      return {
        ...state,
        items: state.items
          .map((item) =>
            item.cartItemId === action.payload
              ? { ...item, quantity: item.quantity - 1 }
              : item
          )
          .filter((item) => item.quantity > 0),
      };
    }

    case REMOVE_FROM_CART: {
      return {
        ...state,
        items: state.items.filter(
          (item) => item.cartItemId !== action.payload
        ),
      };
    }

    case CLEAR_CART: {
      return { ...state, items: [] };
    }

    default:
      return state;
  }
};

export default cartReducer;