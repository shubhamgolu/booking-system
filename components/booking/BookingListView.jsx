'use client';

import { useState, useMemo } from 'react';
import { Clock, User, MapPin, Edit, Trash2, CheckCircle, XCircle, Phone, Calendar, ChevronDown, ChevronUp } from 'lucide-react';
import useBookingStore from '../../store/bookingStore';
import { formatTime, formatTimeRange } from '../../utils/dateUtils';
import { getTherapistColor } from '../../utils/constants';

export default function BookingListView({ searchQuery, onBookingClick }) {
  const { bookings, setSelectedBooking, cancelBooking, updateBookingStatus } = useBookingStore();
  const [expandedBooking, setExpandedBooking] = useState(null);
  const [loadingAction, setLoadingAction] = useState(null);
  
  // Filter bookings based on search
  const filteredBookings = useMemo(() => {
    if (!searchQuery) return bookings;
    
    const query = searchQuery.toLowerCase();
    return bookings.filter(booking => 
      booking.client_name?.toLowerCase().includes(query) ||
      booking.service_name?.toLowerCase().includes(query) ||
      booking.therapist_name?.toLowerCase().includes(query) ||
      booking.id?.toString().includes(query) ||
      booking.client_phone?.includes(query)
    );
  }, [bookings, searchQuery]);
  
  // Group bookings by hour
  const groupedBookings = useMemo(() => {
    const groups = {};
    filteredBookings.forEach(booking => {
      const startTime = new Date(booking.start_time);
      const hour = startTime.getHours();
      const key = `${hour}`;
      if (!groups[key]) {
        groups[key] = [];
      }
      groups[key].push(booking);
    });
    return groups;
  }, [filteredBookings]);
  
  const handleViewBooking = (booking) => {
    setSelectedBooking(booking);
    onBookingClick();
  };
  
  const handleCancelBooking = async (booking, e) => {
    e.stopPropagation();
    if (confirm(`Are you sure you want to cancel booking for ${booking.client_name}?`)) {
      setLoadingAction(booking.id);
      const result = await cancelBooking(booking.id);
      if (result.success) {
        alert('Booking cancelled successfully');
      } else {
        alert('Failed to cancel booking: ' + result.error);
      }
      setLoadingAction(null);
    }
  };
  
  const handleCheckIn = async (booking, e) => {
    e.stopPropagation();
    setLoadingAction(booking.id);
    const result = await updateBookingStatus(booking.id, 'Check-in');
    if (result.success) {
      alert('Client checked in successfully');
    } else {
      alert('Failed to check in');
    }
    setLoadingAction(null);
  };
  
  const getStatusColor = (status) => {
    switch(status) {
      case 'Confirmed': return 'bg-green-100 text-green-700';
      case 'Check-in': return 'bg-blue-100 text-blue-700';
      case 'Completed': return 'bg-gray-100 text-gray-700';
      case 'Cancelled': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };
  
  if (bookings.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No bookings found for this date</p>
          <p className="text-sm text-gray-400 mt-1">Click "Add Booking" to create a new booking</p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="divide-y divide-gray-200">
      {Object.entries(groupedBookings).sort((a, b) => parseInt(a[0]) - parseInt(b[0])).map(([hour, hourBookings]) => {
        const hourNum = parseInt(hour);
        const ampm = hourNum >= 12 ? 'PM' : 'AM';
        const displayHour = hourNum > 12 ? hourNum - 12 : hourNum;
        
        return (
          <div key={hour} className="py-2">
            {/* Time Header */}
            <div className="px-6 py-2 bg-gray-50 sticky top-0 z-10 border-b border-gray-200">
              <h3 className="text-sm font-semibold text-gray-700">
                {displayHour}:00 {ampm}
              </h3>
            </div>
            
            {/* Bookings in this hour */}
            {hourBookings.map((booking) => (
              <div
                key={booking.id}
                className="border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors"
                onClick={() => handleViewBooking(booking)}
              >
                <div className="px-6 py-4">
                  <div className="flex items-start justify-between">
                    {/* Left side - Time and Service */}
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="text-sm font-medium text-gray-900">
                          {formatTimeRange(booking.start_time, booking.duration)}
                        </div>
                        <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${getStatusColor(booking.status)}`}>
                          {booking.status || 'Pending'}
                        </span>
                      </div>
                      
                      <div className="text-base font-semibold text-gray-900">
                        {booking.duration} Min {booking.service_name || 'Massage'}
                      </div>
                      
                      <div className="text-sm text-gray-600 mt-1 font-medium">
                        {booking.client_name}
                      </div>
                      
                      <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                        {booking.therapist_name && (
                          <div className="flex items-center gap-1">
                            <div 
                              className="w-2 h-2 rounded-full"
                              style={{ backgroundColor: getTherapistColor(booking.therapist?.gender || 'male') }}
                            />
                            <span>{booking.therapist_name}</span>
                          </div>
                        )}
                        {booking.room && (
                          <div className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            <span>{booking.room}</span>
                          </div>
                        )}
                        {booking.source && (
                          <div className="flex items-center gap-1">
                            <span>📞 {booking.source}</span>
                          </div>
                        )}
                        {booking.client_phone && (
                          <div className="flex items-center gap-1">
                            <Phone className="w-3 h-3" />
                            <span>{booking.client_phone}</span>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    {/* Right side - Actions */}
                    <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                      {booking.status === 'Confirmed' && (
                        <button
                          onClick={(e) => handleCheckIn(booking, e)}
                          disabled={loadingAction === booking.id}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Check In"
                        >
                          <CheckCircle className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        onClick={(e) => handleViewBooking(booking)}
                        className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      {booking.status !== 'Cancelled' && booking.status !== 'Completed' && (
                        <button
                          onClick={(e) => handleCancelBooking(booking, e)}
                          disabled={loadingAction === booking.id}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Cancel"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                  
                  {/* Expandable Details */}
                  {expandedBooking === booking.id && (
                    <div className="mt-3 pt-3 border-t border-gray-100">
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-gray-500">Phone</p>
                          <p className="text-gray-900">{booking.client_phone || 'N/A'}</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Booked By</p>
                          <p className="text-gray-900">{booking.created_by || 'System'}</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Booked On</p>
                          <p className="text-gray-900">{booking.created_at ? new Date(booking.created_at).toLocaleDateString() : 'N/A'}</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Source</p>
                          <p className="text-gray-900">{booking.source || 'Walk-in'}</p>
                        </div>
                        {booking.notes && (
                          <div className="col-span-2">
                            <p className="text-gray-500">Notes</p>
                            <p className="text-gray-900">{booking.notes}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                  
                  {/* Expand/Collapse Button */}
                  <div className="mt-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setExpandedBooking(expandedBooking === booking.id ? null : booking.id);
                      }}
                      className="text-xs text-blue-600 hover:text-blue-800"
                    >
                      {expandedBooking === booking.id ? 'Show less' : 'Show details'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        );
      })}
      
      {/* Footer */}
      <div className="px-6 py-3 bg-gray-50 border-t border-gray-200">
        <p className="text-sm text-gray-600">
          Total {filteredBookings.length} bookings
        </p>
      </div>
    </div>
  );
}