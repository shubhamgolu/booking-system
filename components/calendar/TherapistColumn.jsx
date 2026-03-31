'use client';

import { memo, useMemo } from 'react';
import BookingBlock from './BookingBlock';
import { getTherapistColor } from '../../utils/constants';
import { getBookingTopPosition } from '../../utils/dateUtils';

const TherapistColumn = memo(({ therapist, bookings, timeSlots }) => {
  // Total height: 12 hours (9 AM to 9 PM) = 720px
  const totalHeight = 720;
  
  const therapistColor = useMemo(() => {
    return getTherapistColor(therapist.gender);
  }, [therapist.gender]);
  
  const displayName = useMemo(() => {
    return therapist.alias || therapist.name;
  }, [therapist.alias, therapist.name]);
  
  // Process bookings with correct position
  const validBookings = useMemo(() => {
    const processed = [...(bookings || [])]
      .filter(b => b && b.start_time)
      .map(b => {
        // Extract hour and minute from start_time
        let hour = 0;
        let minute = 0;
        
        if (typeof b.start_time === 'string') {
          let timeStr = b.start_time;
          if (timeStr.includes(' ')) {
            timeStr = timeStr.split(' ')[1];
          }
          const timeParts = timeStr.split(':');
          if (timeParts.length >= 2) {
            hour = parseInt(timeParts[0]);
            minute = parseInt(timeParts[1]);
          }
        }
        
        // Calculate minutes from 9 AM
        const minutesFrom9AM = ((hour - 9) * 60) + minute;
        
        console.log(`📌 ${b.client_name}: ${hour}:${minute} = ${minutesFrom9AM}px`);
        
        return {
          ...b,
          hour,
          minute,
          topPosition: minutesFrom9AM,
          displayKey: b.uniqueId || `${b.id}_${b.item_id || 0}`
        };
      })
      .filter(b => b.topPosition >= 0 && b.topPosition <= totalHeight)
      .sort((a, b) => a.topPosition - b.topPosition);
    
    console.log(`📌 ${displayName}: ${processed.length} bookings`);
    return processed;
  }, [bookings, displayName, totalHeight]);
  
  return (
    <div className="relative bg-white h-full">
      {/* Header */}
      <div 
        className="sticky top-0 z-10 p-3 border-b border-gray-200 bg-white"
        style={{ backgroundColor: `${therapistColor}10` }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div 
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: therapistColor }}
            />
            <span className="font-medium text-gray-900">{displayName}</span>
          </div>
          <div className="flex gap-1">
            <span className="text-xs text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">T</span>
            <span className="text-xs text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">R</span>
          </div>
        </div>
        <div className="text-xs mt-1" style={{ color: therapistColor }}>
          {therapist.gender === 'female' ? '👩 Female' : '👨 Male'}
        </div>
        <div className="text-[10px] text-gray-400 mt-1">
          {validBookings.length} {validBookings.length === 1 ? 'booking' : 'bookings'}
        </div>
      </div>
      
      {/* Time Slots Container */}
      <div className="relative" style={{ height: totalHeight }}>
        {/* Grid Lines */}
        <div className="absolute inset-0 pointer-events-none">
          {timeSlots.map((slot, idx) => (
            <div
              key={idx}
              className="border-b border-gray-200 absolute w-full"
              style={{ 
                top: `${slot.minutesFromStart}px`,
                height: '1px'
              }}
            />
          ))}
        </div>
        
        {/* Bookings */}
        {validBookings.map((booking) => (
          <div
            key={booking.displayKey}
            className="absolute left-1 right-1"
            style={{
              top: `${booking.topPosition}px`,
              height: `${booking.duration}px`,
            }}
          >
            <BookingBlock
              booking={booking}
              startTime={booking.start_time}
              duration={booking.duration}
              hour={booking.hour}
              minute={booking.minute}
            />
          </div>
        ))}
      </div>
    </div>
  );
});

TherapistColumn.displayName = 'TherapistColumn';
export default TherapistColumn;