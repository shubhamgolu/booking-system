// Color constants based on gender
export const COLORS = {
  female: '#EC4899', // Pink
  male: '#3B82F6',   // Blue
};

export const getTherapistColor = (gender) => {
  return gender === 'female' ? COLORS.female : COLORS.male;
};

// Service types with durations
export const SERVICES = [
  { value: 'tui_na', label: 'Tui Na / Acupressure', duration: 90 },
  { value: 'slimming', label: 'Slimming Massage', duration: 60 },
  { value: 'kids_tui_na', label: 'Tui Na for Kids', duration: 60 },
  { value: 'head_massage', label: 'Head Massage', duration: 30 },
  { value: 'foot_reflexology', label: 'Foot Reflexology', duration: 45 },
  { value: 'aroma', label: 'Aromatherapy', duration: 60 },
  { value: 'deep_tissue', label: 'Deep Tissue', duration: 60 },
  { value: 'hot_stone', label: 'Hot Stone', duration: 75 },
];

// Room types
export const ROOMS = [
  { value: 'room_101', label: 'Room 101' },
  { value: 'room_102', label: 'Room 102' },
  { value: 'room_103', label: 'Room 103' },
  { value: 'couples_806', label: '806 Couples Room' },
  { value: 'vip_suite', label: 'VIP Suite' },
];

// Duration options
export const DURATIONS = [
  { value: 30, label: '30 minutes' },
  { value: 45, label: '45 minutes' },
  { value: 60, label: '60 minutes' },
  { value: 75, label: '75 minutes' },
  { value: 90, label: '90 minutes' },
  { value: 120, label: '120 minutes' },
];

// Request types
export const REQUEST_TYPES = [
  { value: 'soft', label: 'Soft' },
  { value: 'medium', label: 'Medium' },
  { value: 'hard', label: 'Hard' },
  { value: 'china', label: 'China' },
  { value: 'thai', label: 'Thai' },
];

// Booking status
export const BOOKING_STATUS = {
  pending: { label: 'Pending', color: '#F59E0B', bg: '#FEF3C7' },
  confirmed: { label: 'Confirmed', color: '#10B981', bg: '#D1FAE5' },
  checked_in: { label: 'Checked In', color: '#3B82F6', bg: '#DBEAFE' },
  completed: { label: 'Completed', color: '#6B7280', bg: '#F3F4F6' },
  cancelled: { label: 'Cancelled', color: '#EF4444', bg: '#FEE2E2' },
};