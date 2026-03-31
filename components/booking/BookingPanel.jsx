'use client';

import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import BookingForm from './BookingForm';
import BookingDetails from './BookingDetails';
import useBookingStore from '../../store/bookingStore';

export default function BookingPanel({ isOpen, onClose }) {
  const { selectedBooking, updateBooking, cancelBooking } = useBookingStore();
  const [isEditing, setIsEditing] = useState(false);
  
  useEffect(() => {
    setIsEditing(false);
  }, [selectedBooking]);
  
  if (!isOpen) return null;
  
  const handleUpdate = async (data) => {
    await updateBooking(selectedBooking.id, data);
    setIsEditing(false);
  };
  
  const handleCancel = async () => {
    if (confirm('Are you sure you want to cancel this booking?')) {
      await cancelBooking(selectedBooking.id);
      onClose();
    }
  };
  
  return (
    <div className="fixed inset-y-0 right-0 w-96 bg-white shadow-xl z-50 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <h2 className="text-lg font-semibold">
          {isEditing ? 'Edit Booking' : 'Booking Details'}
        </h2>
        <button
          onClick={onClose}
          className="p-1 hover:bg-gray-100 rounded"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
      
      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {selectedBooking && (
          isEditing ? (
            <BookingForm
              initialData={selectedBooking}
              onSubmit={handleUpdate}
              onCancel={() => setIsEditing(false)}
            />
          ) : (
            <BookingDetails
              booking={selectedBooking}
              onEdit={() => setIsEditing(true)}
              onCancel={handleCancel}
            />
          )
        )}
      </div>
    </div>
  );
}