import { create } from 'zustand';

const useAuthStore = create((set) => ({
  user: null,
  isAuthenticated: false,
  
  setUser: (user) => {
    console.log('AuthStore: Setting user', user); // Debug log
    set({ 
      user: user, 
      isAuthenticated: true 
    });
  },
  
  logout: () => {
    console.log('AuthStore: Logging out'); // Debug log
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
    set({ user: null, isAuthenticated: false });
  }
}));

export default useAuthStore;