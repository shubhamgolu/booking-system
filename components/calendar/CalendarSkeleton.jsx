'use client';

import { memo } from 'react';

const CalendarSkeleton = memo(() => {
  // Create dummy time slots for skeleton
  const timeSlots = [
    '9:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', 
    '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM', 
    '5:00 PM', '6:00 PM', '7:00 PM', '8:00 PM', '9:00 PM'
  ];
  
  // Create dummy therapists
  const therapists = [1, 2, 3, 4, 5, 6];
  
  return (
    <div className="flex h-full overflow-hidden bg-white animate-pulse">
      {/* Time Column Skeleton */}
      <div className="flex-shrink-0 border-r border-gray-200" style={{ width: 100 }}>
        <div className="h-[73px] border-b border-gray-200 bg-gray-100"></div>
        {timeSlots.map((_, idx) => (
          <div key={idx} className="h-[60px] flex items-center justify-end pr-3">
            <div className="w-12 h-3 bg-gray-200 rounded"></div>
          </div>
        ))}
      </div>
      
      {/* Therapists Columns Skeleton */}
      <div className="flex-1 overflow-hidden">
        <div className="flex">
          {therapists.map((_, tIdx) => (
            <div key={tIdx} className="flex-shrink-0 border-r border-gray-200" style={{ width: 320 }}>
              {/* Therapist Header Skeleton */}
              <div className="sticky top-0 z-10 p-3 border-b border-gray-200 bg-white">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-gray-200"></div>
                    <div className="w-16 h-4 bg-gray-200 rounded"></div>
                  </div>
                  <div className="flex gap-1">
                    <div className="w-5 h-4 bg-gray-200 rounded"></div>
                    <div className="w-5 h-4 bg-gray-200 rounded"></div>
                  </div>
                </div>
                <div className="w-12 h-3 bg-gray-200 rounded mt-1"></div>
                <div className="w-16 h-3 bg-gray-200 rounded mt-1"></div>
              </div>
              
              {/* Time Slots Skeleton */}
              <div className="relative" style={{ height: 720 }}>
                {timeSlots.map((_, slotIdx) => (
                  <div
                    key={slotIdx}
                    className="absolute border-b border-gray-100 w-full"
                    style={{ top: `${slotIdx * 60}px`, height: '1px' }}
                  />
                ))}
                
                {/* Random Booking Blocks Skeleton */}
                {[1, 2, 3].map((_, bIdx) => (
                  <div
                    key={bIdx}
                    className="absolute left-1 right-1"
                    style={{
                      top: `${30 + bIdx * 120}px`,
                      height: '60px',
                    }}
                  >
                    <div className="w-full h-full rounded bg-gray-100"></div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
});

CalendarSkeleton.displayName = 'CalendarSkeleton';
export default CalendarSkeleton;