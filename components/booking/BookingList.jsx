'use client';

import { useState, useMemo } from 'react';
import { Clock, User, MapPin, Edit, Trash2, CheckCircle, XCircle, Phone, Calendar } from 'lucide-react';
import useBookingStore from '../../store/bookingStore';
import { formatDate, formatTime } from '../../utils/dateUtils';
import { getTherapistColor } from '../../utils/constants';

export default function BookingList({ searchQuery, onBookingClick }) {
  const { bookings, setSelectedBooking, cancelBooking, updateBookingStatus } = useBookingStore();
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
  
  const getStatusIcon = (status) => {
    switch(status) {
      case 'Confirmed': return <CheckCircle className="w-3 h-3" />;
      case 'Check-in': return <User className="w-3 h-3" />;
      case 'Completed': return <CheckCircle className="w-3 h-3" />;
      case 'Cancelled': return <XCircle className="w-3 h-3" />;
      default: return null;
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
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Time
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Service
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Client
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Therapist
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Room
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Status
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {filteredBookings.map((booking) => (
            <tr 
              key={booking.id} 
              className="hover:bg-gray-50 cursor-pointer transition-colors"
              onClick={() => handleViewBooking(booking)}
            >
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-gray-400" />
                  <div>
                    <div className="text-sm font-medium text-gray-900">
                      {booking.start_time ? formatTime(booking.start_time, 'hh:mm a') : 'N/A'}
                    </div>
                    <div className="text-xs text-gray-500">
                      {booking.duration} min
                    </div>
                  </div>
                </div>
              </td>
              <td className="px-6 py-4">
                <div className="text-sm font-medium text-gray-900">
                  {booking.service_name || 'N/A'}
                </div>
                <div className="text-xs text-gray-500">
                  {booking.source || 'Walk-in'}
                </div>
              </td>
              <td className="px-6 py-4">
                <div className="text-sm font-medium text-gray-900">
                  {booking.client_name || 'Unknown'}
                </div>
                {booking.client_phone && (
                  <div className="flex items-center gap-1 text-xs text-gray-500">
                    <Phone className="w-3 h-3" />
                    {booking.client_phone}
                  </div>
                )}
              </td>
              <td className="px-6 py-4">
                <div className="flex items-center gap-2">
                  <div 
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: getTherapistColor(booking.therapist?.gender || 'male') }}
                  />
                  <span className="text-sm text-gray-900">
                    {booking.therapist_name || booking.therapist?.name || 'Not assigned'}
                  </span>
                </div>
              </td>
              <td className="px-6 py-4">
                <div className="flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-gray-400" />
                  <span className="text-sm text-gray-600">
                    {booking.room || 'Not assigned'}
                  </span>
                </div>
              </td>
              <td className="px-6 py-4">
                <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(booking.status)}`}>
                  {getStatusIcon(booking.status)}
                  {booking.status || 'Pending'}
                </span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                  {booking.status === 'Confirmed' && (
                    <button
                      onClick={(e) => handleCheckIn(booking, e)}
                      disabled={loadingAction === booking.id}
                      className="p-1 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                      title="Check In"
                    >
                      <User className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    onClick={(e) => handleViewBooking(booking)}
                    className="p-1 text-gray-600 hover:bg-gray-100 rounded transition-colors"
                    title="Edit"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  {booking.status !== 'Cancelled' && booking.status !== 'Completed' && (
                    <button
                      onClick={(e) => handleCancelBooking(booking, e)}
                      disabled={loadingAction === booking.id}
                      className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors"
                      title="Cancel"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      
      {/* Footer with count */}
      <div className="px-6 py-3 bg-gray-50 border-t border-gray-200">
        <p className="text-sm text-gray-600">
          Showing {filteredBookings.length} of {bookings.length} bookings
        </p>
      </div>
    </div>
  );
}