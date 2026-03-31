'use client';

import { memo } from 'react';

const TimeGrid = memo(({ timeSlots }) => {
  // Total height: 12 hours (9 AM to 9 PM) = 720px
  const totalHeight = 720;
  
  return (
    <div className="bg-white border-r border-gray-200 h-full relative">
      {/* Header spacer */}
      <div className="h-[73px] border-b border-gray-200 bg-gray-50 sticky top-0 z-10"></div>
      
      {/* Time slots container */}
      <div className="relative" style={{ height: totalHeight }}>
        {/* Time labels */}
        {timeSlots.map((slot, index) => (
          <div
            key={index}
            className="absolute flex items-center justify-end pr-3 text-xs text-gray-500"
            style={{
              top: `${slot.minutesFromStart - 10}px`,
              height: '20px',
              right: 0,
              left: 0,
            }}
          >
            {slot.time}
          </div>
        ))}
        
        {/* Grid lines at each hour */}
        {timeSlots.map((slot, idx) => (
          <div
            key={`grid-${idx}`}
            className="border-b border-gray-200 absolute w-full"
            style={{ 
              top: `${slot.minutesFromStart}px`,
              height: '1px'
            }}
          />
        ))}
      </div>
    </div>
  );
});

TimeGrid.displayName = 'TimeGrid';
export default TimeGrid;