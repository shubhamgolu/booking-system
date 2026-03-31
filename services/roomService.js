import api from './api';

export const roomService = {
  getRooms: async (outletId = 1, date = null, duration = 60) => {
    try {
      const formattedDate = date ? formatDateForApi(date) : getFormattedDateForApi(new Date());
      
      const params = {
        date: formattedDate,
        panel: 'outlet',
        duration: duration
      };
      
      const queryString = new URLSearchParams(params).toString();
      const url = `/api/v1/room-bookings/outlet/${outletId}?${queryString}`;
      console.log('🌐 Fetching rooms from:', url);
      
      const response = await api.get(url);
      
      console.log('📦 Rooms API Full Response:', JSON.stringify(response.data, null, 2));
      
      // Parse response
      let roomsList = [];
      
      if (response.data?.data?.data && Array.isArray(response.data.data.data)) {
        roomsList = response.data.data.data;
        console.log('✅ Found in data.data.data');
      }
      else if (response.data?.data && Array.isArray(response.data.data)) {
        roomsList = response.data.data;
        console.log('✅ Found in data.data');
      }
      else if (Array.isArray(response.data)) {
        roomsList = response.data;
        console.log('✅ Found in data');
      }
      else if (response.data?.data && typeof response.data.data === 'object') {
        const dataObj = response.data.data;
        if (Array.isArray(dataObj.rooms)) {
          roomsList = dataObj.rooms;
        } else if (Array.isArray(dataObj.list)) {
          roomsList = dataObj.list;
        } else if (Array.isArray(dataObj.data)) {
          roomsList = dataObj.data;
        }
        console.log('✅ Extracted from data object');
      }
      
      if (!Array.isArray(roomsList) || roomsList.length === 0) {
        console.error('❌ No rooms found in API response');
        return { success: false, error: 'No rooms found', data: [] };
      }
      
      const mappedRooms = roomsList.map(room => ({
        id: room.id,
        name: room.name || room.room_name || room.title,
        type: room.type,
        capacity: room.capacity || 1
      }));
      
      console.log('✅ Mapped rooms count:', mappedRooms.length);
      return { success: true, data: mappedRooms };
      
    } catch (error) {
      console.error('❌ Get rooms error:', error);
      return { success: false, error: error.message, data: [] };
    }
  }
};

function formatDateForApi(date) {
  const d = new Date(date);
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}-${month}-${year}`;
}

function getFormattedDateForApi(date) {
  const d = new Date(date);
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}-${month}-${year}`;
}