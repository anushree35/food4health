import React, { useState, useEffect } from 'react'

/**
 * PatientCheckIn Component
 * Form for recording patient visits and automatically deducting items from inventory
 */
const PatientCheckIn = ({ inventory, onVisitComplete }) => {
  const [formData, setFormData] = useState({
    patient_id: '',
    notes: ''
  })
  
  const [selectedItems, setSelectedItems] = useState([]) // Array of {item_id, quantity}
  const [searchTerm, setSearchTerm] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [showSearchResults, setShowSearchResults] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  // Filter inventory for search
  useEffect(() => {
    if (searchTerm.trim().length > 0) {
      const filtered = inventory.filter(item => {
        const searchLower = searchTerm.toLowerCase()
        const nameMatch = item.item_name?.toLowerCase().includes(searchLower)
        const categoryMatch = item.category?.toLowerCase().includes(searchLower)
        return (nameMatch || categoryMatch) && 
               !selectedItems.find(sel => sel.item_id === item.item_id) &&
               (item.quantity > 0) // Only show items with available quantity
      })
      setSearchResults(filtered.slice(0, 5)) // Limit to 5 results
      setShowSearchResults(true)
    } else {
      setSearchResults([])
      setShowSearchResults(false)
    }
  }, [searchTerm, inventory, selectedItems])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    setError(null)
  }

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value)
  }

  const handleAddItem = (item) => {
    // Check if item is already selected
    if (selectedItems.find(sel => sel.item_id === item.item_id)) {
      setError('Item is already in the list')
      return
    }

    // Add item with default quantity of 1
    setSelectedItems(prev => [...prev, {
      item_id: item.item_id,
      item_name: item.item_name,
      quantity: 1,
      max_quantity: item.quantity,
      unit: item.unit
    }])
    
    setSearchTerm('')
    setShowSearchResults(false)
    setError(null)
  }

  const handleRemoveItem = (itemId) => {
    setSelectedItems(prev => prev.filter(item => item.item_id !== itemId))
  }

  const handleQuantityChange = (itemId, newQuantity) => {
    const item = selectedItems.find(sel => sel.item_id === itemId)
    if (!item) return

    const quantity = parseFloat(newQuantity) || 0
    const maxQuantity = item.max_quantity || 0

    if (quantity < 0) {
      setError('Quantity cannot be negative')
      return
    }

    if (quantity > maxQuantity) {
      setError(`Maximum available quantity is ${maxQuantity} ${item.unit}`)
      return
    }

    setSelectedItems(prev => prev.map(item => 
      item.item_id === itemId 
        ? { ...item, quantity: quantity }
        : item
    ))
    setError(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)

    // Validation
    if (!formData.patient_id.trim()) {
      setError('Patient ID is required')
      return
    }

    if (selectedItems.length === 0) {
      setError('Please select at least one item')
      return
    }

    // Validate all quantities
    for (const item of selectedItems) {
      if (item.quantity <= 0) {
        setError(`Quantity for ${item.item_name} must be greater than 0`)
        return
      }
    }

    setLoading(true)

    try {
      const visitData = {
        patient_id: formData.patient_id.trim(),
        items_received: selectedItems.map(item => ({
          item_id: item.item_id,
          quantity: item.quantity
        })),
        notes: formData.notes.trim() || null
      }

      const response = await fetch('http://localhost:5000/api/visits', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(visitData),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || `HTTP error! status: ${response.status}`)
      }

      // Success!
      setSuccess({
        message: 'Patient visit recorded successfully!',
        visit: data.visit,
        deducted_items: data.deducted_items
      })

      // Reset form
      setFormData({
        patient_id: '',
        notes: ''
      })
      setSelectedItems([])
      setSearchTerm('')

      // Callback to refresh inventory
      if (onVisitComplete) {
        setTimeout(() => {
          onVisitComplete()
          setSuccess(null)
        }, 3000)
      }

    } catch (err) {
      setError(err.message)
      console.error('Error creating visit:', err)
    } finally {
      setLoading(false)
    }
  }

  const getItemById = (itemId) => {
    return inventory.find(item => item.item_id === itemId)
  }

  // Close search results when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showSearchResults && !event.target.closest('.search-container')) {
        setShowSearchResults(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [showSearchResults])

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">
          Patient Check-In
        </h2>

        {/* Success Message */}
        {success && (
          <div className="mb-6 bg-green-100 border-l-4 border-green-500 text-green-700 p-4 rounded">
            <div className="flex items-center gap-2 mb-2">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <p className="font-bold">{success.message}</p>
            </div>
            {success.deducted_items && success.deducted_items.length > 0 && (
              <div className="mt-2 text-sm">
                <p className="font-semibold mb-1">Items distributed:</p>
                <ul className="list-disc list-inside">
                  {success.deducted_items.map((item, idx) => (
                    <li key={idx}>
                      {item.item_name}: {item.quantity_deducted} {getItemById(item.item_id)?.unit || 'units'} 
                      {' '}(Remaining: {item.remaining_quantity.toFixed(2)})
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-6 bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded">
            <p className="font-bold">Error:</p>
            <p>{error}</p>
            <button
              onClick={() => setError(null)}
              className="mt-2 text-red-600 underline text-sm"
            >
              Dismiss
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Patient ID */}
          <div>
            <label htmlFor="patient_id" className="block text-sm font-medium text-gray-700 mb-1">
              Patient ID <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="patient_id"
              name="patient_id"
              value={formData.patient_id}
              onChange={handleInputChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Enter patient ID"
              required
            />
          </div>

          {/* Item Search and Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Add Items <span className="text-red-500">*</span>
            </label>
            
            {/* Search Input */}
            <div className="relative search-container">
              <input
                type="text"
                value={searchTerm}
                onChange={handleSearchChange}
                onFocus={() => setShowSearchResults(true)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Search items by name or category..."
              />
              
              {/* Search Results Dropdown */}
              {showSearchResults && searchResults.length > 0 && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto">
                  {searchResults.map((item) => (
                    <button
                      key={item.item_id}
                      type="button"
                      onClick={() => handleAddItem(item)}
                      className="w-full text-left px-4 py-3 hover:bg-primary-50 border-b border-gray-100 last:border-b-0"
                    >
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="font-semibold text-gray-800">{item.item_name}</p>
                          <p className="text-sm text-gray-600">
                            {item.category && `${item.category} • `}
                            Available: {item.quantity} {item.unit}
                          </p>
                        </div>
                        <span className="text-primary-600 font-semibold">+ Add</span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Selected Items List */}
            {selectedItems.length > 0 && (
              <div className="mt-4 space-y-3">
                <p className="text-sm font-medium text-gray-700">Selected Items:</p>
                {selectedItems.map((item) => {
                  const inventoryItem = getItemById(item.item_id)
                  return (
                    <div
                      key={item.item_id}
                      className="flex items-center gap-4 p-3 bg-gray-50 rounded-md border border-gray-200"
                    >
                      <div className="flex-1">
                        <p className="font-semibold text-gray-800">{item.item_name}</p>
                        <p className="text-sm text-gray-600">
                          Available: {item.max_quantity} {item.unit}
                        </p>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <label className="text-sm text-gray-700">Quantity:</label>
                        <input
                          type="number"
                          min="0"
                          max={item.max_quantity}
                          step="0.01"
                          value={item.quantity}
                          onChange={(e) => handleQuantityChange(item.item_id, e.target.value)}
                          className="w-20 px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 text-center"
                        />
                        <span className="text-sm text-gray-600">{item.unit}</span>
                      </div>
                      
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(item.item_id)}
                        className="text-red-600 hover:text-red-800 font-semibold px-3 py-1 rounded"
                      >
                        Remove
                      </button>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Notes */}
          <div>
            <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-1">
              Notes (Optional)
            </label>
            <textarea
              id="notes"
              name="notes"
              value={formData.notes}
              onChange={handleInputChange}
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Additional notes about this visit..."
            />
          </div>

          {/* Submit Button */}
          <div className="flex gap-4 pt-4">
            <button
              type="submit"
              disabled={loading || selectedItems.length === 0}
              className="flex-1 bg-primary-600 hover:bg-primary-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-semibold py-3 px-6 rounded-md shadow-md transition duration-200"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Processing...
                </span>
              ) : (
                'Record Visit'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default PatientCheckIn
