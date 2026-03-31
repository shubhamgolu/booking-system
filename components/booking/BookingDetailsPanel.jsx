'use client';

import { useState, useEffect } from 'react';
import { X, CheckCircle, Loader2 } from 'lucide-react';
import useBookingStore from '../../store/bookingStore';
import { getTherapistColor } from '../../utils/constants';

export default function BookingDetailsPanel({ isOpen, onClose, onEdit }) {
  const { selectedBooking, updateBookingStatus, cancelBooking, setSelectedBooking } = useBookingStore();
  const [isLoading, setIsLoading] = useState(false);
  const [actionMessage, setActionMessage] = useState(null);
  
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        onClose();
        setSelectedBooking(null);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose, setSelectedBooking]);
  
  const handleClose = () => {
    onClose();
    setSelectedBooking(null);
    setActionMessage(null);
  };
  
  if (!isOpen || !selectedBooking) return null;
  
  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', { 
        weekday: 'short',
        month: 'short', 
        day: 'numeric'
      });
    } catch (e) {
      return 'N/A';
    }
  };
  
  const formatTime = (dateStr) => {
    if (!dateStr) return 'N/A';
    try {
      const date = new Date(dateStr);
      let hours = date.getHours();
      const minutes = date.getMinutes();
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12 || 12;
      return `${hours}:${minutes.toString().padStart(2, '0')} ${ampm}`;
    } catch (e) {
      return 'N/A';
    }
  };
  
  const formatDateTime = (dateStr) => {
    if (!dateStr) return 'N/A';
    try {
      const date = new Date(dateStr);
      return date.toLocaleString('en-US', { 
        month: 'short', 
        day: 'numeric', 
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return 'N/A';
    }
  };
  
  const formatTimeRange = () => {
    const start = new Date(selectedBooking.start_time);
    const end = new Date(start.getTime() + (selectedBooking.duration * 60000));
    const formatTime12 = (date) => {
      let hours = date.getHours();
      const minutes = date.getMinutes();
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12 || 12;
      return `${hours}:${minutes.toString().padStart(2, '0')} ${ampm}`;
    };
    return `${formatTime12(start)} - ${formatTime12(end)}`;
  };
  
  const therapistColor = getTherapistColor(
    selectedBooking.therapist?.gender || 
    (selectedBooking.therapist_name?.toLowerCase().includes('lily') || 
     selectedBooking.therapist_name?.toLowerCase().includes('sonam') ? 'female' : 'male')
  );
  
  const therapistName = selectedBooking.therapist_name || selectedBooking.therapist?.name || 'Not assigned';
  const status = selectedBooking.status || 'Confirmed';
  
  const getStatusDisplay = () => {
    if (status === 'Check-in (In Progress)') return 'Checked in';
    if (status === 'Check-in') return 'Checked in';
    if (status === 'Checked-in') return 'Checked in';
    if (status === 'Completed') return 'Completed';
    if (status === 'Cancelled') return 'Cancelled';
    if (status === 'No-show') return 'No-show';
    return 'Confirmed';
  };
  
  const handleCheckIn = async () => {
    setIsLoading(true);
    setActionMessage('Checking in...');
    try {
      await updateBookingStatus(selectedBooking.id, 'Check-in (In Progress)');
      setActionMessage('Successfully checked in!');
      setTimeout(() => setActionMessage(null), 2000);
    } catch (error) {
      setActionMessage('Failed to check in');
      setTimeout(() => setActionMessage(null), 2000);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleComplete = async () => {
    setIsLoading(true);
    setActionMessage('Completing booking...');
    try {
      await updateBookingStatus(selectedBooking.id, 'Completed');
      setActionMessage('Booking completed successfully!');
      setTimeout(() => setActionMessage(null), 2000);
    } catch (error) {
      setActionMessage('Failed to complete');
      setTimeout(() => setActionMessage(null), 2000);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleCancel = async () => {
    if (confirm('Are you sure you want to cancel this booking?')) {
      setIsLoading(true);
      setActionMessage('Cancelling booking...');
      try {
        await cancelBooking(selectedBooking.id);
        setActionMessage('Booking cancelled successfully!');
        setTimeout(() => {
          setActionMessage(null);
          handleClose();
        }, 1500);
      } catch (error) {
        setActionMessage('Failed to cancel');
        setTimeout(() => setActionMessage(null), 2000);
        setIsLoading(false);
      }
    }
  };
  
  const roomName = selectedBooking.room || '';
  const serviceRequest = selectedBooking.service_request || '';
  const notes = selectedBooking.notes || '';
  
  const showCheckIn = status === 'Confirmed';
  const showComplete = status === 'Check-in (In Progress)' || status === 'Check-in' || status === 'Checked-in';
  const showCancel = status !== 'Cancelled' && status !== 'Completed' && status !== 'No-show';
  
  return (
    <div className="fixed inset-y-0 right-0 w-[450px] bg-white shadow-xl z-50 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-5 border-b border-gray-200 bg-white">
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-semibold text-gray-800">Appointment</h2>
          <span className="flex items-center gap-1 text-sm text-green-600">
            <CheckCircle className="w-4 h-4" />
            {getStatusDisplay()}
          </span>
        </div>
        <button onClick={handleClose} className="p-1.5 hover:bg-gray-100 rounded-lg" disabled={isLoading}>
          <X className="w-5 h-5 text-gray-500" />
        </button>
      </div>
      
      {/* Action Message */}
      {actionMessage && (
        <div className={`mx-5 mt-3 p-3 rounded-lg text-center ${
          actionMessage.includes('Successfully') || actionMessage.includes('successfully')
            ? 'bg-green-100 text-green-700'
            : actionMessage.includes('Failed')
            ? 'bg-red-100 text-red-700'
            : 'bg-blue-100 text-blue-700'
        }`}>
          {actionMessage}
        </div>
      )}
      
      {/* Content */}
      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        {/* Date and Time */}
        <div>
          <p className="text-base text-gray-700">On {formatDate(selectedBooking.start_time)}</p>
          <p className="text-base text-gray-700">At {formatTime(selectedBooking.start_time)}</p>
        </div>
        
        {/* Client Info */}
        <div>
          <p className="text-xl font-bold text-gray-900">
            {selectedBooking.client_phone} {selectedBooking.client_name}
          </p>
          <p className="text-sm text-gray-500 mt-1">Client since December 2023</p>
          <p className="text-sm text-gray-600 mt-1">Phone: {selectedBooking.client_phone}</p>
          <button className="text-blue-600 text-sm font-medium mt-2 hover:text-blue-700">
            Apply membership discount:
          </button>
        </div>
        
        {/* Service Details */}
        <div>
          <p className="text-xl font-bold text-gray-900">
            {selectedBooking.duration} Mins {selectedBooking.service_name || 'Body Therapy'}
          </p>
          <div className="mt-3 space-y-2">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: therapistColor }} />
              <p className="text-base text-gray-800">With: <span className="font-medium">{therapistName}</span></p>
            </div>
            <p className="text-base text-gray-800">For: <span className="font-medium">{selectedBooking.duration} min</span></p>
            <p className="text-base text-gray-800">At: <span className="font-medium">{formatTime(selectedBooking.start_time)}</span></p>
            {roomName && (
              <p className="text-base text-gray-800">Using: <span className="font-medium">{roomName}</span></p>
            )}
            {serviceRequest && (
              <p className="text-base text-gray-800">Select request(s) <span className="font-medium">{serviceRequest}</span></p>
            )}
          </div>
        </div>
        
        {/* Special Notes / Allergies */}
        {notes && (
          <div className="bg-yellow-50 rounded-lg p-4 border-l-4 border-yellow-400">
            <p className="text-sm text-yellow-800 leading-relaxed">{notes}</p>
          </div>
        )}
        
        {/* Booking Details */}
        <div>
          <h3 className="text-base font-semibold text-gray-800 mb-3">Booking Details</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between items-center">
              <span className="text-gray-500">Booked on</span>
              <span className="text-gray-700">{formatDateTime(selectedBooking.created_at)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-500">Booked by</span>
              <span className="text-gray-700 font-medium">{selectedBooking.created_by || 'System'}</span>
            </div>
            {selectedBooking.updated_at && selectedBooking.updated_at !== selectedBooking.created_at && (
              <div className="flex justify-between items-center">
                <span className="text-gray-500">Updated on</span>
                <span className="text-gray-700">{formatDateTime(selectedBooking.updated_at)}</span>
              </div>
            )}
            {selectedBooking.updated_by && selectedBooking.updated_by !== selectedBooking.created_by && (
              <div className="flex justify-between items-center">
                <span className="text-gray-500">Updated by</span>
                <span className="text-gray-700">{selectedBooking.updated_by}</span>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Footer Actions */}
      <div className="p-5 border-t border-gray-200 bg-white">
        <div className="flex gap-3">
          {/* Edit Button */}
          {onEdit && (
            <button
              onClick={() => onEdit()}
              className="flex-1 bg-yellow-600 text-white py-2.5 rounded-lg font-medium hover:bg-yellow-700 transition-colors"
            >
              Edit Booking
            </button>
          )}
          
          {/* Check In Button */}
          {showCheckIn && (
            <button
              onClick={handleCheckIn}
              disabled={isLoading}
              className="flex-1 bg-green-600 text-white py-2.5 rounded-lg font-medium hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
              Check In
            </button>
          )}
          
          {/* Complete Button */}
          {showComplete && (
            <button
              onClick={handleComplete}
              disabled={isLoading}
              className="flex-1 bg-blue-600 text-white py-2.5 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
              Complete
            </button>
          )}
          
          {/* Cancel Button */}
          {showCancel && (
            <button
              onClick={handleCancel}
              disabled={isLoading}
              className="flex-1 bg-red-600 text-white py-2.5 rounded-lg font-medium hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
          )}
        </div>
      </div>
    </div>
  );
}