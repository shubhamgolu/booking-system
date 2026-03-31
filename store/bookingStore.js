import { create } from 'zustand';
import { bookingService } from '../services/bookingService';
import { therapistService } from '../services/therapistService';
import { serviceService } from '../services/serviceService';
import { roomService } from '../services/roomService';

const useBookingStore = create((set, get) => ({
  bookings: [],
  therapists: [],
  services: [],
  rooms: [],
  selectedBooking: null,
  isLoading: false,
  error: null,
  _lastFetchDate: null,
  
  // Fetch bookings
  fetchBookings: async (date, outlet = 1) => {
    console.log('📅 fetchBookings called with date:', date);
    
    const dateKey = date?.toDateString?.() || date;
    
    // Remove cache to always get fresh data
    // if (get()._lastFetchDate === dateKey && get().bookings.length > 0) {
    //   return get().bookings;
    // }
    
    set({ isLoading: true, error: null });
    
    try {
      const formattedDate = `${date.getDate().toString().padStart(2, '0')}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getFullYear()}`;
      const daterange = `${formattedDate} / ${formattedDate}`;
      
      console.log('📅 Fetching with daterange:', daterange);
      
      const result = await bookingService.getBookings({ daterange, outlet });
      
      console.log('📅 Bookings result:', result);
      
      if (result.success) {
        const bookingsArray = Array.isArray(result.data) ? result.data : [];
        console.log('✅ Bookings loaded:', bookingsArray.length);
        set({ 
          bookings: bookingsArray, 
          isLoading: false,
          _lastFetchDate: dateKey 
        });
        return bookingsArray;
      }
      
      set({ error: result.error, isLoading: false });
      return [];
    } catch (error) {
      console.error('❌ Fetch bookings error:', error);
      set({ error: error.message, isLoading: false });
      return [];
    }
  },
  
  // Fetch therapists
  fetchTherapists: async () => {
    console.log('👥 fetchTherapists called');
    set({ isLoading: true, error: null });
    
    try {
      const result = await therapistService.getTherapists();
      
      if (result.success && result.data && result.data.length > 0) {
        console.log('✅ Therapists loaded:', result.data.length);
        set({ therapists: result.data, isLoading: false });
        return result.data;
      }
      
      set({ error: result.error, isLoading: false, therapists: [] });
      return [];
    } catch (error) {
      console.error('❌ Fetch therapists error:', error);
      set({ error: error.message, isLoading: false, therapists: [] });
      return [];
    }
  },
  
  // Fetch services
  fetchServices: async () => {
    console.log('📋 fetchServices called');
    set({ isLoading: true, error: null });
    
    try {
      const result = await serviceService.getServices();
      
      if (result.success && result.data && result.data.length > 0) {
        console.log('✅ Services loaded:', result.data.length);
        set({ services: result.data, isLoading: false });
        return result.data;
      }
      
      set({ error: result.error, isLoading: false, services: [] });
      return [];
    } catch (error) {
      console.error('❌ Fetch services error:', error);
      set({ error: error.message, isLoading: false, services: [] });
      return [];
    }
  },
  
  // Fetch rooms
  fetchRooms: async (outletId = 1, date = null, duration = 60) => {
    console.log('🚪 fetchRooms called');
    set({ isLoading: true, error: null });
    
    try {
      const result = await roomService.getRooms(outletId, date, duration);
      
      if (result.success && result.data && result.data.length > 0) {
        console.log('✅ Rooms loaded:', result.data.length);
        set({ rooms: result.data, isLoading: false });
        return result.data;
      }
      
      set({ error: result.error, isLoading: false, rooms: [] });
      return [];
    } catch (error) {
      console.error('❌ Fetch rooms error:', error);
      set({ error: error.message, isLoading: false, rooms: [] });
      return [];
    }
  },
  
  // Create booking
  createBooking: async (bookingData) => {
    console.log('📝 Store: Creating booking', bookingData);
    set({ isLoading: true, error: null });
    
    try {
      const result = await bookingService.createBooking(bookingData);
      console.log('📝 Store: Create result', result);
      
      if (result.success) {
        const currentDate = new Date(bookingData.service_date);
        await get().fetchBookings(currentDate);
        set({ isLoading: false });
        return { success: true, data: result.data };
      }
      
      set({ error: result.error, isLoading: false });
      return { success: false, error: result.error, errors: result.errors };
    } catch (error) {
      console.error('❌ Create booking error:', error);
      set({ error: error.message, isLoading: false });
      return { success: false, error: error.message };
    }
  },
  
  // Update booking
updateBooking: async (id, bookingData) => {
  console.log('✏️ Store: Updating booking', id, bookingData);
  set({ isLoading: true, error: null });
  
  try {
    const result = await bookingService.updateBooking(id, bookingData);
    console.log('✏️ Store: Update result', result);
    
    if (result.success) {
      // Refresh bookings to get latest data
      const currentDate = new Date(bookingData.service_date);
      await get().fetchBookings(currentDate);
      
      set({ isLoading: false });
      return { success: true };
    }
    
    set({ error: result.error, isLoading: false });
    return { success: false, error: result.error, errors: result.errors };
  } catch (error) {
    console.error('❌ Update booking error:', error);
    set({ error: error.message, isLoading: false });
    return { success: false, error: error.message };
  }
},
  // Update booking status (Check-in, Complete)
  updateBookingStatus: async (id, status) => {
    console.log('🔄 Store: Updating status', id, status);
    set({ isLoading: true, error: null });
    
    try {
      const result = await bookingService.updateStatus(id, status);
      
      if (result.success) {
        set(state => ({
          bookings: state.bookings.map(b => 
            b.id === id ? { ...b, status: status } : b
          ),
          selectedBooking: state.selectedBooking?.id === id 
            ? { ...state.selectedBooking, status: status } 
            : state.selectedBooking,
          isLoading: false
        }));
        return { success: true };
      }
      
      set({ error: result.error, isLoading: false });
      return { success: false, error: result.error };
    } catch (error) {
      console.error('❌ Update status error:', error);
      set({ error: error.message, isLoading: false });
      return { success: false, error: error.message };
    }
  },
  
  // Cancel booking
  cancelBooking: async (id, type = 'normal') => {
    console.log('❌ Store: Cancelling booking', id);
    set({ isLoading: true, error: null });
    
    try {
      const result = await bookingService.cancelBooking(id, type);
      
      if (result.success) {
        set(state => ({
          bookings: state.bookings.map(b => 
            b.id === id ? { ...b, status: 'Cancelled' } : b
          ),
          selectedBooking: state.selectedBooking?.id === id 
            ? { ...state.selectedBooking, status: 'Cancelled' } 
            : state.selectedBooking,
          isLoading: false
        }));
        return { success: true };
      }
      
      set({ error: result.error, isLoading: false });
      return { success: false, error: result.error };
    } catch (error) {
      console.error('❌ Cancel booking error:', error);
      set({ error: error.message, isLoading: false });
      return { success: false, error: error.message };
    }
  },
  
  // Delete booking
  deleteBooking: async (id) => {
    console.log('🗑️ Store: Deleting booking', id);
    set({ isLoading: true, error: null });
    
    try {
      const result = await bookingService.deleteBooking(id);
      
      if (result.success) {
        set(state => ({
          bookings: state.bookings.filter(b => b.id !== id),
          selectedBooking: state.selectedBooking?.id === id ? null : state.selectedBooking,
          isLoading: false
        }));
        return { success: true };
      }
      
      set({ error: result.error, isLoading: false });
      return { success: false, error: result.error };
    } catch (error) {
      console.error('❌ Delete booking error:', error);
      set({ error: error.message, isLoading: false });
      return { success: false, error: error.message };
    }
  },

  
  
  // Set selected booking
  setSelectedBooking: (booking) => {
    console.log('📌 Store: Setting selected booking', booking?.id);
    set({ selectedBooking: booking });
  },
  
  // Clear error
  clearError: () => set({ error: null })
}));

export default useBookingStore;