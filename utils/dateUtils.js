// Generate time slots from 9 AM to 9 PM (1-hour intervals)
export const generateTimeSlots = () => {
  const slots = [];
  const startHour = 9;
  const endHour = 21; // 9 PM
  
  for (let hour = startHour; hour <= endHour; hour++) {
    let displayHour = hour;
    let ampm = 'AM';
    if (hour >= 12) {
      ampm = 'PM';
      if (hour > 12) displayHour = hour - 12;
    }
    // Calculate minutes from start (9 AM = 0 minutes)
    const minutesFromStart = (hour - startHour) * 60;
    
    slots.push({
      hour,
      displayHour,
      ampm,
      time: `${displayHour}:00 ${ampm}`,
      minutesFromStart: minutesFromStart,
    });
  }
  
  return slots;
};

// Calculate booking top position (1 minute = 1px, 9 AM = 0px)
export const getBookingTopPosition = (startTime) => {
  if (!startTime) return 0;
  
  // Parse time string
  let hour = 0;
  let minute = 0;
  
  try {
    // Handle format like "2026-03-25 09:30:00"
    if (typeof startTime === 'string') {
      // Extract time part
      let timeStr = startTime;
      if (timeStr.includes(' ')) {
        timeStr = timeStr.split(' ')[1];
      }
      
      // Parse time like "09:30:00"
      const timeParts = timeStr.split(':');
      if (timeParts.length >= 2) {
        hour = parseInt(timeParts[0]);
        minute = parseInt(timeParts[1]);
      }
      
      // If hour is 0, it might be 12 AM, but we only have 9 AM to 9 PM
      if (hour === 0) hour = 12;
    }
  } catch (e) {
    console.error('Error parsing time:', startTime, e);
    return 0;
  }
  
  // Calculate minutes from 9 AM
  // 9:00 AM = 0 minutes
  // 9:30 AM = 30 minutes
  // 10:00 AM = 60 minutes
  // 11:00 AM = 120 minutes
  const minutesFrom9AM = ((hour - 9) * 60) + minute;
  
  console.log(`⏰ Time: ${hour}:${minute} = ${minutesFrom9AM}px from top`);
  
  // Don't show bookings before 9 AM
  if (minutesFrom9AM < 0) return 0;
  
  return minutesFrom9AM;
};

// Format time range for display
export const formatTimeRange = (startTime, duration) => {
  if (!startTime) return '';
  
  let hour = 0;
  let minute = 0;
  
  try {
    if (typeof startTime === 'string') {
      let timeStr = startTime;
      if (timeStr.includes(' ')) {
        timeStr = timeStr.split(' ')[1];
      }
      const timeParts = timeStr.split(':');
      if (timeParts.length >= 2) {
        hour = parseInt(timeParts[0]);
        minute = parseInt(timeParts[1]);
      }
      if (hour === 0) hour = 12;
    }
  } catch (e) {
    return '';
  }
  
  const startDate = new Date();
  startDate.setHours(hour, minute, 0);
  const endDate = new Date(startDate.getTime() + (duration * 60000));
  
  const formatTime12 = (date) => {
    let hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;
    return `${hours}:${minutes.toString().padStart(2, '0')} ${ampm}`;
  };
  
  return `${formatTime12(startDate)} - ${formatTime12(endDate)}`;
};

export const groupBookingsByTherapist = (bookings, therapists) => {
  const grouped = {};
  const bookingsArray = Array.isArray(bookings) ? bookings : [];
  const therapistsArray = Array.isArray(therapists) ? therapists : [];
  
  therapistsArray.forEach(therapist => {
    grouped[therapist.id] = [];
  });
  
  bookingsArray.forEach(booking => {
    const therapistId = booking.therapist_id;
    if (therapistId && grouped[therapistId]) {
      grouped[therapistId].push(booking);
    }
  });
  
  return grouped;
};