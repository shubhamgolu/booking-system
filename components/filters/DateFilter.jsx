'use client';

import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import { format } from 'date-fns';

export default function DateFilter({ selectedDate, onDateChange }) {
  const goToPreviousDay = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(selectedDate.getDate() - 1);
    onDateChange(newDate);
  };
  
  const goToNextDay = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(selectedDate.getDate() + 1);
    onDateChange(newDate);
  };
  
  const goToToday = () => {
    onDateChange(new Date());
  };
  
  return (
    <div className="flex items-center space-x-2">
      <button
        onClick={goToPreviousDay}
        className="p-2 hover:bg-gray-100 rounded-lg"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      
      <button
        onClick={goToToday}
        className="px-3 py-2 text-sm font-medium hover:bg-gray-100 rounded-lg"
      >
        Today
      </button>
      
      <div className="flex items-center space-x-2 px-3 py-2 bg-gray-100 rounded-lg">
        <Calendar className="w-4 h-4 text-gray-500" />
        <span className="text-sm font-medium">
          {format(selectedDate, 'EEEE, MMMM d, yyyy')}
        </span>
      </div>
      
      <button
        onClick={goToNextDay}
        className="p-2 hover:bg-gray-100 rounded-lg"
      >
        <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  );
}