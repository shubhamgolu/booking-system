import api from './api';

export const userService = {
  // Get all users (using wide date range)
  getAllUsers: async (params = {}) => {
    try {
      // Use a very wide date range to get all users
      // From 2020-01-01 to 2030-12-31
      const startDate = '01-01-2020';
      const endDate = '31-12-2030';
      
      const defaultParams = {
        pagination: 1,
        daterange: `${startDate} / ${endDate}`,
        per_page: 1000,
        ...params
      };
      
      const queryString = new URLSearchParams(defaultParams).toString();
      const response = await api.get(`/api/v1/users?${queryString}`);
      
      console.log('📦 All users API response:', response.data);
      
      let usersList = [];
      if (response.data?.data?.list?.users) {
        usersList = response.data.data.list.users;
        console.log('✅ Found users in data.data.list.users:', usersList.length);
      } else if (response.data?.data?.users) {
        usersList = response.data.data.users;
        console.log('✅ Found users in data.data.users:', usersList.length);
      } else if (response.data?.list?.users) {
        usersList = response.data.list.users;
        console.log('✅ Found users in data.list.users:', usersList.length);
      } else if (response.data?.users) {
        usersList = response.data.users;
        console.log('✅ Found users in data.users:', usersList.length);
      }
      
      if (!Array.isArray(usersList)) {
        return { success: true, data: [] };
      }
      
      const mappedUsers = usersList.map(user => ({
        id: user.id,
        name: user.name || '',
        fullName: `${user.name} ${user.lastname || ''}`.trim(),
        email: user.email || '',
        contact_number: user.contact_number || '',
        gender: user.gender || 'male',
        status: user.status,
        created_at: user.created_at
      }));
      
      console.log('✅ Total users loaded:', mappedUsers.length);
      
      return { success: true, data: mappedUsers };
      
    } catch (error) {
      console.error('❌ Get all users error:', error);
      return { success: false, error: error.message, data: [] };
    }
  },
  
  // Search users by name or phone
  searchUsers: async (searchText) => {
    try {
      // Use wide date range for search as well
      const startDate = '01-01-2020';
      const endDate = '31-12-2030';
      
      const params = {
        pagination: 1,
        daterange: `${startDate} / ${endDate}`,
        per_page: 1000,
        search_text: searchText
      };
      
      const queryString = new URLSearchParams(params).toString();
      const response = await api.get(`/api/v1/users?${queryString}`);
      
      let usersList = [];
      if (response.data?.data?.list?.users) {
        usersList = response.data.data.list.users;
      } else if (response.data?.data?.users) {
        usersList = response.data.data.users;
      } else if (response.data?.list?.users) {
        usersList = response.data.list.users;
      }
      
      const mappedUsers = usersList.map(user => ({
        id: user.id,
        name: user.name || '',
        contact_number: user.contact_number || ''
      }));
      
      return { success: true, data: mappedUsers };
      
    } catch (error) {
      return { success: false, error: error.message, data: [] };
    }
  },
  
  // Get single user
  getUser: async (userId) => {
    try {
      const response = await api.get(`/api/v1/users/${userId}`);
      
      let userData = null;
      if (response.data?.data?.data) {
        userData = response.data.data.data;
      } else if (response.data?.data) {
        userData = response.data.data;
      }
      
      return { success: true, data: userData };
      
    } catch (error) {
      return { success: false, error: error.message };
    }
  },
  
  // Create new user/client
  createUser: async (userData) => {
    try {
      const formData = new URLSearchParams();
      formData.append('name', userData.name);
      formData.append('lastname', userData.lastname || '');
      formData.append('email', userData.email || `${userData.name.toLowerCase().replace(/\s/g, '')}@temp.com`);
      formData.append('contact_number', userData.contact_number);
      formData.append('gender', userData.gender || 'male');
      formData.append('status', '1');
      formData.append('membership', userData.membership || '0');
      
      const response = await api.post('/api/v1/users/create', formData);
      
      console.log('📦 Create user response:', response.data);
      
      if (response.data?.success || response.data?.data?.success || response.status === 200) {
        let newUserId = null;
        if (response.data?.data?.data?.id) {
          newUserId = response.data.data.data.id;
        } else if (response.data?.data?.id) {
          newUserId = response.data.data.id;
        }
        
        return { 
          success: true, 
          data: {
            id: newUserId,
            name: userData.name,
            contact_number: userData.contact_number
          } 
        };
      }
      
      return { success: false, error: response.data?.message };
      
    } catch (error) {
      console.error('❌ Create user error:', error);
      return { success: false, error: error.message };
    }
  }
};