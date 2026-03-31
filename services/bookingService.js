import api from './api';

export const bookingService = {
  // Get bookings list
  getBookings: async (params = {}) => {
    try {
      const defaultParams = {
        pagination: 1,
        daterange: params.daterange || `${getFormattedDateForApi(new Date())} / ${getFormattedDateForApi(new Date())}`,
        outlet: params.outlet || 1,
        panel: 'outlet',
        view_type: 'calendar',
        per_page: 500,
        ...params
      };
      
      const queryString = new URLSearchParams(defaultParams).toString();
      const response = await api.get(`/api/v1/bookings/outlet/booking/list?${queryString}`);
      
      let bookingsList = [];
      if (response.data?.data?.data?.list?.bookings) {
        bookingsList = response.data.data.data.list.bookings;
      } else if (response.data?.data?.list?.bookings) {
        bookingsList = response.data.data.list.bookings;
      }
      
      if (!Array.isArray(bookingsList)) {
        return { success: true, data: [] };
      }
      
      const mappedBookings = [];
      let uniqueCounter = 0;
      
      for (let i = 0; i < bookingsList.length; i++) {
        const booking = bookingsList[i];
        if (!booking) continue;
        
        let items = [];
        if (booking.booking_item && typeof booking.booking_item === 'object') {
          const itemValues = Object.values(booking.booking_item);
          for (const val of itemValues) {
            if (Array.isArray(val)) {
              items.push(...val);
            }
          }
        }
        
        if (items.length === 0) {
          mappedBookings.push({
            uniqueId: `booking_${booking.id}_${uniqueCounter++}`,
            id: booking.id,
            client_name: booking.customer_name || 'Guest',
            client_phone: booking.mobile_number || '',
            service_name: 'Service',
            duration: booking.duration || 60,
            therapist_id: booking.therapist_id,
            therapist_name: booking.therapist_name || 'Not assigned',
            start_time: `${booking.service_date} ${booking.service_time}`,
            status: booking.status,
            source: booking.source,
            created_at: booking.booking_created_at,
            created_by: booking.created_by_name,
            updated_at: booking.updated_at,
            updated_by: booking.updated_by_name
          });
        } else {
          for (let j = 0; j < items.length; j++) {
            const item = items[j];
            if (!item) continue;
            
            let startTime = item.service_at;
            if (!startTime && booking.service_date && item.start_time) {
              startTime = `${booking.service_date} ${item.start_time}`;
            }
            
            mappedBookings.push({
              uniqueId: `booking_${booking.id}_item_${item.id}_${uniqueCounter++}`,
              id: booking.id,
              item_id: item.id,
              client_name: booking.customer_name || item.customer_name || 'Guest',
              client_phone: booking.mobile_number || '',
              service_name: item.service || 'Service',
              duration: item.duration || 60,
              therapist_id: item.therapist_id,
              therapist_name: item.therapist || 'Not assigned',
              start_time: startTime,
              status: booking.status,
              source: booking.source,
              created_at: booking.booking_created_at,
              created_by: booking.created_by_name,
              updated_at: booking.updated_at,
              updated_by: booking.updated_by_name,
              room: item.room_items?.[0]?.room_name,
              service_request: item.service_request,
              notes: booking.notes || booking.note
            });
          }
        }
      }
      
      return { success: true, data: mappedBookings };
      
    } catch (error) {
      console.error('❌ Get bookings error:', error);
      return { success: false, error: error.message, data: [] };
    }
  },
  
  // Get single booking details
  getBookingDetails: async (bookingId) => {
    try {
      const response = await api.get(`/api/v1/bookings/booking-details/${bookingId}`);
      console.log('📦 Booking details response:', response.data);
      
      let bookingData = null;
      if (response.data?.data?.data) {
        bookingData = response.data.data.data;
      } else if (response.data?.data) {
        bookingData = response.data.data;
      }
      
      if (bookingData) {
        // Get customer_id from the booking data
        const customerId = bookingData.user_id || bookingData.customer_id;
        
        // Get first item from booking items
        let firstItem = null;
        if (bookingData.booking_item && typeof bookingData.booking_item === 'object') {
          const itemValues = Object.values(bookingData.booking_item);
          for (const val of itemValues) {
            if (Array.isArray(val) && val.length > 0) {
              firstItem = val[0];
              break;
            }
          }
        }
        
        return {
          success: true,
          data: {
            id: bookingData.id,
            customer_id: customerId,
            client_name: bookingData.customer_name,
            client_phone: bookingData.mobile_number,
            service_id: firstItem?.service_id,
            service_name: firstItem?.service,
            therapist_id: firstItem?.therapist_id,
            therapist_name: firstItem?.therapist,
            duration: firstItem?.duration,
            start_time: firstItem?.service_at || `${bookingData.service_date} ${bookingData.service_time}`,
            status: bookingData.status,
            source: bookingData.source,
            notes: bookingData.notes,
            created_at: bookingData.booking_created_at,
            updated_at: bookingData.updated_at,
            item_id: firstItem?.id
          }
        };
      }
      
      return { success: false, error: 'Booking not found' };
      
    } catch (error) {
      console.error('❌ Get booking details error:', error);
      return { success: false, error: error.message };
    }
  },
  
  // Create new booking
  createBooking: async (bookingData) => {
    try {
      console.log('📝 Creating booking with data:', bookingData);
      
      const formData = new URLSearchParams();
      
      formData.append('company', '1');
      formData.append('outlet', '1');
      formData.append('outlet_type', '2');
      formData.append('booking_type', '1');
      formData.append('customer', bookingData.customer_id || '980');
      formData.append('created_by', '229061');
      formData.append('currency', 'SGD');
      formData.append('source', bookingData.source || 'Walk-in');
      formData.append('payment_type', 'payatstore');
      formData.append('panel', 'outlet');
      formData.append('type', 'manual');
      formData.append('membership', '0');
      
      const [year, month, day] = bookingData.service_date.split('-');
      const formattedDate = `${day}-${month}-${year}`;
      const serviceAt = `${formattedDate} ${bookingData.start_time}`;
      formData.append('service_at', serviceAt);
      
      const roomSegments = [{
        room_id: 223,
        item_type: "single-bed",
        meta_service: null,
        start_time: bookingData.start_time,
        end_time: bookingData.end_time,
        duration: parseInt(bookingData.duration),
        priority: 1
      }];
      
      const items = [{
        service: parseInt(bookingData.service_id),
        start_time: bookingData.start_time,
        end_time: bookingData.end_time,
        duration: parseInt(bookingData.duration),
        therapist: parseInt(bookingData.therapist_id),
        requested_person: 0,
        price: "0.00",
        quantity: "1",
        service_request: bookingData.service_request || "",
        commission: null,
        customer_name: bookingData.customer_name,
        primary: 1,
        item_number: 1,
        room_segments: roomSegments
      }];
      
      formData.append('items', JSON.stringify(items));
      
      if (bookingData.notes) {
        formData.append('note', bookingData.notes);
      }
      
      const response = await api.post('/api/v1/bookings/create', formData);
      
      if (response.data?.success || response.data?.data?.success || response.status === 200) {
        return { success: true, data: response.data };
      }
      
      return { success: false, error: response.data?.message || 'Failed to create booking', errors: response.data?.errors };
      
    } catch (error) {
      console.error('❌ Create booking error:', error.response?.data);
      return { 
        success: false, 
        error: error.response?.data?.message || error.message,
        errors: error.response?.data?.errors
      };
    }
  },
  
  // Update booking
  updateBooking: async (bookingId, bookingData) => {
    try {
      console.log('✏️ Updating booking:', bookingId, bookingData);
      
      const formData = new URLSearchParams();
      
      formData.append('company', '1');
      formData.append('outlet', '1');
      formData.append('outlet_type', '2');
      formData.append('booking_type', '1');
      formData.append('customer', bookingData.customer_id);
      formData.append('updated_by', '229061');
      formData.append('currency', 'SGD');
      formData.append('source', bookingData.source || 'Walk-in');
      formData.append('payment_type', 'payatstore');
      formData.append('panel', 'outlet');
      formData.append('membership', bookingData.membership || '0');
      
      const [year, month, day] = bookingData.service_date.split('-');
      const formattedDate = `${day}-${month}-${year}`;
      const serviceAt = `${formattedDate} ${bookingData.start_time}`;
      formData.append('service_at', serviceAt);
      
      const roomSegments = [{
        room_id: bookingData.room_id || 223,
        item_type: "single-bed",
        meta_service: null,
        start_time: bookingData.start_time,
        end_time: bookingData.end_time,
        duration: parseInt(bookingData.duration),
        priority: 1
      }];
      
      const items = [{
        id: bookingData.item_id,
        service: parseInt(bookingData.service_id),
        start_time: bookingData.start_time,
        end_time: bookingData.end_time,
        duration: parseInt(bookingData.duration),
        therapist: parseInt(bookingData.therapist_id),
        requested_person: 0,
        price: bookingData.price || "0.00",
        quantity: "1",
        service_request: bookingData.service_request || "",
        commission: null,
        customer_name: bookingData.customer_name,
        primary: 1,
        item_number: 1,
        room_segments: roomSegments
      }];
      
      formData.append('items', JSON.stringify(items));
      
      if (bookingData.notes) {
        formData.append('note', bookingData.notes);
      }
      
      const response = await api.post(`/api/v1/bookings/${bookingId}`, formData);
      
      if (response.data?.success || response.data?.data?.success || response.status === 200) {
        return { success: true, data: response.data };
      }
      
      return { success: false, error: response.data?.message || 'Failed to update booking', errors: response.data?.errors };
      
    } catch (error) {
      console.error('❌ Update booking error:', error.response?.data);
      return { 
        success: false, 
        error: error.response?.data?.message || error.message,
        errors: error.response?.data?.errors
      };
    }
  },
  
  // Update booking status
  updateStatus: async (bookingId, status) => {
    try {
      const formData = new URLSearchParams();
      formData.append('company', '1');
      formData.append('id', bookingId);
      formData.append('status', status);
      formData.append('panel', 'outlet');
      formData.append('outlet_type', '1');
      
      const response = await api.post('/api/v1/bookings/update/payment-status', formData);
      
      if (response.data?.success || response.data?.data?.success || response.status === 200) {
        return { success: true, data: response.data };
      }
      
      return { success: false, error: response.data?.message || 'Failed to update status' };
      
    } catch (error) {
      return { success: false, error: error.response?.data?.message || error.message };
    }
  },
  
  // Cancel booking
  cancelBooking: async (bookingId, type = 'normal') => {
    try {
      const formData = new URLSearchParams();
      formData.append('company', '1');
      formData.append('id', bookingId);
      formData.append('type', type);
      formData.append('panel', 'outlet');
      
      const response = await api.post('/api/v1/bookings/item/cancel', formData);
      
      if (response.data?.success || response.data?.data?.success || response.status === 200) {
        return { success: true, data: response.data };
      }
      
      return { success: false, error: response.data?.message || 'Failed to cancel booking' };
      
    } catch (error) {
      return { success: false, error: error.response?.data?.message || error.message };
    }
  },
  
  // Delete booking
  deleteBooking: async (bookingId) => {
    try {
      const response = await api.delete(`/api/v1/bookings/destroy/${bookingId}`);
      
      if (response.data?.success || response.data?.data?.success || response.status === 200) {
        return { success: true, data: response.data };
      }
      
      return { success: false, error: response.data?.message || 'Failed to delete booking' };
      
    } catch (error) {
      return { success: false, error: error.response?.data?.message || error.message };
    }
  }
};

function getFormattedDateForApi(date) {
  const d = new Date(date);
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}-${month}-${year}`;
}