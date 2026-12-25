import { useState, useEffect } from 'react';
import api from '../api/axiosConfig';

const useMenu = () => {
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const { data } = await api.get('/menu');
        if (!Array.isArray(data)) {
          throw new Error('INVALID_MENU_RESPONSE');
        }
        setMenu(data);
      } catch (err) {
        if (
          err.message === 'INVALID_MENU_RESPONSE' ||
          err.code === 'INVALID_API_RESPONSE'
        ) {
          setError('Unable to load menu data from the API (received HTML instead of JSON). Make sure the backend server is running on port 3000.');
        } else if (err.code === 'ECONNABORTED') {
          setError('Request timed out. Please try again later.');
        } else if (!err.response) {
          setError('Cannot reach the server. Please check your internet connection.');
        } else {
          setError('Something went wrong while fetching the menu. Please try again later.');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchMenu();
  }, []);

  return { menu, loading, error };
};

export default useMenu;