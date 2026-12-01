import { configureStore } from '@reduxjs/toolkit';
import cartReducer from './reducers';

const store = configureStore({
  reducer: cartReducer,
});

store.subscribe(() => {
  try {
    const { items } = store.getState();
    localStorage.setItem('neuroedge_cart', JSON.stringify(items));
  } catch (error) {
    console.error('Помилка збереження кошика в localStorage:', error);
  }
});

export default store;