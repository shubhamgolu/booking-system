import api from './api';

export const serviceCategoryService = {
  // Get services list
  getServices: async (params = {}) => {
    try {
      const defaultParams = {
        outlet_type: params.outlet_type || 2,
        outlet: params.outlet || 1,
        pagination: 0,
        panel: 'outlet',
        ...params
      };
      
      const queryString = new URLSearchParams(defaultParams).toString();
      const response = await api.get(`/api/v1/service-category?${queryString}`);
      return { success: true, data: response.data };
    } catch (error) {
      return { success: false, error: error.response?.data || error.message };
    }
  }
};