import axios from 'axios';
import { API_BASE_URL } from './config';

export const fetchProducts = async (category = 'All', search = '') => {
  const response = await axios.get(`${API_BASE_URL}/products`, {
    params: { category, search }
  });
  return response.data;
};

export const fetchProductById = async (id) => {
  const response = await axios.get(`${API_BASE_URL}/products/${id}`);
  return response.data;
};
