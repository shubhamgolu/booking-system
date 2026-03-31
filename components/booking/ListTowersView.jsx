'use client';

import { useState, useMemo } from 'react';
import { Edit, Trash2, CheckCircle, Phone } from 'lucide-react';
import useBookingStore from '../../store/bookingStore';
import { getTherapistColor } from '../../utils/constants';

export default function ListTowersView({ searchQuery, onBookingClick }) {
  const { bookings, setSelectedBooking, cancelBooking, updateBookingStatus } = useBookingStore();
  const [loadingAction, setLoadingAction] = useState(null);
  
  console.log('📋 ListTowersView - Raw bookings:', bookings.length);
  
  // Parse time string correctly
  const parseTimeString = (timeStr) => {
    if (!timeStr) return null;
    
    // Handle format like "2026-03-25 09:30:00"
    try {
      // Replace space with T for ISO format
      const isoStr = timeStr.replace(' ', 'T');
      const date = new Date(isoStr);
      if (!isNaN(date.getTime())) {
        return date;
      }
    } catch (e) {}
    
    // Handle format like "25-03-2026 09:30:00"
    try {
      const parts = timeStr.split(' ');
      if (parts.length === 2) {
        const dateParts = parts[0].split('-');
        const timeParts = parts[1].split(':');
        if (dateParts.length === 3 && timeParts.length >= 2) {
          const year = parseInt(dateParts[2]);
          const month = parseInt(dateParts[1]) - 1;
          const day = parseInt(dateParts[0]);
          const hour = parseInt(timeParts[0]);
          const minute = parseInt(timeParts[1]);
          const second = parseInt(timeParts[2]) || 0;
          const date = new Date(year, month, day, hour, minute, second);
          if (!isNaN(date.getTime())) {
            return date;
          }
        }
      }
    } catch (e) {}
    
    return null;
  };
  
  // Format time range properly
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
      return `${hours.toString().padStart(2, '0')}.${minutes.toString().padStart(2, '0')} ${ampm}`;
    };
    
    return `${formatTime12(startDate)} - ${formatTime12(endDate)}`;
  };
  
  // Format hour slot from start time
  const getHourSlot = (startTime) => {
    if (!startTime) return 'Time not set';
    const date = parseTimeString(startTime);
    if (!date) return 'Time not set';
    const hour = date.getHours();
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour > 12 ? hour - 12 : (hour === 0 ? 12 : hour);
    return `${displayHour.toString().padStart(2, '0')}.00 ${ampm}`;
  };
  
  // Get duration display
  const getDurationDisplay = (duration) => {
    if (!duration) return '60M';
    return `${duration}M`;
  };
  
  // Group bookings by hour
  const groupedBookings = useMemo(() => {
    const groups = {};
    
    bookings.forEach(booking => {
      if (!booking.start_time) return;
      const hourSlot = getHourSlot(booking.start_time);
      if (!groups[hourSlot]) {
        groups[hourSlot] = [];
      }
      groups[hourSlot].push(booking);
    });
    
    // Sort hours
    const sortedGroups = {};
    Object.keys(groups).sort((a, b) => {
      const hourA = parseInt(a);
      const hourB = parseInt(b);
      return hourA - hourB;
    }).forEach(key => {
      sortedGroups[key] = groups[key];
    });
    
    return sortedGroups;
  }, [bookings]);
  
  const handleEdit = (booking) => {
    setSelectedBooking(booking);
    onBookingClick();
  };
  
  const handleCancel = async (booking) => {
    if (confirm(`Are you sure you want to cancel booking for ${booking.client_name}?`)) {
      setLoadingAction(booking.id);
      const result = await cancelBooking(booking.id);
      if (result.success) {
        alert('Booking cancelled successfully');
      } else {
        alert('Failed to cancel booking');
      }
      setLoadingAction(null);
    }
  };
  
  const handleCheckIn = async (booking) => {
    setLoadingAction(booking.id);
    const result = await updateBookingStatus(booking.id, 'Check-in');
    if (result.success) {
      alert('Client checked in successfully');
    } else {
      alert('Failed to check in');
    }
    setLoadingAction(null);
  };
  
  if (bookings.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="text-4xl mb-3">📅</div>
          <p className="text-gray-500">No bookings found for this date</p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="w-full">
      {/* Header */}
      <div className="bg-gray-50 border-b border-gray-200 px-6 py-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-800">List Towers</h2>
          <span className="text-sm text-gray-500">Display: 15 Min</span>
        </div>
      </div>
      
      {/* Time Slots and Bookings */}
      <div className="divide-y divide-gray-200">
        {Object.entries(groupedBookings).map(([hourSlot, hourBookings]) => (
          <div key={hourSlot}>
            {/* Time Header */}
            <div className="bg-gray-50 px-6 py-2 border-b border-gray-200">
              <span className="text-sm font-medium text-gray-600">{hourSlot}</span>
              <span className="text-xs text-gray-400 ml-2">{getDurationDisplay(hourBookings[0]?.duration)}</span>
            </div>
            
            {/* Bookings in this hour */}
            {hourBookings.map((booking, idx) => {
              const therapistName = booking.therapist_name || 'Not assigned';
              const therapistGender = booking.therapist?.gender || 
                (therapistName.toLowerCase().includes('lily') || 
                 therapistName.toLowerCase().includes('fdf') || 
                 therapistName.toLowerCase().includes('kia') ? 'female' : 'male');
              const therapistColor = getTherapistColor(therapistGender);
              
              const timeRange = formatTimeRange(booking.start_time, booking.duration);
              
              return (
                <div key={booking.id} className="px-6 py-4 hover:bg-gray-50 transition-colors border-b border-gray-100">
                  <div className="flex items-start gap-4">
                    {/* Number */}
                    <div className="w-8 text-sm font-medium text-gray-400">
                      {idx + 1}.
                    </div>
                    
                    {/* Therapist Info */}
                    <div className="w-36 flex-shrink-0">
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: therapistColor }}
                        />
                        <span className="text-sm font-medium text-gray-800">
                          {therapistName}
                        </span>
                      </div>
                      <div className="text-xs text-gray-500 mt-0.5 ml-4">
                        {therapistGender === 'female' ? 'Female' : 'Male'}
                      </div>
                    </div>
                    
                    {/* Service and Client */}
                    <div className="flex-1">
                      <div className="text-sm font-semibold text-gray-900">
                        {booking.duration} Min {booking.service_name}
                      </div>
                      <div className="text-sm text-gray-600 mt-0.5">
                        {booking.client_name}
                      </div>
                    </div>
                    
                    {/* Phone */}
                    <div className="w-28 flex-shrink-0">
                      <div className="flex items-center gap-1 text-sm text-gray-600">
                        <Phone className="w-3 h-3" />
                        <span>{booking.client_phone || 'N/A'}</span>
                      </div>
                    </div>
                    
                    {/* Time Range */}
                    <div className="w-36 flex-shrink-0 text-sm text-gray-500">
                      {timeRange}
                    </div>
                    
                    {/* Actions */}
                    <div className="flex items-center gap-1">
                      {booking.status === 'Confirmed' && (
                        <button
                          onClick={() => handleCheckIn(booking)}
                          disabled={loadingAction === booking.id}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                          title="Check In"
                        >
                          <CheckCircle className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        onClick={() => handleEdit(booking)}
                        className="p-1.5 text-gray-600 hover:bg-gray-100 rounded transition-colors"
                        title="Edit"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      {booking.status !== 'Cancelled' && booking.status !== 'Completed' && (
                        <button
                          onClick={() => handleCancel(booking)}
                          disabled={loadingAction === booking.id}
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors"
                          title="Cancel"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
      
      {/* Footer */}
      <div className="px-6 py-3 bg-gray-50 border-t border-gray-200">
        <p className="text-sm text-gray-600">
          Total {bookings.length} bookings
        </p>
      </div>
    </div>
  );
}