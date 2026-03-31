'use client';

import { useState } from 'react';
import { Home, Users, ShoppingBag, UserCircle, CreditCard, FileText, Menu, X } from 'lucide-react';

const navigation = [
  { name: 'Home', icon: Home, href: '/' },
  { name: 'Therapists', icon: Users, href: '/therapists' },
  { name: 'Sales', icon: ShoppingBag, href: '/sales' },
  { name: 'Clients', icon: UserCircle, href: '/clients' },
  { name: 'Transactions', icon: CreditCard, href: '/transactions' },
  { name: 'Reports', icon: FileText, href: '/reports' },
];

export default function Sidebar() {
  const [isOpen, setIsOpen] = useState(true);
  
  return (
    <>
      {/* Mobile menu button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden fixed top-4 left-4 z-20 p-2 bg-white rounded-md shadow"
      >
        {isOpen ? <X size={20} /> : <Menu size={20} />}
      </button>
      
      {/* Sidebar */}
      <div className={`
        fixed lg:static inset-y-0 left-0 z-10
        transform ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 transition-transform duration-300 ease-in-out
        w-64 bg-white border-r border-gray-200
      `}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="h-16 flex items-center px-6 border-b">
            <h1 className="text-xl font-bold text-gray-800">Booking System</h1>
          </div>
          
          {/* Navigation */}
          <nav className="flex-1 py-4">
            {navigation.map((item) => (
              <a
                key={item.name}
                href={item.href}
                className="flex items-center px-6 py-3 text-gray-700 hover:bg-gray-100 hover:text-gray-900 transition-colors"
              >
                <item.icon className="w-5 h-5 mr-3" />
                <span>{item.name}</span>
              </a>
            ))}
          </nav>
        </div>
      </div>
    </>
  );
}