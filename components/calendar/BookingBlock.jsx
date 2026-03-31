'use client';

import { memo, useMemo } from 'react';
import useBookingStore from '../../store/bookingStore';
import { getTherapistColor } from '../../utils/constants';

const BookingBlock = memo(({ booking, startTime, duration, hour, minute }) => {
  const { setSelectedBooking } = useBookingStore();
  
  const formatTimeRange = () => {
    // Calculate end time
    let endHour = hour;
    let endMinute = minute + duration;
    while (endMinute >= 60) {
      endHour++;
      endMinute -= 60;
    }
    
    const formatTime12 = (h, m) => {
      const ampm = h >= 12 ? 'PM' : 'AM';
      const displayHour = h % 12 || 12;
      return `${displayHour}:${m.toString().padStart(2, '0')} ${ampm}`;
    };
    
    return `${formatTime12(hour, minute)} - ${formatTime12(endHour, endMinute)}`;
  };
  
  const therapistColor = useMemo(() => {
    const gender = booking.therapist?.gender || 
                   (booking.therapist_name?.toLowerCase().includes('lily') ? 'female' : 'male');
    return getTherapistColor(gender);
  }, [booking.therapist?.gender, booking.therapist_name]);
  
  const therapistName = useMemo(() => {
    return booking.therapist_name || 'Not assigned';
  }, [booking.therapist_name]);
  
  const handleClick = () => {
    setSelectedBooking(booking);
  };
  
  if (!booking) return null;
  
  return (
    <div
      onClick={handleClick}
      className="w-full h-full rounded cursor-pointer transition-all hover:shadow-md overflow-hidden flex flex-col justify-center px-1.5 py-1"
      style={{
        backgroundColor: `${therapistColor}15`,
        borderLeft: `3px solid ${therapistColor}`,
      }}
    >
      <div className="text-[9px] font-semibold text-gray-600 truncate flex items-center gap-1">
        <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: therapistColor }} />
        <span>{therapistName}</span>
      </div>
      <div className="text-[10px] font-bold text-gray-800 truncate">
        {duration}min {booking.service_name?.substring(0, 18)}
      </div>
      <div className="text-[9px] text-gray-700 truncate font-medium">
        {booking.client_name}
      </div>
      <div className="text-[8px] text-gray-500 truncate">
        {formatTimeRange()}
      </div>
    </div>
  );
});

BookingBlock.displayName = 'BookingBlock';
export default BookingBlock;