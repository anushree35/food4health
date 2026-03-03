import React, { useState } from 'react'

/**
 * AddItemForm Component
 * Form for adding new inventory items
 */
const AddItemForm = ({ onAdd }) => {
  const [formData, setFormData] = useState({
    item_name: '',
    category: '',
    quantity: '',
    unit: 'units',
    expiration_date: '',
    source: '',
    date_received: ''
  })

  const [errors, setErrors] = useState({})

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }))
    }
  }

  const validate = () => {
    const newErrors = {}
    
    if (!formData.item_name.trim()) {
      newErrors.item_name = 'Item name is required'
    }
    
    if (formData.quantity && isNaN(parseFloat(formData.quantity))) {
      newErrors.quantity = 'Quantity must be a number'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    
    if (!validate()) {
      return
    }

    // Prepare data for API
    const itemData = {
      item_name: formData.item_name.trim(),
      category: formData.category.trim() || null,
      quantity: formData.quantity ? parseFloat(formData.quantity) : 0,
      unit: formData.unit || 'units',
      expiration_date: formData.expiration_date || null,
      source: formData.source.trim() || null,
      date_received: formData.date_received || null
    }

    onAdd(itemData)

    // Reset form
    setFormData({
      item_name: '',
      category: '',
      quantity: '',
      unit: 'units',
      expiration_date: '',
      source: '',
      date_received: ''
    })
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6 border-2 border-primary-500">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">
        Add New Inventory Item
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Item Name */}
        <div>
          <label htmlFor="item_name" className="block text-sm font-medium text-gray-700 mb-1">
            Item Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="item_name"
            name="item_name"
            value={formData.item_name}
            onChange={handleChange}
            className={`w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 ${
              errors.item_name
                ? 'border-red-500 focus:ring-red-500'
                : 'border-gray-300 focus:ring-primary-500'
            }`}
            placeholder="e.g., Fresh Apples"
            required
          />
          {errors.item_name && (
            <p className="mt-1 text-sm text-red-600">{errors.item_name}</p>
          )}
        </div>

        {/* Category and Quantity Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
              Category
            </label>
            <input
              type="text"
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="e.g., Produce, Grains, Protein"
            />
          </div>

          <div>
            <label htmlFor="quantity" className="block text-sm font-medium text-gray-700 mb-1">
              Quantity
            </label>
            <input
              type="number"
              id="quantity"
              name="quantity"
              step="0.01"
              value={formData.quantity}
              onChange={handleChange}
              className={`w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                errors.quantity
                  ? 'border-red-500 focus:ring-red-500'
                  : 'border-gray-300 focus:ring-primary-500'
              }`}
              placeholder="0"
            />
            {errors.quantity && (
              <p className="mt-1 text-sm text-red-600">{errors.quantity}</p>
            )}
          </div>
        </div>

        {/* Unit and Source Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="unit" className="block text-sm font-medium text-gray-700 mb-1">
              Unit
            </label>
            <select
              id="unit"
              name="unit"
              value={formData.unit}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="units">units</option>
              <option value="lbs">lbs</option>
              <option value="oz">oz</option>
              <option value="cans">cans</option>
              <option value="boxes">boxes</option>
              <option value="loaves">loaves</option>
              <option value="bags">bags</option>
              <option value="gallons">gallons</option>
              <option value="quarts">quarts</option>
            </select>
          </div>

          <div>
            <label htmlFor="source" className="block text-sm font-medium text-gray-700 mb-1">
              Source
            </label>
            <input
              type="text"
              id="source"
              name="source"
              value={formData.source}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="e.g., Local Farm, Food Bank"
            />
          </div>
        </div>

        {/* Dates Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="date_received" className="block text-sm font-medium text-gray-700 mb-1">
              Date Received
            </label>
            <input
              type="date"
              id="date_received"
              name="date_received"
              value={formData.date_received}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div>
            <label htmlFor="expiration_date" className="block text-sm font-medium text-gray-700 mb-1">
              Expiration Date
            </label>
            <input
              type="date"
              id="expiration_date"
              name="expiration_date"
              value={formData.expiration_date}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex gap-4 pt-4">
          <button
            type="submit"
            className="flex-1 bg-primary-600 hover:bg-primary-700 text-white font-semibold py-3 px-6 rounded-md shadow-md transition duration-200"
          >
            Add Item
          </button>
        </div>
      </form>
    </div>
  )
}

export default AddItemForm
