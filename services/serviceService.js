import api from './api';

export const serviceService = {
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
      const url = `/api/v1/service-category?${queryString}`;
      console.log('🌐 Fetching services from:', url);
      
      const response = await api.get(url);
      
      console.log('📦 Full Response:', JSON.stringify(response.data, null, 2));
      
      // Your API structure: response.data.data.list.category
      // But also check other possible structures
      let categories = [];
      
      // Try all possible paths
      if (response.data?.data?.list?.category) {
        categories = response.data.data.list.category;
        console.log('✅ Found in data.data.list.category');
      } 
      else if (response.data?.data?.category) {
        categories = response.data.data.category;
        console.log('✅ Found in data.data.category');
      }
      else if (response.data?.category) {
        categories = response.data.category;
        console.log('✅ Found in data.category');
      }
      else if (response.data?.data?.data?.list?.category) {
        categories = response.data.data.data.list.category;
        console.log('✅ Found in data.data.data.list.category');
      }
      else if (response.data?.list?.category) {
        categories = response.data.list.category;
        console.log('✅ Found in data.list.category');
      }
      
      // If still no categories, check if response has data property
      if (categories.length === 0 && response.data?.data) {
        console.log('Checking data object keys:', Object.keys(response.data.data));
        // Try to find any array in the response
        for (const key of Object.keys(response.data.data)) {
          if (Array.isArray(response.data.data[key])) {
            categories = response.data.data[key];
            console.log(`✅ Found array in data.${key}`);
            break;
          }
        }
      }
      
      if (!categories || categories.length === 0) {
        console.error('❌ No categories found in API response');
        console.log('Response structure:', JSON.stringify(response.data, null, 2));
        return { success: false, error: 'No services found', data: [] };
      }
      
      console.log('✅ Categories found:', categories.length);
      
      // Extract all services from all categories
      const allServices = [];
      
      categories.forEach(category => {
        if (category.services && Array.isArray(category.services)) {
          category.services.forEach(service => {
            allServices.push({
              id: service.id,
              name: service.name,
              category_id: category.id,
              category_name: category.name,
              duration: parseInt(service.duration),
              price: parseFloat(service.price),
              member_price: parseFloat(service.member_price),
              description: service.description || '',
              image: service.image
            });
          });
        }
      });
      
      console.log('✅ Total services extracted:', allServices.length);
      
      if (allServices.length === 0) {
        console.error('❌ No services extracted from categories');
        return { success: false, error: 'No services found', data: [] };
      }
      
      console.log('📋 First 5 services:', allServices.slice(0, 5).map(s => `${s.name} (${s.duration} min) - $${s.price}`));
      
      return { success: true, data: allServices };
      
    } catch (error) {
      console.error('❌ Get services error:', error);
      return { success: false, error: error.message, data: [] };
    }
  }
};