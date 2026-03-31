'use client';

import { useState, useMemo } from 'react';
import { Edit, Trash2, CheckCircle, Phone } from 'lucide-react';
import useBookingStore from '../../store/bookingStore';
import { getTherapistColor } from '../../utils/constants';

export default function BookingTable({ searchQuery, onBookingClick }) {
  const { bookings, setSelectedBooking, cancelBooking, updateBookingStatus } = useBookingStore();
  const [loadingAction, setLoadingAction] = useState(null);
  
  const parseTimeString = (timeStr) => {
    if (!timeStr) return null;
    try {
      let dateStr = timeStr;
      if (dateStr.includes(' ') && !dateStr.includes('T')) {
        dateStr = dateStr.replace(' ', 'T');
      }
      const date = new Date(dateStr);
      if (!isNaN(date.getTime())) return date;
    } catch (e) {}
    return null;
  };
  
  const formatTimeRange = (startTime, duration) => {
    if (!startTime) return 'Time not set';
    const startDate = parseTimeString(startTime);
    if (!startDate) return 'Invalid time';
    
    const endDate = new Date(startDate.getTime() + (duration * 60000));
    
    const formatTime12 = (date) => {
      let hours = date.getHours();
      const minutes = date.getMinutes();
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12 || 12;
      return `${hours}:${minutes.toString().padStart(2, '0')} ${ampm}`;
    };
    
    return `${formatTime12(startDate)} - ${formatTime12(endDate)}`;
  };
  
  const filteredBookings = useMemo(() => {
    if (!searchQuery) return bookings;
    const query = searchQuery.toLowerCase();
    return bookings.filter(booking => 
      booking.client_name?.toLowerCase().includes(query) ||
      booking.service_name?.toLowerCase().includes(query) ||
      booking.therapist_name?.toLowerCase().includes(query)
    );
  }, [bookings, searchQuery]);
  
  const sortedBookings = useMemo(() => {
    return [...filteredBookings].sort((a, b) => {
      const dateA = parseTimeString(a.start_time);
      const dateB = parseTimeString(b.start_time);
      if (!dateA && !dateB) return 0;
      if (!dateA) return 1;
      if (!dateB) return -1;
      return dateA - dateB;
    });
  }, [filteredBookings]);
  
  const handleEdit = (booking) => {
    setSelectedBooking(booking);
    onBookingClick();
  };
  
  const handleCancel = async (booking, e) => {
    e.stopPropagation();
    if (confirm(`Cancel booking for ${booking.client_name}?`)) {
      setLoadingAction(booking.id);
      await cancelBooking(booking.id);
      setLoadingAction(null);
    }
  };
  
  const handleCheckIn = async (booking, e) => {
    e.stopPropagation();
    setLoadingAction(booking.id);
    await updateBookingStatus(booking.id, 'Check-in');
    setLoadingAction(null);
  };
  
  if (bookings.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="text-4xl mb-3">📅</div>
          <p className="text-gray-500">No bookings found</p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="w-full overflow-x-auto">
      <div className="bg-gray-50 border-b border-gray-200 px-4 py-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-800">List Towers</h2>
          <span className="text-sm text-gray-500">Display: 15 Min</span>
        </div>
      </div>
      
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Time</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Service</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Client</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Gender</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Age</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Phone</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Actions</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {sortedBookings.map((booking, index) => {
            // Create unique key using uniqueId or combination of id + index + item_id
            const uniqueKey = booking.uniqueId || `${booking.id}_${booking.item_id || index}_${Date.now()}`;
            const timeRange = formatTimeRange(booking.start_time, booking.duration);
            const therapistColor = getTherapistColor(booking.therapist?.gender || 'male');
            
            return (
              <tr key={uniqueKey} className="hover:bg-gray-50 cursor-pointer" onClick={() => handleEdit(booking)}>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">{timeRange}</td>
                <td className="px-4 py-3">
                  <div className="text-sm font-medium text-gray-900">{booking.duration} Min {booking.service_name}</div>
                  <div className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: therapistColor }} />
                    {booking.therapist_name || 'Not assigned'}
                  </div>
                </td>
                <td className="px-4 py-3 text-sm text-gray-900">{booking.client_name || 'Guest'}</td>
                <td className="px-4 py-3 text-sm text-gray-600">
                  {booking.client_gender === 'female' ? 'Female' : 'Male'}
                </td>
                <td className="px-4 py-3 text-sm text-gray-600">{booking.client_age || '-'}</td>
                <td className="px-4 py-3 text-sm text-gray-600 flex items-center gap-1">
                  <Phone className="w-3 h-3" /> {booking.client_phone || 'N/A'}
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                    {booking.status === 'Confirmed' && (
                      <button onClick={(e) => handleCheckIn(booking, e)} disabled={loadingAction === booking.id} className="p-1 text-blue-600 hover:bg-blue-50 rounded transition-colors">
                        <CheckCircle className="w-4 h-4" />
                      </button>
                    )}
                    <button onClick={(e) => handleEdit(booking, e)} className="p-1 text-gray-600 hover:bg-gray-100 rounded transition-colors">
                      <Edit className="w-4 h-4" />
                    </button>
                    {booking.status !== 'Cancelled' && booking.status !== 'Completed' && (
                      <button onClick={(e) => handleCancel(booking, e)} disabled={loadingAction === booking.id} className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      
      <div className="px-4 py-3 bg-gray-50 border-t border-gray-200">
        <p className="text-sm text-gray-600">Total {sortedBookings.length} bookings</p>
      </div>
    </div>
  );
}