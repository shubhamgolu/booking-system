'use client';

import { useState, useEffect } from 'react';
import { X, User, Phone, Clock, MapPin, CreditCard } from 'lucide-react';
import useBookingStore from '../../store/bookingStore';

export default function EditBookingPanel({ isOpen, onClose, booking, onSuccess }) {
  const { therapists, services, rooms, updateBooking, fetchBookings, fetchServices, getBookingDetails } = useBookingStore();
  const [isLoading, setIsLoading] = useState(false);
  const [isServicesLoading, setIsServicesLoading] = useState(true);
  const [isBookingLoading, setIsBookingLoading] = useState(true);
  const [fullBooking, setFullBooking] = useState(null);
  const [errors, setErrors] = useState({});
  
  const [formData, setFormData] = useState({
    id: '',
    item_id: '',
    customer_id: '',
    customer_name: '',
    customer_phone: '',
    service_id: '',
    service_name: '',
    therapist_id: '',
    therapist_name: '',
    duration: 60,
    date: '',
    start_time: '',
    end_time: '',
    room: '',
    room_id: '',
    service_request: '',
    notes: '',
    source: 'Walk-in',
    status: '',
    membership: '0'
  });
  
  const requestOptions = ['Soft', 'Medium', 'Hard', 'China', 'Thai', 'Oil', 'No Oil'];
  
  // Fetch complete booking details when panel opens
  useEffect(() => {
    if (isOpen && booking && booking.id) {
      const loadFullBooking = async () => {
        setIsBookingLoading(true);
        try {
          console.log('📋 Fetching full booking details for ID:', booking.id);
          const result = await getBookingDetails(booking.id);
          console.log('📋 Full booking details:', result);
          if (result && result.id) {
            setFullBooking(result);
          } else {
            setFullBooking(booking);
          }
        } catch (error) {
          console.error('Error fetching booking details:', error);
          setFullBooking(booking);
        } finally {
          setIsBookingLoading(false);
        }
      };
      loadFullBooking();
    }
  }, [isOpen, booking, getBookingDetails]);
  
  // Load services when panel opens
  useEffect(() => {
    if (isOpen) {
      const loadServices = async () => {
        setIsServicesLoading(true);
        if (services.length === 0) {
          await fetchServices();
        }
        setIsServicesLoading(false);
      };
      loadServices();
    }
  }, [isOpen, fetchServices, services.length]);
  
  // Set form data when full booking and services are available
  useEffect(() => {
    if (isOpen && fullBooking && !isServicesLoading && !isBookingLoading) {
      // Parse date from start_time
      const startDate = new Date(fullBooking.start_time);
      const dateStr = startDate.toISOString().split('T')[0];
      const timeStr = startDate.toTimeString().slice(0, 5);
      
      console.log('========== EDIT BOOKING DEBUG ==========');
      console.log('1. Full booking object:', fullBooking);
      
      // Get customer_id from multiple possible fields
      const customerId = fullBooking.customer_id || fullBooking.client_id || fullBooking.user_id;
      console.log('2. Customer ID found:', customerId);
      console.log('3. Customer name:', fullBooking.client_name);
      console.log('4. Customer phone:', fullBooking.client_phone);
      
      // Get service_id
      let serviceId = fullBooking.service_id;
      console.log('5. Service ID:', serviceId);
      
      // If service_id is not found, try to find by service_name
      if (!serviceId && fullBooking.service_name) {
        const serviceByName = services.find(s => s.name === fullBooking.service_name);
        if (serviceByName) {
          serviceId = serviceByName.id;
          console.log('6. Found service by name:', serviceId);
        }
      }
      
      // Find the service
      const bookingServiceId = serviceId ? Number(serviceId) : null;
      const matchedService = bookingServiceId ? services.find(s => Number(s.id) === bookingServiceId) : null;
      console.log('7. Matched service:', matchedService);
      
      // Find therapist
      const bookingTherapistId = fullBooking.therapist_id ? Number(fullBooking.therapist_id) : null;
      const matchedTherapist = bookingTherapistId ? therapists.find(t => Number(t.id) === bookingTherapistId) : null;
      console.log('8. Matched therapist:', matchedTherapist);
      
      // Set form data
      const newServiceId = matchedService ? String(matchedService.id) : (serviceId ? String(serviceId) : '');
      const newTherapistId = matchedTherapist ? String(matchedTherapist.id) : (fullBooking.therapist_id ? String(fullBooking.therapist_id) : '');
      
      console.log('9. Setting customer_id to:', customerId);
      console.log('10. Setting service_id to:', newServiceId);
      console.log('11. Setting therapist_id to:', newTherapistId);
      
      setFormData({
        id: fullBooking.id,
        item_id: fullBooking.item_id,
        customer_id: customerId || '',
        customer_name: fullBooking.client_name,
        customer_phone: fullBooking.client_phone,
        service_id: newServiceId,
        service_name: fullBooking.service_name,
        therapist_id: newTherapistId,
        therapist_name: fullBooking.therapist_name,
        duration: fullBooking.duration || 60,
        date: dateStr,
        start_time: timeStr,
        end_time: fullBooking.end_time,
        room: fullBooking.room,
        room_id: '',
        service_request: fullBooking.service_request || '',
        notes: fullBooking.notes || '',
        source: fullBooking.source || 'Walk-in',
        status: fullBooking.status,
        membership: '0'
      });
    }
  }, [isOpen, fullBooking, services, therapists, isServicesLoading, isBookingLoading]);
  
  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };
  
  const handleServiceChange = (serviceId) => {
    const service = services.find(s => String(s.id) === String(serviceId));
    if (service) {
      setFormData(prev => ({
        ...prev,
        service_id: String(service.id),
        service_name: service.name,
        duration: service.duration
      }));
    }
  };
  
  const handleTherapistChange = (therapistId) => {
    const therapist = therapists.find(t => String(t.id) === String(therapistId));
    if (therapist) {
      setFormData(prev => ({
        ...prev,
        therapist_id: String(therapist.id),
        therapist_name: therapist.name
      }));
    }
  };
  
  const calculateEndTime = () => {
    if (!formData.start_time) return '';
    const [hours, minutes] = formData.start_time.split(':');
    const totalMinutes = parseInt(hours) * 60 + parseInt(minutes) + formData.duration;
    const endHours = Math.floor(totalMinutes / 60);
    const endMinutes = totalMinutes % 60;
    return `${endHours.toString().padStart(2, '0')}:${endMinutes.toString().padStart(2, '0')}`;
  };
  
  const formatTime12 = (timeStr) => {
    if (!timeStr) return '';
    const [hours, minutes] = timeStr.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour > 12 ? hour - 12 : (hour === 0 ? 12 : hour);
    return `${displayHour}:${minutes} ${ampm}`;
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrors({});
    
    const endTime = calculateEndTime();
    
    const updateData = {
      id: formData.id,
      item_id: formData.item_id,
      customer_id: formData.customer_id,
      customer_name: formData.customer_name,
      customer_phone: formData.customer_phone,
      service_id: formData.service_id,
      service_name: formData.service_name,
      therapist_id: formData.therapist_id,
      duration: formData.duration,
      service_date: formData.date,
      start_time: formData.start_time,
      end_time: endTime,
      service_request: formData.service_request,
      notes: formData.notes,
      source: formData.source,
      membership: formData.membership,
      room_id: formData.room_id || 223,
      price: '0.00'
    };
    
    console.log('✏️ Submitting update:', updateData);
    console.log('✏️ Customer ID being sent:', updateData.customer_id);
    
    if (!updateData.customer_id) {
      alert('Customer ID is missing. Cannot update booking.');
      setIsLoading(false);
      return;
    }
    
    const result = await updateBooking(formData.id, updateData);
    
    if (result.success) {
      const refreshDate = new Date(formData.date);
      await fetchBookings(refreshDate);
      
      if (onSuccess) onSuccess();
      onClose();
      alert('Booking updated successfully!');
    } else {
      if (result.errors) {
        setErrors(result.errors);
        alert('Validation failed: ' + JSON.stringify(result.errors));
      } else {
        alert('Failed to update booking: ' + result.error);
      }
    }
    
    setIsLoading(false);
  };
  
  if (!isOpen || !booking) return null;
  
  // Show loading while fetching data
  if (isServicesLoading || isBookingLoading) {
    return (
      <div className="fixed inset-y-0 right-0 w-[500px] bg-white shadow-2xl z-50 flex flex-col">
        <div className="flex items-center justify-between p-5 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800">Edit Booking</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-200 rounded-lg">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-500">Loading booking details...</p>
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="fixed inset-y-0 right-0 w-[500px] bg-white shadow-2xl z-50 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-5 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-white">
        <h2 className="text-xl font-semibold text-gray-800">Edit Booking</h2>
        <button onClick={onClose} className="p-1.5 hover:bg-gray-200 rounded-lg">
          <X className="w-5 h-5 text-gray-500" />
        </button>
      </div>
      
      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        {/* Client Information - Read only */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
            <User className="w-4 h-4" /> Client Information
          </h3>
          <input
            type="text"
            value={formData.customer_name}
            disabled
            className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-50 text-gray-600"
          />
          <input
            type="tel"
            value={formData.customer_phone}
            disabled
            className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-50 text-gray-600"
          />
        </div>
        
        {/* Date & Time */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
            <Clock className="w-4 h-4" /> Date & Time
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <input
              type="date"
              value={formData.date}
              onChange={(e) => handleChange('date', e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
            <input
              type="time"
              value={formData.start_time}
              onChange={(e) => handleChange('start_time', e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
        </div>
        
        {/* Service Details */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-gray-700">Service Details</h3>
          <select
            value={formData.service_id}
            onChange={(e) => handleServiceChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          >
            <option value="">Select Service</option>
            {services.map(service => (
              <option key={service.id} value={String(service.id)}>
                {service.duration} Mins {service.name} - ${service.price}
              </option>
            ))}
          </select>
          
          <select
            value={formData.therapist_id}
            onChange={(e) => handleTherapistChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          >
            <option value="">Requested Therapist</option>
            {therapists.map(therapist => (
              <option key={therapist.id} value={String(therapist.id)}>
                {therapist.name} ({therapist.gender === 'female' ? 'Female' : 'Male'})
              </option>
            ))}
          </select>
        </div>
        
        {/* Request Options */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-gray-700">Select Request(s)</h3>
          <div className="flex flex-wrap gap-2">
            {requestOptions.map((request) => (
              <button
                key={request}
                type="button"
                onClick={() => handleChange('service_request', request)}
                className={`px-3 py-1 text-sm rounded-full transition-colors ${
                  formData.service_request === request
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {request}
              </button>
            ))}
          </div>
        </div>
        
        {/* Payment Method */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
            <CreditCard className="w-4 h-4" /> Payment Method
          </h3>
          <select
            value={formData.source}
            onChange={(e) => handleChange('source', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="Walk-in">Walk-in</option>
            <option value="WhatsApp">WhatsApp</option>
            <option value="By Phone">By Phone</option>
            <option value="Online">Online Booking</option>
          </select>
        </div>
        
        {/* Notes */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-gray-700">Notes (Optional)</h3>
          <textarea
            rows="3"
            placeholder="Special requests, allergies, or additional notes..."
            value={formData.notes}
            onChange={(e) => handleChange('notes', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>
      
      {/* Footer */}
      <div className="p-5 border-t border-gray-200 bg-gray-50">
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={isLoading || !formData.service_id || !formData.therapist_id || !formData.start_time}
            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50"
          >
            {isLoading ? 'Updating...' : 'Update Booking'}
          </button>
        </div>
      </div>
    </div>
  );
}