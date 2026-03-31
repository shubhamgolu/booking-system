import api from './api';

export const authService = {
  login: async (email, password) => {
    console.log('Auth: Login called');
    
    try {
      const response = await api.post('/api/v1/login', {
        email: email,
        password: password,
        key_pass: '07ba959153fe7eec778361bf42079439'
      });
      
      console.log('Auth: Response received', response.data);
      
      // Parse the response structure
      if (response.data && response.data.data && response.data.data.success === true) {
        const responseData = response.data.data;
        const tokenData = responseData.data?.token;
        const userData = responseData.data?.user;
        
        const token = tokenData?.token || tokenData;
        
        if (token) {
          // Store token in localStorage
          localStorage.setItem('auth_token', token);
          
          // Also set cookie for middleware
          document.cookie = `auth_token=${token}; path=/; max-age=604800`; // 7 days
          
          const user = {
            id: userData?.id,
            name: userData?.name || 'User',
            email: userData?.email,
            role: userData?.role?.[0],
            outlet_name: userData?.outlet_name,
            gender: userData?.gender
          };
          localStorage.setItem('user', JSON.stringify(user));
          
          console.log('Auth: Token and user stored successfully');
          console.log('Auth: Token stored:', token.substring(0, 30) + '...');
          
          return { 
            success: true, 
            data: { token, user }
          };
        }
      }
      
      console.log('Auth: Invalid response structure');
      return { 
        success: false, 
        error: 'Invalid response from server' 
      };
      
    } catch (error) {
      console.error('Auth: Login error', error);
      return { 
        success: false, 
        error: error.message || 'Network error occurred' 
      };
    }
  },
  
  logout: () => {
    console.log('Auth: Logging out');
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
    document.cookie = 'auth_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
    window.location.href = '/login';
  },
  
  getToken: () => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('auth_token');
    }
    return null;
  },
  
  getUser: () => {
    if (typeof window !== 'undefined') {
      const userStr = localStorage.getItem('user');
      return userStr ? JSON.parse(userStr) : null;
    }
    return null;
  },
  
  isAuthenticated: () => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('auth_token');
      return !!token;
    }
    return false;
  }
};