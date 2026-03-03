import React, { useState, useEffect } from 'react'

/**
 * Recent Activity Component
 * Displays the last 10 activities (visits and donations)
 */
const RecentActivity = () => {
  const [activities, setActivities] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchActivities()
  }, [])

  const fetchActivities = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/analytics/recent-activity')
      if (!response.ok) throw new Error('Failed to fetch activities')
      const data = await response.json()
      setActivities(data)
    } catch (err) {
      console.error('Error fetching activities:', err)
    } finally {
      setLoading(false)
    }
  }

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return 'Unknown time'
    const date = new Date(timestamp)
    const now = new Date()
    const diffMs = now - date
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`
    return date.toLocaleDateString()
  }

  if (loading) {
    return <p className="text-gray-500 text-sm">Loading activities...</p>
  }

  if (activities.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <p>No recent activity</p>
      </div>
    )
  }

  return (
    <div className="space-y-3 max-h-96 overflow-y-auto">
      {activities.map((activity, idx) => (
        <div
          key={idx}
          className={`p-3 rounded-lg border-l-4 ${
            activity.type === 'visit'
              ? 'bg-blue-50 border-blue-400'
              : 'bg-green-50 border-green-400'
          }`}
        >
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                {activity.type === 'visit' ? (
                  <span className="text-blue-600">👤</span>
                ) : (
                  <span className="text-green-600">❤️</span>
                )}
                <p className="text-sm font-semibold text-gray-800">
                  {activity.description}
                </p>
              </div>
              {activity.type === 'visit' && activity.details?.items_received && (
                <p className="text-xs text-gray-600 ml-6">
                  {activity.details.items_received.length} item(s) distributed
                </p>
              )}
              {activity.type === 'donation' && activity.details?.items_donated && (
                <p className="text-xs text-gray-600 ml-6">
                  {activity.details.items_donated.length} item(s) donated
                </p>
              )}
            </div>
            <span className="text-xs text-gray-500 whitespace-nowrap ml-2">
              {formatTimestamp(activity.timestamp)}
            </span>
          </div>
        </div>
      ))}
    </div>
  )
}

export default RecentActivity
