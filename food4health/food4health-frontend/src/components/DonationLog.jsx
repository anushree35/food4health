import React, { useState, useEffect } from 'react'

/**
 * DonationLog Component
 * Form for logging donations and adding items to inventory
 */
const DonationLog = ({ donors, onDonationComplete }) => {
  const [formData, setFormData] = useState({
    donor_id: '',
    donation_date: new Date().toISOString().split('T')[0],
    total_value: '',
    notes: ''
  })
  const [items, setItems] = useState([{
    item_name: '',
    category: '',
    quantity: '',
    unit: 'units',
    expiration_date: '',
    date_received: new Date().toISOString().split('T')[0]
  }])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    setError(null)
  }

  const handleItemChange = (index, field, value) => {
    const newItems = [...items]
    newItems[index][field] = value
    setItems(newItems)
    setError(null)
  }

  const handleAddItem = () => {
    setItems([...items, {
      item_name: '',
      category: '',
      quantity: '',
      unit: 'units',
      expiration_date: '',
      date_received: new Date().toISOString().split('T')[0]
    }])
  }

  const handleRemoveItem = (index) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)

    if (!formData.donor_id) {
      setError('Please select a donor')
      return
    }

    // Validate items
    const validItems = items.filter(item => item.item_name.trim() && item.quantity)
    if (validItems.length === 0) {
      setError('Please add at least one item')
      return
    }

    setLoading(true)

    try {
      const donationData = {
        ...formData,
        donor_id: parseInt(formData.donor_id),
        total_value: formData.total_value ? parseFloat(formData.total_value) : null,
        items_donated: validItems.map(item => ({
          item_name: item.item_name.trim(),
          category: item.category.trim() || null,
          quantity: parseFloat(item.quantity),
          unit: item.unit,
          expiration_date: item.expiration_date || null,
          date_received: item.date_received || formData.donation_date
        }))
      }

      const response = await fetch('http://localhost:5000/api/donations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(donationData),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to log donation')
      }

      setSuccess('Donation logged successfully! Items added to inventory.')
      setFormData({
        donor_id: '',
        donation_date: new Date().toISOString().split('T')[0],
        total_value: '',
        notes: ''
      })
      setItems([{
        item_name: '',
        category: '',
        quantity: '',
        unit: 'units',
        expiration_date: '',
        date_received: new Date().toISOString().split('T')[0]
      }])

      if (onDonationComplete) {
        setTimeout(() => {
          onDonationComplete()
          setSuccess(null)
        }, 3000)
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">
        Log Donation
      </h2>

      {success && (
        <div className="mb-6 bg-green-100 border-l-4 border-green-500 text-green-700 p-4 rounded">
          <p className="font-bold">{success}</p>
        </div>
      )}

      {error && (
        <div className="mb-6 bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded">
          <p className="font-bold">Error:</p>
          <p>{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="donor_id" className="block text-sm font-medium text-gray-700 mb-1">
              Donor <span className="text-red-500">*</span>
            </label>
            <select
              id="donor_id"
              name="donor_id"
              value={formData.donor_id}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              required
            >
              <option value="">Select a donor</option>
              {donors.map(donor => (
                <option key={donor.donor_id} value={donor.donor_id}>
                  {donor.donor_name} {donor.organization ? `(${donor.organization})` : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="donation_date" className="block text-sm font-medium text-gray-700 mb-1">
              Donation Date
            </label>
            <input
              type="date"
              id="donation_date"
              name="donation_date"
              value={formData.donation_date}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>

        <div>
          <label htmlFor="total_value" className="block text-sm font-medium text-gray-700 mb-1">
            Estimated Value (Optional)
          </label>
          <input
            type="number"
            step="0.01"
            id="total_value"
            name="total_value"
            value={formData.total_value}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            placeholder="0.00"
          />
        </div>

        {/* Items List */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <label className="block text-sm font-medium text-gray-700">
              Items Donated <span className="text-red-500">*</span>
            </label>
            <button
              type="button"
              onClick={handleAddItem}
              className="text-primary-600 hover:text-primary-700 font-semibold text-sm"
            >
              + Add Item
            </button>
          </div>

          <div className="space-y-4">
            {items.map((item, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-sm font-semibold text-gray-700">Item {index + 1}</span>
                  {items.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(index)}
                      className="text-red-600 hover:text-red-800 text-sm font-semibold"
                    >
                      Remove
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Item Name *
                    </label>
                    <input
                      type="text"
                      value={item.item_name}
                      onChange={(e) => handleItemChange(index, 'item_name', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                      placeholder="e.g., Fresh Apples"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Category
                    </label>
                    <input
                      type="text"
                      value={item.category}
                      onChange={(e) => handleItemChange(index, 'category', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                      placeholder="e.g., Produce"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Quantity *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={item.quantity}
                      onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                      placeholder="0"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Unit
                    </label>
                    <select
                      value={item.unit}
                      onChange={(e) => handleItemChange(index, 'unit', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                    >
                      <option value="units">units</option>
                      <option value="lbs">lbs</option>
                      <option value="oz">oz</option>
                      <option value="cans">cans</option>
                      <option value="boxes">boxes</option>
                      <option value="loaves">loaves</option>
                      <option value="bags">bags</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Expiration Date
                    </label>
                    <input
                      type="date"
                      value={item.expiration_date}
                      onChange={(e) => handleItemChange(index, 'expiration_date', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Date Received
                    </label>
                    <input
                      type="date"
                      value={item.date_received}
                      onChange={(e) => handleItemChange(index, 'date_received', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-1">
            Notes (Optional)
          </label>
          <textarea
            id="notes"
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            rows={3}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            placeholder="Additional notes about this donation..."
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-primary-600 hover:bg-primary-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-semibold py-3 px-6 rounded-md shadow-md transition duration-200"
        >
          {loading ? 'Logging Donation...' : 'Log Donation'}
        </button>
      </form>
    </div>
  )
}

export default DonationLog
