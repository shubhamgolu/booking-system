import api from './api';

export const authService = {
  login: async (email, password) => {
    try {
      const formData = new URLSearchParams();
      formData.append('email', email);
      formData.append('password', password);
      formData.append('key_pass', '07ba959153fe7eec778361bf42079439');
      
      const response = await api.post('/api/v1/login', formData);
      
      if (response.data && response.data.data && response.data.data.success) {
        const tokenData = response.data.data.data?.token;
        const userData = response.data.data.data?.user;
        const token = tokenData?.token || tokenData;
        
        if (token) {
          localStorage.setItem('auth_token', token);
          localStorage.setItem('user', JSON.stringify(userData));
          return { success: true, data: { token, user: userData } };
        }
      }
      
      return { success: false, error: 'Invalid response' };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },
  
  logout: () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  }
};