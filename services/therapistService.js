import api from './api';

export const therapistService = {
  getTherapists: async (params = {}) => {
    try {
      const defaultParams = {
        availability: params.availability || 1,
        outlet: params.outlet || 1,
        service_at: params.service_at || getCurrentDateTime(),
        services: params.services || 1,
        status: 1,
        pagination: 0,
        panel: 'outlet',
        outlet_type: 2,
        leave: 0,
        _t: Date.now(),
        ...params
      };
      
      const queryString = new URLSearchParams(defaultParams).toString();
      const url = `/api/v1/therapists?${queryString}`;
      console.log('🌐 Fetching therapists from:', url);
      
      const response = await api.get(url);
      
      console.log('📦 Therapists API Response Status:', response.status);
      console.log('📦 Full Response:', JSON.stringify(response.data, null, 2));
      
      // Your API response structure: { data: { success: true, data: { list: { staffs: [...] } } } }
      let therapistsList = [];
      
      // Check different possible paths
      if (response.data?.data?.data?.list?.staffs) {
        therapistsList = response.data.data.data.list.staffs;
        console.log('✅ Found in data.data.data.list.staffs:', therapistsList.length);
      }
      else if (response.data?.data?.list?.staffs) {
        therapistsList = response.data.data.list.staffs;
        console.log('✅ Found in data.data.list.staffs:', therapistsList.length);
      }
      else if (response.data?.data?.staffs) {
        therapistsList = response.data.data.staffs;
        console.log('✅ Found in data.data.staffs:', therapistsList.length);
      }
      else if (response.data?.list?.staffs) {
        therapistsList = response.data.list.staffs;
        console.log('✅ Found in data.list.staffs:', therapistsList.length);
      }
      else if (response.data?.staffs) {
        therapistsList = response.data.staffs;
        console.log('✅ Found in data.staffs:', therapistsList.length);
      }
      else if (response.data?.data?.data) {
        // If data is directly in data.data.data
        const innerData = response.data.data.data;
        if (innerData.list?.staffs) {
          therapistsList = innerData.list.staffs;
          console.log('✅ Found in data.data.data.list.staffs:', therapistsList.length);
        } else if (innerData.staffs) {
          therapistsList = innerData.staffs;
          console.log('✅ Found in data.data.data.staffs:', therapistsList.length);
        } else if (Array.isArray(innerData)) {
          therapistsList = innerData;
          console.log('✅ Found as array in data.data.data:', therapistsList.length);
        }
      }
      else if (Array.isArray(response.data)) {
        therapistsList = response.data;
        console.log('✅ Found as array:', therapistsList.length);
      }
      else if (response.data?.data && Array.isArray(response.data.data)) {
        therapistsList = response.data.data;
        console.log('✅ Found in data.data array:', therapistsList.length);
      }
      
      if (therapistsList.length === 0) {
        console.error('❌ No therapists found in response');
        console.log('Response structure:', JSON.stringify(response.data, null, 2));
        return { success: false, error: 'No therapists found', data: [] };
      }
      
      // Map therapists
      const mappedTherapists = therapistsList.map(therapist => ({
        id: therapist.id || therapist.therapist_id,
        name: therapist.alias || therapist.name || `Therapist ${therapist.id}`,
        alias: therapist.alias,
        gender: therapist.gender || 'male',
        code: therapist.code,
        is_available: therapist.is_available === true || therapist.is_available === 1,
      }));
      
      console.log('✅ Mapped therapists:', mappedTherapists.length);
      return { success: true, data: mappedTherapists };
      
    } catch (error) {
      console.error('❌ Get therapists error:', error);
      return { success: false, error: error.message, data: [] };
    }
  }
};

function getCurrentDateTime() {
  const now = new Date();
  const day = String(now.getDate()).padStart(2, '0');
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const year = now.getFullYear();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return `${day}-${month}-${year} ${hours}:${minutes}:00`;
}