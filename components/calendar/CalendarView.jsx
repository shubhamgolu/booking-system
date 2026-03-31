'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import TherapistColumn from './TherapistColumn';
import TimeGrid from './TimeGrid';
import useBookingStore from '../../store/bookingStore';
import { generateTimeSlots, groupBookingsByTherapist } from '../../utils/dateUtils';

export default function CalendarView({ selectedDate, searchQuery, onBookingClick }) {
  const { 
    bookings, 
    therapists, 
    isLoading, 
    error 
  } = useBookingStore();
  
  const mainScrollRef = useRef(null);
  const timeGridRef = useRef(null);
  const isScrollingRef = useRef(false);
  
  // Generate time slots (9 AM to 9 PM)
  const timeSlots = useMemo(() => generateTimeSlots(), []);
  
  // Group bookings by therapist
  const groupedBookings = useMemo(() => {
    const grouped = {};
    
    therapists.forEach(therapist => {
      grouped[therapist.id] = [];
    });
    
    bookings.forEach(booking => {
      let matchedTherapist = null;
      
      if (booking.therapist_id) {
        matchedTherapist = therapists.find(t => t.id === booking.therapist_id);
      }
      
      if (!matchedTherapist && booking.therapist_name) {
        const nameLower = booking.therapist_name.toLowerCase();
        matchedTherapist = therapists.find(t => 
          t.name?.toLowerCase() === nameLower || 
          t.alias?.toLowerCase() === nameLower
        );
      }
      
      if (matchedTherapist) {
        grouped[matchedTherapist.id].push(booking);
      }
    });
    
    return grouped;
  }, [bookings, therapists]);
  
  // Handle scroll - sync both containers
  const handleScroll = useCallback((e) => {
    if (isScrollingRef.current) return;
    isScrollingRef.current = true;
    
    const scrollTop = e.target.scrollTop;
    const scrollLeft = e.target.scrollLeft;
    
    // Sync time grid vertical scroll
    if (timeGridRef.current && timeGridRef.current.scrollTop !== scrollTop) {
      timeGridRef.current.scrollTop = scrollTop;
    }
    
    // Sync main container horizontal scroll with time grid (if needed)
    if (mainScrollRef.current && mainScrollRef.current.scrollLeft !== scrollLeft) {
      mainScrollRef.current.scrollLeft = scrollLeft;
    }
    
    setTimeout(() => {
      isScrollingRef.current = false;
    }, 50);
  }, []);
  
  // Sync from time grid to main container
  const handleTimeGridScroll = useCallback((e) => {
    if (isScrollingRef.current) return;
    isScrollingRef.current = true;
    
    const scrollTop = e.target.scrollTop;
    
    if (mainScrollRef.current && mainScrollRef.current.scrollTop !== scrollTop) {
      mainScrollRef.current.scrollTop = scrollTop;
    }
    
    setTimeout(() => {
      isScrollingRef.current = false;
    }, 50);
  }, []);
  
  const CONTAINER_HEIGHT = typeof window !== 'undefined' ? window.innerHeight - 200 : 600;
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center text-red-600">
          <p>Error: {error}</p>
        </div>
      </div>
    );
  }
  
  if (therapists.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center text-gray-500">
          <p>No therapists found</p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="flex h-full overflow-hidden bg-white">
      {/* Time Column - will scroll with main container */}
      <div 
        ref={timeGridRef}
        className="flex-shrink-0 overflow-y-auto scrollbar-hide bg-white border-r border-gray-200"
        style={{ width: 100, height: CONTAINER_HEIGHT }}
        onScroll={handleTimeGridScroll}
      >
        <TimeGrid timeSlots={timeSlots} />
      </div>
      
      {/* Therapists Columns - Main scroll container */}
      <div 
        ref={mainScrollRef}
        className="flex-1 overflow-auto"
        style={{ height: CONTAINER_HEIGHT }}
        onScroll={handleScroll}
      >
        <div className="flex">
          {therapists.map(therapist => {
            const therapistBookings = groupedBookings[therapist.id] || [];
            return (
              <div 
                key={therapist.id} 
                className="flex-shrink-0 border-r border-gray-200"
                style={{ width: 320 }}
              >
                <TherapistColumn
                  therapist={therapist}
                  bookings={therapistBookings}
                  timeSlots={timeSlots}
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}