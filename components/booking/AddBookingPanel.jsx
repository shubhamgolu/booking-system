'use client';

import { useState, useEffect, useRef } from 'react';
import { X, User, Phone, Clock, MapPin, CreditCard, ChevronDown } from 'lucide-react';
import useBookingStore from '../../store/bookingStore';
import ClientSearch from './ClientSearch';

export default function AddBookingPanel({ isOpen, onClose, onSuccess }) {
  const { therapists, services, rooms, fetchServices, fetchRooms, createBooking, fetchBookings, bookings } = useBookingStore();
  const [isLoading, setIsLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [errors, setErrors] = useState({});
  const [showClientSearch, setShowClientSearch] = useState(false);
  const clientSearchRef = useRef(null);
  
  const [formData, setFormData] = useState({
    customer_id: '',
    customer_name: '',
    customer_phone: '',
    service_id: '',
    service_name: '',
    therapist_id: '',
    duration: 60,
    date: '',
    start_time: '',
    room: '',
    room_id: '',
    service_request: '',
    notes: '',
    source: 'Walk-in'
  });
  
  const requestOptions = ['Soft', 'Medium', 'Hard', 'China', 'Thai', 'Oil', 'No Oil'];
  
  // Log bookings count to verify refresh
  useEffect(() => {
    console.log('📊 Current bookings count:', bookings.length);
  }, [bookings]);
  
  useEffect(() => {
    if (isOpen) {
      const today = new Date();
      setSelectedDate(today);
      setFormData(prev => ({
        ...prev,
        date: today.toISOString().split('T')[0]
      }));
      
      fetchServices();
      fetchRooms(1, today, 60);
    }
  }, [isOpen, fetchServices, fetchRooms]);
  
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (clientSearchRef.current && !clientSearchRef.current.contains(event.target)) {
        setShowClientSearch(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  
  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };
  
  const handleSelectClient = (client) => {
    setFormData(prev => ({
      ...prev,
      customer_id: client.id,
      customer_name: client.name,
      customer_phone: client.contact_number
    }));
  };
  
  const handleServiceChange = (serviceId) => {
    const service = services.find(s => s.id == serviceId);
    if (service) {
      setFormData(prev => ({
        ...prev,
        service_id: service.id,
        service_name: service.name,
        duration: service.duration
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
    
    const bookingData = {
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
    };
    
    console.log('📝 Submitting booking:', bookingData);
    
    const result = await createBooking(bookingData);
    
    console.log('📝 Create result:', result);
    
    if (result.success) {
      console.log('✅ Booking created! Refreshing...');
      
      // Force refresh by calling fetchBookings directly
      const refreshDate = new Date(formData.date);
      await fetchBookings(refreshDate);
      
      // Call onSuccess callback if provided
      if (onSuccess) {
        await onSuccess();
      }
      
      // Reset form
      setFormData({
        customer_id: '',
        customer_name: '',
        customer_phone: '',
        service_id: '',
        service_name: '',
        therapist_id: '',
        duration: 60,
        date: new Date().toISOString().split('T')[0],
        start_time: '',
        room: '',
        room_id: '',
        service_request: '',
        notes: '',
        source: 'Walk-in'
      });
      
      // Close panel
      onClose();
      alert('Booking created successfully!');
    } else {
      console.log('❌ Booking failed:', result.error);
      if (result.errors) {
        setErrors(result.errors);
        alert('Validation failed: ' + JSON.stringify(result.errors));
      } else {
        alert('Failed to create booking: ' + result.error);
      }
    }
    
    setIsLoading(false);
  };
  
  if (!isOpen) return null;
  
  return (
    <div className="fixed inset-y-0 right-0 w-[500px] bg-white shadow-2xl z-50 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-5 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-white">
        <h2 className="text-xl font-semibold text-gray-800">New Booking</h2>
        <button onClick={onClose} className="p-1.5 hover:bg-gray-200 rounded-lg">
          <X className="w-5 h-5 text-gray-500" />
        </button>
      </div>
      
      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        {/* Client Selection */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
            <User className="w-4 h-4" /> Client
          </h3>
          <div className="relative" ref={clientSearchRef}>
            <div
              onClick={() => setShowClientSearch(!showClientSearch)}
              className="flex items-center justify-between p-3 border border-gray-300 rounded-lg cursor-pointer hover:border-blue-400 transition-colors"
            >
              {formData.customer_name ? (
                <div>
                  <p className="text-sm font-medium text-gray-800">{formData.customer_name}</p>
                  <p className="text-xs text-gray-500">{formData.customer_phone}</p>
                </div>
              ) : (
                <p className="text-sm text-gray-400">Select or search client...</p>
              )}
              <ChevronDown className="w-4 h-4 text-gray-400" />
            </div>
            {showClientSearch && (
              <ClientSearch
                onSelectClient={handleSelectClient}
                onClose={() => setShowClientSearch(false)}
              />
            )}
          </div>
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
              className="px-3 py-2 border border-gray-300 rounded-lg"
              required
            />
            <input
              type="time"
              value={formData.start_time}
              onChange={(e) => handleChange('start_time', e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg"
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
            className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            required
          >
            <option value="">Select Service</option>
            {services.map(service => (
              <option key={service.id} value={service.id}>
                {service.duration} Mins {service.name} - ${service.price}
              </option>
            ))}
          </select>
          
          <select
            value={formData.therapist_id}
            onChange={(e) => handleChange('therapist_id', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            required
          >
            <option value="">Requested Therapist</option>
            {therapists.map(therapist => (
              <option key={therapist.id} value={therapist.id}>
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
            className="w-full px-3 py-2 border border-gray-300 rounded-lg"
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
            className="w-full px-3 py-2 border border-gray-300 rounded-lg resize-none"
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
            disabled={isLoading || !formData.customer_id || !formData.service_id || !formData.therapist_id || !formData.start_time}
            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50"
          >
            {isLoading ? 'Creating...' : 'Create Booking'}
          </button>
        </div>
      </div>
    </div>
  );
}