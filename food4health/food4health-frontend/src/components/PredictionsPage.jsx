import React, { useState, useEffect } from 'react'

/**
 * PredictionsPage Component
 * Displays predictive analytics for inventory management
 */
const PredictionsPage = () => {
  const [predictions, setPredictions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [analysisDate, setAnalysisDate] = useState(null)

  useEffect(() => {
    fetchPredictions()
  }, [])

  const fetchPredictions = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await fetch('http://localhost:5000/api/analytics/predictions')
      
      if (!response.ok) {
        throw new Error('Failed to fetch predictions')
      }

      const data = await response.json()
      setPredictions(data.predictions || [])
      setAnalysisDate(data.analysis_date)
    } catch (err) {
      setError(err.message)
      console.error('Error fetching predictions:', err)
    } finally {
      setLoading(false)
    }
  }

  const getConfidenceColor = (confidence) => {
    if (confidence >= 80) return 'text-green-600 bg-green-100'
    if (confidence >= 60) return 'text-yellow-600 bg-yellow-100'
    return 'text-orange-600 bg-orange-100'
  }

  const getUrgencyColor = (days) => {
    if (days <= 3) return 'border-red-500 bg-red-50'
    if (days <= 7) return 'border-orange-500 bg-orange-50'
    return 'border-yellow-500 bg-yellow-50'
  }

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        <p className="mt-4 text-gray-600">Analyzing inventory patterns...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded">
        <p className="font-bold">Error:</p>
        <p>{error}</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          Predictive Analytics
        </h2>
        <p className="text-gray-600">
          Items predicted to run out in the next 2 weeks based on historical distribution patterns
        </p>
        {analysisDate && (
          <p className="text-sm text-gray-500 mt-2">
            Analysis date: {new Date(analysisDate).toLocaleDateString()}
          </p>
        )}
      </div>

      {/* Predictions */}
      {predictions.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <div className="text-6xl mb-4">✅</div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">
            No items predicted to run out
          </h3>
          <p className="text-gray-500">
            All items have sufficient stock for the next 2 weeks based on current usage patterns.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {predictions.map((prediction, idx) => (
            <div
              key={idx}
              className={`bg-white rounded-lg shadow-md p-6 border-l-4 ${getUrgencyColor(prediction.days_until_out)}`}
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-bold text-gray-800 mb-1">
                    {prediction.item_name}
                  </h3>
                  <p className="text-sm text-gray-600">
                    Current: {prediction.current_quantity} {prediction.unit}
                  </p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getConfidenceColor(prediction.confidence)}`}>
                  {prediction.confidence}% confidence
                </span>
              </div>

              <div className="space-y-3">
                <div className="bg-gray-50 rounded-lg p-3">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-600">Avg. Weekly Usage</p>
                      <p className="font-semibold text-gray-800">
                        {prediction.avg_weekly_usage} {prediction.unit}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-600">Days Until Out</p>
                      <p className="font-semibold text-red-600">
                        {prediction.days_until_out} days
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-primary-50 rounded-lg p-3 border border-primary-200">
                  <p className="text-sm font-semibold text-primary-800 mb-1">
                    📅 Predicted Out Date
                  </p>
                  <p className="text-primary-900">
                    {new Date(prediction.predicted_out_date).toLocaleDateString('en-US', {
                      weekday: 'short',
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric'
                    })}
                  </p>
                </div>

                <div className="bg-secondary-50 rounded-lg p-3 border border-secondary-200">
                  <p className="text-sm font-semibold text-secondary-800 mb-1">
                    💡 Recommended Reorder Quantity
                  </p>
                  <p className="text-2xl font-bold text-secondary-900">
                    {prediction.recommended_reorder} {prediction.unit}
                  </p>
                  <p className="text-xs text-secondary-600 mt-1">
                    (2 weeks supply based on current usage)
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Info Box */}
      <div className="bg-blue-50 border-l-4 border-blue-500 rounded-lg p-6">
        <h3 className="font-semibold text-blue-800 mb-2">How predictions work</h3>
        <ul className="text-sm text-blue-700 space-y-1 list-disc list-inside">
          <li>Analyzes distribution patterns from the last 60 days</li>
          <li>Calculates average weekly usage per item</li>
          <li>Predicts when items will run out based on current stock</li>
          <li>Confidence score based on amount of historical data available</li>
          <li>Only shows items predicted to run out within 14 days</li>
        </ul>
      </div>
    </div>
  )
}

export default PredictionsPage
