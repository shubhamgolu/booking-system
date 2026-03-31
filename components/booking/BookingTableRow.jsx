'use client';

import { useState } from 'react';
import { Edit, Trash2, CheckCircle, Phone, MapPin } from 'lucide-react';
import { getTherapistColor } from '../../utils/constants';

export default function BookingTableRow({ booking, onEdit, onCancel, onCheckIn }) {
  const [isExpanded, setIsExpanded] = useState(false);
  
  const formatTimeRange = (startTime, duration) => {
    const start = new Date(startTime);
    const end = new Date(start.getTime() + (duration * 60000));
    
    const formatTime12 = (date) => {
      let hours = date.getHours();
      const minutes = date.getMinutes();
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12 || 12;
      return `${hours.toString().padStart(2, '0')}.${minutes.toString().padStart(2, '0')} ${ampm}`;
    };
    
    return `${formatTime12(start)} - ${formatTime12(end)}`;
  };
  
  const getStatusBadge = (status) => {
    switch(status) {
      case 'Confirmed':
        return <span className="px-2 py-0.5 text-xs bg-green-100 text-green-700 rounded">Confirmed</span>;
      case 'Check-in':
        return <span className="px-2 py-0.5 text-xs bg-blue-100 text-blue-700 rounded">Checked in</span>;
      case 'Completed':
        return <span className="px-2 py-0.5 text-xs bg-gray-100 text-gray-700 rounded">Completed</span>;
      case 'Cancelled':
        return <span className="px-2 py-0.5 text-xs bg-red-100 text-red-700 rounded">Cancelled</span>;
      default:
        return <span className="px-2 py-0.5 text-xs bg-gray-100 text-gray-700 rounded">{status}</span>;
    }
  };
  
  const therapistColor = getTherapistColor(booking.therapist?.gender || 
    (booking.therapist_name?.toLowerCase().includes('lily') ? 'female' : 'male'));
  
  // Get hour slot for grouping (1-hour slots)
  const getHourSlot = () => {
    const start = new Date(booking.start_time);
    const hour = start.getHours();
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour > 12 ? hour - 12 : (hour === 0 ? 12 : hour);
    return `${displayHour.toString().padStart(2, '0')}.00 ${ampm}`;
  };
  
  const hourSlot = getHourSlot();
  
  return (
    <div className="border-b border-gray-200 hover:bg-gray-50 transition-colors">
      {/* Main Row */}
      <div className="px-4 py-3">
        {/* Time Row */}
        <div className="flex items-center gap-2 mb-2">
          <span className="text-sm font-semibold text-gray-700">{hourSlot}</span>
          <span className="text-xs text-gray-400">{booking.duration}M</span>
        </div>
        
        {/* Booking Card */}
        <div className="flex items-start gap-4">
          {/* Therapist Info */}
          <div className="w-32 flex-shrink-0">
            <div className="flex items-center gap-2">
              <div 
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: therapistColor }}
              />
              <span className="text-sm font-medium text-gray-900">
                {booking.therapist_name || 'Not assigned'}
              </span>
            </div>
            <div className="text-xs text-gray-500 mt-0.5 ml-4">
              {booking.therapist?.gender === 'female' ? 'Female' : 'Male'}
            </div>
          </div>
          
          {/* Service Details */}
          <div className="flex-1">
            <div className="text-sm font-semibold text-gray-900">
              {booking.duration} Min {booking.service_name || 'Massage'}
            </div>
            <div className="text-xs text-gray-500 mt-0.5">
              {booking.client_name}
            </div>
          </div>
          
          {/* Client Info */}
          <div className="w-32 flex-shrink-0">
            <div className="text-sm text-gray-700">
              {booking.client_gender === 'female' ? '👩 Female' : '👨 Male'}
            </div>
            {booking.client_age && (
              <div className="text-xs text-gray-400">Age {booking.client_age}</div>
            )}
          </div>
          
          {/* Phone */}
          <div className="w-28 flex-shrink-0">
            <div className="flex items-center gap-1 text-sm text-gray-600">
              <Phone className="w-3 h-3" />
              <span>{booking.client_phone || 'N/A'}</span>
            </div>
          </div>
          
          {/* Actions */}
          <div className="w-24 flex-shrink-0 flex items-center gap-1">
            {booking.status === 'Confirmed' && (
              <button
                onClick={() => onCheckIn(booking)}
                className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                title="Check In"
              >
                <CheckCircle className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={() => onEdit(booking)}
              className="p-1.5 text-gray-600 hover:bg-gray-100 rounded transition-colors"
              title="Edit"
            >
              <Edit className="w-4 h-4" />
            </button>
            {booking.status !== 'Cancelled' && booking.status !== 'Completed' && (
              <button
                onClick={() => onCancel(booking)}
                className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors"
                title="Cancel"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
          
          {/* Expand Button */}
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1 text-gray-400 hover:text-gray-600"
          >
            <svg className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </div>
        
        {/* Status Row */}
        <div className="mt-2">
          {getStatusBadge(booking.status)}
        </div>
      </div>
      
      {/* Expanded Details */}
      {isExpanded && (
        <div className="px-4 py-3 bg-gray-50 border-t border-gray-100 ml-36">
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div>
              <p className="text-xs text-gray-500">Time</p>
              <p className="text-sm text-gray-700">{formatTimeRange(booking.start_time, booking.duration)}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Booked on</p>
              <p className="text-sm text-gray-700">
                {booking.created_at ? new Date(booking.created_at).toLocaleString() : 'N/A'}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Booked by</p>
              <p className="text-sm text-gray-700">{booking.created_by || 'System'}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Source</p>
              <p className="text-sm text-gray-700">{booking.source || 'Walk-in'}</p>
            </div>
            {booking.room && (
              <div>
                <p className="text-xs text-gray-500">Room</p>
                <p className="text-sm text-gray-700 flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  {booking.room}
                </p>
              </div>
            )}
            {booking.notes && (
              <div className="col-span-3">
                <p className="text-xs text-gray-500">Notes</p>
                <p className="text-sm text-gray-700">{booking.notes}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}