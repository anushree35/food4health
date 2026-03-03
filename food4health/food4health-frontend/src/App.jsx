/**
 * Food4Health Management System
 * 
 * Main application component that handles:
 * - Navigation between different modules
 * - Global state management for inventory
 * - Error boundary for graceful error handling
 * 
 * The app is structured around five main modules:
 * 1. Inventory - Track food items in the pantry
 * 2. Patient Check-In - Record patient visits and distribute items
 * 3. Analytics - Visualize distribution patterns and metrics
 * 4. Donors - Manage donor relationships and donations
 * 5. Predictions - AI-powered inventory forecasting
 */

import React, { useState, useCallback } from 'react';
import { useInventory } from './hooks/useApi';
import { NAV_ITEMS } from './utils/constants';

// Module components
import InventoryList from './components/InventoryList';
import AddItemForm from './components/AddItemForm';
import PatientCheckIn from './components/PatientCheckIn';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import DonorDashboard from './components/DonorDashboard';
import PredictionsPage from './components/PredictionsPage';

// UI components
import { InventoryGridSkeleton } from './components/ui/LoadingSkeleton';

import './App.css';

function App() {
  // Navigation state
  const [activeView, setActiveView] = useState('inventory');
  const [showAddForm, setShowAddForm] = useState(false);
  
  // Inventory data and operations from custom hook
  const {
    inventory,
    loading,
    error,
    refetch: refetchInventory,
    addItem,
    updateItem,
    deleteItem,
  } = useInventory();

  /**
   * Handle adding a new inventory item
   * Closes the form on success
   */
  const handleAddItem = useCallback(async (itemData) => {
    try {
      await addItem(itemData);
      setShowAddForm(false);
    } catch (err) {
      // Error is handled by the form component
      throw err;
    }
  }, [addItem]);

  /**
   * Handle updating an inventory item
   */
  const handleUpdateItem = useCallback(async (itemId, updates) => {
    await updateItem(itemId, updates);
  }, [updateItem]);

  /**
   * Handle deleting an inventory item
   * Shows confirmation dialog first
   */
  const handleDeleteItem = useCallback(async (itemId) => {
    const item = inventory.find(i => i.item_id === itemId);
    const confirmed = window.confirm(
      `Are you sure you want to delete "${item?.item_name}"? This action cannot be undone.`
    );
    
    if (confirmed) {
      await deleteItem(itemId);
    }
  }, [deleteItem, inventory]);

  /**
   * Handle navigation between modules
   * Resets module-specific state when switching
   */
  const handleNavigate = useCallback((viewId) => {
    setActiveView(viewId);
    setShowAddForm(false);
  }, []);

  /**
   * Callback for when a patient visit is completed
   * Refreshes inventory to reflect deductions
   */
  const handleVisitComplete = useCallback(() => {
    refetchInventory();
  }, [refetchInventory]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50">
      {/* Header */}
      <header className="bg-white shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          {/* Title and Action Button */}
          <div className="flex justify-between items-center mb-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-primary-600">
                Food4Health Management System
              </h1>
              <p className="text-gray-600 text-sm sm:text-base mt-1">
                Hartford Hospital Food Pantry Clinic
              </p>
            </div>
            
            {/* Context-sensitive action button */}
            {activeView === 'inventory' && (
              <button
                onClick={() => setShowAddForm(!showAddForm)}
                className="bg-primary-600 hover:bg-primary-700 text-white font-semibold 
                         py-2 px-4 sm:px-6 rounded-lg shadow-md transition duration-200
                         text-sm sm:text-base"
                aria-expanded={showAddForm}
              >
                {showAddForm ? 'Cancel' : '+ Add Item'}
              </button>
            )}
          </div>
          
          {/* Navigation Tabs */}
          <nav className="flex gap-1 border-b border-gray-200 overflow-x-auto pb-px">
            {NAV_ITEMS.map(({ id, label, icon }) => (
              <button
                key={id}
                onClick={() => handleNavigate(id)}
                className={`
                  px-3 sm:px-4 py-3 font-medium transition duration-200 
                  border-b-2 whitespace-nowrap text-sm sm:text-base
                  ${activeView === id
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-gray-600 hover:text-primary-600 hover:border-gray-300'
                  }
                `}
                aria-current={activeView === id ? 'page' : undefined}
              >
                <span className="mr-1.5">{icon}</span>
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Global Error Display */}
        {error && (
          <div 
            className="mb-6 bg-red-50 border-l-4 border-red-500 text-red-700 p-4 rounded-r"
            role="alert"
          >
            <div className="flex items-start">
              <span className="text-red-500 mr-2">⚠️</span>
              <div>
                <p className="font-semibold">Error loading data</p>
                <p className="text-sm mt-1">{error}</p>
                <button
                  onClick={refetchInventory}
                  className="mt-2 text-sm text-red-600 hover:text-red-800 underline"
                >
                  Try again
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Inventory Module */}
        {activeView === 'inventory' && (
          <>
            {showAddForm && (
              <div className="mb-8">
                <AddItemForm 
                  onAdd={handleAddItem}
                  onCancel={() => setShowAddForm(false)}
                />
              </div>
            )}

            {loading ? (
              <InventoryGridSkeleton count={6} />
            ) : (
              <InventoryList
                inventory={inventory}
                onUpdate={handleUpdateItem}
                onDelete={handleDeleteItem}
              />
            )}
          </>
        )}

        {/* Patient Check-In Module */}
        {activeView === 'checkin' && (
          <PatientCheckIn
            inventory={inventory}
            onVisitComplete={handleVisitComplete}
          />
        )}

        {/* Analytics Dashboard Module */}
        {activeView === 'analytics' && (
          <AnalyticsDashboard />
        )}

        {/* Donor Management Module */}
        {activeView === 'donors' && (
          <DonorDashboard />
        )}

        {/* Predictions Module */}
        {activeView === 'predictions' && (
          <PredictionsPage />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-gray-600 text-sm text-center sm:text-left">
              © 2026 Food4Health Management System
            </p>
            <p className="text-gray-500 text-xs">
              Serving patients with food insecurity at Hartford Hospital
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
