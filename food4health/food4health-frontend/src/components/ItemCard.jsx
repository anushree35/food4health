import React, { useState } from 'react'

/**
 * ItemCard Component
 * Displays individual inventory item with edit and delete functionality
 */
const ItemCard = ({ item, onUpdate, onDelete }) => {
  const [isEditing, setIsEditing] = useState(false)
  const [editedItem, setEditedItem] = useState(item)

  const handleSave = () => {
    onUpdate(item.item_id, editedItem)
    setIsEditing(false)
  }

  const handleCancel = () => {
    setEditedItem(item)
    setIsEditing(false)
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const getExpirationStatus = (expirationDate) => {
    if (!expirationDate) return { colorClass: 'text-gray-600', text: 'No date' }
    
    const today = new Date()
    const expDate = new Date(expirationDate)
    const daysUntilExp = Math.ceil((expDate - today) / (1000 * 60 * 60 * 24))
    
    if (daysUntilExp < 0) {
      return { colorClass: 'text-red-600', text: 'Expired' }
    } else if (daysUntilExp <= 7) {
      return { colorClass: 'text-orange-600', text: `Expires in ${daysUntilExp} days` }
    } else {
      return { colorClass: 'text-green-600', text: `Expires in ${daysUntilExp} days` }
    }
  }

  const expStatus = getExpirationStatus(item.expiration_date)

  if (isEditing) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6 border-2 border-primary-500">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Edit Item</h3>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Item Name *
            </label>
            <input
              type="text"
              value={editedItem.item_name}
              onChange={(e) => setEditedItem({ ...editedItem, item_name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Category
            </label>
            <input
              type="text"
              value={editedItem.category || ''}
              onChange={(e) => setEditedItem({ ...editedItem, category: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Quantity
              </label>
              <input
                type="number"
                step="0.01"
                value={editedItem.quantity || ''}
                onChange={(e) => setEditedItem({ ...editedItem, quantity: parseFloat(e.target.value) || 0 })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Unit
              </label>
              <input
                type="text"
                value={editedItem.unit || ''}
                onChange={(e) => setEditedItem({ ...editedItem, unit: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Expiration Date
            </label>
            <input
              type="date"
              value={editedItem.expiration_date || ''}
              onChange={(e) => setEditedItem({ ...editedItem, expiration_date: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Source
            </label>
            <input
              type="text"
              value={editedItem.source || ''}
              onChange={(e) => setEditedItem({ ...editedItem, source: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>

        <div className="flex gap-2 mt-6">
          <button
            onClick={handleSave}
            className="flex-1 bg-primary-600 hover:bg-primary-700 text-white font-semibold py-2 px-4 rounded-md transition duration-200"
          >
            Save
          </button>
          <button
            onClick={handleCancel}
            className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold py-2 px-4 rounded-md transition duration-200"
          >
            Cancel
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow duration-200">
      {/* Header */}
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <h3 className="text-xl font-bold text-gray-800 mb-1">
            {item.item_name}
          </h3>
          {item.category && (
            <span className="inline-block bg-secondary-100 text-secondary-700 text-xs font-semibold px-2 py-1 rounded-full">
              {item.category}
            </span>
          )}
        </div>
      </div>

      {/* Quantity Display */}
      <div className="mb-4">
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-bold text-primary-600">
            {item.quantity || 0}
          </span>
          <span className="text-gray-600">{item.unit || 'units'}</span>
        </div>
      </div>

      {/* Details */}
      <div className="space-y-2 mb-4 text-sm">
        {item.expiration_date && (
          <div className="flex items-center gap-2">
            <span className="text-gray-600">Expires:</span>
            <span className={`font-semibold ${expStatus.colorClass}`}>
              {formatDate(item.expiration_date)}
            </span>
            <span className={`text-xs ${expStatus.colorClass}`}>
              ({expStatus.text})
            </span>
          </div>
        )}
        
        {item.source && (
          <div className="flex items-center gap-2">
            <span className="text-gray-600">Source:</span>
            <span className="font-medium text-gray-800">{item.source}</span>
          </div>
        )}
        
        {item.date_received && (
          <div className="flex items-center gap-2">
            <span className="text-gray-600">Received:</span>
            <span className="font-medium text-gray-800">
              {formatDate(item.date_received)}
            </span>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-2 pt-4 border-t border-gray-200">
        <button
          onClick={() => setIsEditing(true)}
          className="flex-1 bg-primary-100 hover:bg-primary-200 text-primary-700 font-semibold py-2 px-4 rounded-md transition duration-200 text-sm"
        >
          Edit
        </button>
        <button
          onClick={() => onDelete(item.item_id)}
          className="flex-1 bg-red-100 hover:bg-red-200 text-red-700 font-semibold py-2 px-4 rounded-md transition duration-200 text-sm"
        >
          Delete
        </button>
      </div>
    </div>
  )
}

export default ItemCard
