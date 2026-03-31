'use client';

import { useState } from 'react';
import { Bell, User, LogOut, Plus } from 'lucide-react';
import useAuthStore from '../../store/authStore';
import { authService } from '../../services/auth';
import AddBookingPanel from '../booking/AddBookingPanel';

export default function Header({ onAddBooking }) {
  const { user } = useAuthStore();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showAddBooking, setShowAddBooking] = useState(false);
  
  const handleLogout = () => {
    authService.logout();
  };
  
  const handleAddBooking = () => {
    setShowAddBooking(true);
  };
  
  const handleBookingSuccess = () => {
    if (onAddBooking) onAddBooking();
  };
  
  return (
    <>
      <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-6">
        <div className="flex items-center gap-4">
          <h2 className="text-lg font-semibold text-gray-800">Dashboard</h2>
          <button
            onClick={handleAddBooking}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            New Booking
          </button>
        </div>
        
        <div className="flex items-center space-x-4">
          <button className="relative p-2 text-gray-400 hover:text-gray-600">
            <Bell className="w-5 h-5" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>
          
          <div className="relative">
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="flex items-center space-x-2 p-2 hover:bg-gray-100 rounded-lg"
            >
              <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white">
                {user?.name?.charAt(0) || 'U'}
              </div>
              <span className="text-sm font-medium text-gray-700 hidden md:block">
                {user?.name || 'User'}
              </span>
            </button>
            
            {showDropdown && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg border border-gray-200 z-20">
                <div className="py-1">
                  <a href="/profile" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                    Profile
                  </a>
                  <button
                    onClick={handleLogout}
                    className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                  >
                    <LogOut className="w-4 h-4 inline mr-2" />
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>
      
      <AddBookingPanel 
        isOpen={showAddBooking} 
        onClose={() => setShowAddBooking(false)}
        onSuccess={handleBookingSuccess}
      />
    </>
  );
}