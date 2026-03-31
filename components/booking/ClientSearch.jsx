'use client';

import { useState, useEffect, useCallback } from 'react';
import { Search, User, Phone, Plus } from 'lucide-react';
import { userService } from '../../services/userService';

export default function ClientSearch({ onSelectClient, onClose }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [clients, setClients] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showNewClientForm, setShowNewClientForm] = useState(false);
  const [newClient, setNewClient] = useState({
    name: '',
    contact_number: '',
    email: '',
    gender: 'male'
  });
  
  // Load all clients when component mounts
  const loadAllClients = useCallback(async () => {
    setIsLoading(true);
    const result = await userService.getAllUsers();
    if (result.success && result.data) {
      setClients(result.data);
      console.log('✅ Loaded all clients:', result.data.length);
    } else {
      console.log('⚠️ No clients found or error:', result.error);
    }
    setIsLoading(false);
  }, []);
  
  // Search clients
  const searchClients = useCallback(async () => {
    if (!searchTerm.trim()) {
      await loadAllClients();
      return;
    }
    
    setIsLoading(true);
    const result = await userService.searchUsers(searchTerm);
    if (result.success && result.data) {
      setClients(result.data);
      console.log('✅ Search results:', result.data.length);
    }
    setIsLoading(false);
  }, [searchTerm, loadAllClients]);
  
  useEffect(() => {
    loadAllClients();
  }, [loadAllClients]);
  
  useEffect(() => {
    const timer = setTimeout(() => {
      searchClients();
    }, 300);
    
    return () => clearTimeout(timer);
  }, [searchTerm, searchClients]);
  
  const handleSelectClient = (client) => {
    console.log('✅ Selected client:', client);
    onSelectClient(client);
    onClose();
  };
  
  const handleCreateClient = async () => {
    if (!newClient.name || !newClient.contact_number) {
      alert('Please enter name and phone number');
      return;
    }
    
    setIsLoading(true);
    const result = await userService.createUser(newClient);
    if (result.success) {
      await loadAllClients(); // Refresh the list
      onSelectClient({
        id: result.data.id,
        name: newClient.name,
        contact_number: newClient.contact_number
      });
      setShowNewClientForm(false);
      setNewClient({ name: '', contact_number: '', email: '', gender: 'male' });
      onClose();
      alert('Client created successfully!');
    } else {
      alert('Failed to create client: ' + result.error);
    }
    setIsLoading(false);
  };
  
  return (
    <div className="absolute z-20 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg">
      <div className="p-3 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search client by name or phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              autoFocus
            />
          </div>
          <button
            onClick={() => setShowNewClientForm(!showNewClientForm)}
            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            title="Add new client"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>
      
      {showNewClientForm ? (
        <div className="p-3 space-y-3">
          <h4 className="text-sm font-medium text-gray-700">New Client</h4>
          <input
            type="text"
            placeholder="Full Name *"
            value={newClient.name}
            onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="tel"
            placeholder="Phone Number *"
            value={newClient.contact_number}
            onChange={(e) => setNewClient({ ...newClient, contact_number: e.target.value })}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="email"
            placeholder="Email (Optional)"
            value={newClient.email}
            onChange={(e) => setNewClient({ ...newClient, email: e.target.value })}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <select
            value={newClient.gender}
            onChange={(e) => setNewClient({ ...newClient, gender: e.target.value })}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="male">Male</option>
            <option value="female">Female</option>
          </select>
          <div className="flex gap-2">
            <button
              onClick={handleCreateClient}
              disabled={isLoading}
              className="flex-1 bg-blue-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
            >
              Create Client
            </button>
            <button
              onClick={() => setShowNewClientForm(false)}
              className="flex-1 border border-gray-300 text-gray-700 py-2 rounded-lg text-sm hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="max-h-64 overflow-y-auto">
          {isLoading ? (
            <div className="p-4 text-center">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-2 text-sm text-gray-500">Loading clients...</p>
            </div>
          ) : clients.length > 0 ? (
            clients.map(client => (
              <div
                key={client.id}
                onClick={() => handleSelectClient(client)}
                className="p-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-blue-50 rounded-full flex items-center justify-center">
                    <User className="w-4 h-4 text-blue-500" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-800">{client.name}</p>
                    {client.contact_number && (
                      <div className="flex items-center gap-1 mt-0.5">
                        <Phone className="w-3 h-3 text-gray-400" />
                        <span className="text-xs text-gray-500">{client.contact_number}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))
          ) : searchTerm ? (
            <div className="p-4 text-center">
              <p className="text-gray-500">No clients found for "{searchTerm}"</p>
              <button
                onClick={() => setShowNewClientForm(true)}
                className="mt-2 text-blue-600 text-sm hover:text-blue-700"
              >
                + Add new client
              </button>
            </div>
          ) : (
            <div className="p-4 text-center text-gray-400 text-sm">
              No clients found
            </div>
          )}
        </div>
      )}
    </div>
  );
}