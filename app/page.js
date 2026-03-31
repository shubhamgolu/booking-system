'use client';

import { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '../components/layout/Sidebar';
import Header from '../components/layout/Header';
import SearchBar from '../components/filters/SearchBar';
import DateFilter from '../components/filters/DateFilter';
import BookingDetailsPanel from '../components/booking/BookingDetailsPanel';
import AddBookingPanel from '../components/booking/AddBookingPanel';
import EditBookingPanel from '../components/booking/EditBookingPanel';
import useAuthStore from '../store/authStore';
import useBookingStore from '../store/bookingStore';

const CalendarView = lazy(() => import('../components/calendar/CalendarView'));
const BookingTable = lazy(() => import('../components/booking/BookingTable'));

export default function Dashboard() {
  const router = useRouter();
  const { user, setUser } = useAuthStore();
  const { 
    bookings, 
    fetchBookings, 
    fetchTherapists,
    fetchServices,
    fetchRooms,
    selectedBooking,
    setSelectedBooking 
  } = useBookingStore();
  
  const [selectedDate, setSelectedDate] = useState(null);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [isAddBookingOpen, setIsAddBookingOpen] = useState(false);
  const [isEditBookingOpen, setIsEditBookingOpen] = useState(false);
  const [bookingToEdit, setBookingToEdit] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('table');
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [isDataLoading, setIsDataLoading] = useState(true);
  
  // Define callbacks before any conditional returns
  const handleDateChange = useCallback((newDate) => {
    if (!newDate) return;
    setSelectedDate(newDate);
  }, []);
  
  const handleAddBooking = useCallback(() => {
    setSelectedBooking(null);
    setIsAddBookingOpen(true);
  }, [setSelectedBooking]);
  
  const handleClosePanel = useCallback(() => {
    setIsPanelOpen(false);
    setSelectedBooking(null);
  }, [setSelectedBooking]);
  
  const handleCloseAddBooking = useCallback(() => {
    setIsAddBookingOpen(false);
  }, []);
  
  const handleCloseEditBooking = useCallback(() => {
    setIsEditBookingOpen(false);
    setBookingToEdit(null);
  }, []);
  
  const handleEditBooking = useCallback((booking) => {
    setBookingToEdit(booking);
    setIsEditBookingOpen(true);
    setIsPanelOpen(false);
  }, []);
  
  const refreshBookings = useCallback(async () => {
    if (selectedDate) {
      console.log('🔄 Manual refresh bookings for date:', selectedDate);
      await fetchBookings(selectedDate);
    }
  }, [selectedDate, fetchBookings]);
  
  // Check authentication
  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    const storedUser = localStorage.getItem('user');
    if (!token) {
      router.replace('/login');
      return;
    }
    if (token && !user && storedUser) {
      try { setUser(JSON.parse(storedUser)); } catch (err) {}
    }
    setIsAuthLoading(false);
  }, [router, user, setUser]);
  
  // Initialize selected date
  useEffect(() => {
    if (!selectedDate && !isAuthLoading) {
      setSelectedDate(new Date());
    }
  }, [selectedDate, isAuthLoading]);
  
  // Load data
  useEffect(() => {
    if (!selectedDate || isAuthLoading) return;
    const loadData = async () => {
      setIsDataLoading(true);
      try {
        await Promise.all([
          fetchBookings(selectedDate),
          fetchTherapists(),
          fetchServices(),
          fetchRooms()
        ]);
      } catch (error) {
        console.error('❌ Error loading data:', error);
      } finally {
        setIsDataLoading(false);
      }
    };
    loadData();
  }, [selectedDate, isAuthLoading, fetchBookings, fetchTherapists, fetchServices, fetchRooms]);
  
  // Open panel when booking is selected
  useEffect(() => {
    if (selectedBooking) {
      setIsPanelOpen(true);
    }
  }, [selectedBooking]);
  
  if (isAuthLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }
  
  if (!localStorage.getItem('auth_token')) return null;
  
  const bookingCount = bookings?.length || 0;
  const showSkeleton = isDataLoading;
  
  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header onAddBooking={handleAddBooking} />
        <div className="flex-1 overflow-auto p-4 md:p-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <div className="flex flex-wrap items-center gap-3">
              <SearchBar onSearch={setSearchQuery} />
              <div className="flex bg-white rounded-lg shadow-sm border border-gray-200">
                <button
                  onClick={() => setViewMode('table')}
                  className={`px-3 py-2 text-sm font-medium rounded-l-lg transition-colors ${
                    viewMode === 'table' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  📋 List ({showSkeleton ? '...' : bookingCount})
                </button>
                <button
                  onClick={() => setViewMode('calendar')}
                  className={`px-3 py-2 text-sm font-medium rounded-r-lg transition-colors ${
                    viewMode === 'calendar' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  📅 Calendar ({showSkeleton ? '...' : bookingCount})
                </button>
              </div>
            </div>
            <DateFilter selectedDate={selectedDate} onDateChange={handleDateChange} />
          </div>
          
          <div className="bg-white rounded-lg shadow overflow-hidden">
            {showSkeleton ? (
              <div className="h-64 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            ) : (
              <Suspense fallback={<div className="h-64 flex items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>}>
                {viewMode === 'table' ? (
                  <BookingTable searchQuery={searchQuery} onBookingClick={handleAddBooking} />
                ) : (
                  <div className="h-[calc(100vh-180px)]">
                    <CalendarView selectedDate={selectedDate} onBookingClick={handleAddBooking} />
                  </div>
                )}
              </Suspense>
            )}
          </div>
        </div>
      </div>
      
      {/* Booking Details Panel */}
    <BookingDetailsPanel 
  isOpen={isPanelOpen} 
  onClose={handleClosePanel}
  onEdit={() => handleEditBooking(selectedBooking)}
/>
      {/* Add Booking Panel */}
      <AddBookingPanel 
        isOpen={isAddBookingOpen} 
        onClose={handleCloseAddBooking}
        onSuccess={refreshBookings}
      />
      
      {/* Edit Booking Panel */}
      <EditBookingPanel 
        isOpen={isEditBookingOpen} 
        onClose={handleCloseEditBooking}
        booking={bookingToEdit}
        onSuccess={refreshBookings}
      />
    </div>
  );
}