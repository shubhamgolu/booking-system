'use client';

import { format } from 'date-fns';
import { Edit, Trash2, Calendar, Clock, User, MapPin, FileText } from 'lucide-react';
import { getTherapistColor } from '../../utils/constants';

export default function BookingDetails({ booking, onEdit, onCancel }) {
  return (
    <div className="space-y-4">
      {/* Booking Header */}
      <div className="border-b pb-3">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="text-lg font-semibold">{booking.client_name}</h3>
            <p className="text-sm text-gray-500">Booking #{booking.id}</p>
          </div>
          <div className="flex space-x-1">
            <button
              onClick={onEdit}
              className="p-2 hover:bg-gray-100 rounded-lg"
            >
              <Edit className="w-4 h-4 text-gray-600" />
            </button>
            <button
              onClick={onCancel}
              className="p-2 hover:bg-red-50 rounded-lg"
            >
              <Trash2 className="w-4 h-4 text-red-600" />
            </button>
          </div>
        </div>
      </div>
      
      {/* Booking Info */}
      <div className="space-y-3">
        <div className="flex items-start space-x-3">
          <Calendar className="w-5 h-5 text-gray-400 mt-0.5" />
          <div>
            <p className="text-sm font-medium">Date & Time</p>
            <p className="text-sm text-gray-600">
              {format(new Date(booking.start_time), 'EEEE, MMMM d, yyyy')}
            </p>
            <p className="text-sm text-gray-600">
              {format(new Date(booking.start_time), 'h:mm a')} - 
              {format(new Date(new Date(booking.start_time).getTime() + booking.duration * 60000), 'h:mm a')}
            </p>
          </div>
        </div>
        
        <div className="flex items-start space-x-3">
          <User className="w-5 h-5 text-gray-400 mt-0.5" />
          <div>
            <p className="text-sm font-medium">Therapist</p>
            <div className="flex items-center space-x-2 mt-1">
              <div 
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: getTherapistColor(booking.therapist?.gender) }}
              ></div>
              <p className="text-sm text-gray-600">
                {booking.therapist?.name || 'Not assigned'}
              </p>
            </div>
          </div>
        </div>
        
        <div className="flex items-start space-x-3">
          <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
          <div>
            <p className="text-sm font-medium">Room</p>
            <p className="text-sm text-gray-600">{booking.room || 'Not assigned'}</p>
          </div>
        </div>
        
        <div className="flex items-start space-x-3">
          <FileText className="w-5 h-5 text-gray-400 mt-0.5" />
          <div>
            <p className="text-sm font-medium">Service</p>
            <p className="text-sm text-gray-600">{booking.service_name}</p>
            <p className="text-sm text-gray-500">{booking.duration} minutes</p>
          </div>
        </div>
      </div>
      
      {/* Notes */}
      {booking.notes && (
        <div className="border-t pt-3">
          <p className="text-sm font-medium mb-1">Notes</p>
          <p className="text-sm text-gray-600">{booking.notes}</p>
        </div>
      )}
      
      {/* Metadata */}
      <div className="border-t pt-3 text-xs text-gray-500 space-y-1">
        <p>Booked on: {format(new Date(booking.created_at), 'PPP p')}</p>
        <p>Booked by: {booking.created_by || 'System'}</p>
        {booking.updated_at && (
          <p>Updated on: {format(new Date(booking.updated_at), 'PPP p')}</p>
        )}
      </div>
    </div>
  );
}