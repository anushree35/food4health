import React, { useState, useEffect } from 'react'
import DonorRegistration from './DonorRegistration'
import DonationLog from './DonationLog'

/**
 * DonorDashboard Component
 * Main component for donor management
 */
const DonorDashboard = () => {
  const [donors, setDonors] = useState([])
  const [donations, setDonations] = useState([])
  const [activeTab, setActiveTab] = useState('register') // 'register', 'log', 'list'
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchDonors()
    fetchDonations()
  }, [])

  const fetchDonors = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/donors')
      if (!response.ok) throw new Error('Failed to fetch donors')
      const data = await response.json()
      setDonors(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const fetchDonations = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/donations')
      if (!response.ok) throw new Error('Failed to fetch donations')
      const data = await response.json()
      setDonations(data)
    } catch (err) {
      console.error('Error fetching donations:', err)
    }
  }

  const handleDonorAdded = () => {
    fetchDonors()
    setActiveTab('log')
  }

  const handleDonationComplete = () => {
    fetchDonations()
    fetchDonors()
  }

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        <p className="mt-4 text-gray-600">Loading...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="bg-white rounded-lg shadow-md">
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab('register')}
            className={`flex-1 px-6 py-4 font-semibold transition duration-200 border-b-2 ${
              activeTab === 'register'
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-600 hover:text-primary-600'
            }`}
          >
            Register Donor
          </button>
          <button
            onClick={() => setActiveTab('log')}
            className={`flex-1 px-6 py-4 font-semibold transition duration-200 border-b-2 ${
              activeTab === 'log'
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-600 hover:text-primary-600'
            }`}
          >
            Log Donation
          </button>
          <button
            onClick={() => setActiveTab('list')}
            className={`flex-1 px-6 py-4 font-semibold transition duration-200 border-b-2 ${
              activeTab === 'list'
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-600 hover:text-primary-600'
            }`}
          >
            Donors & Donations
          </button>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded">
          <p className="font-bold">Error:</p>
          <p>{error}</p>
        </div>
      )}

      {/* Tab Content */}
      {activeTab === 'register' && (
        <DonorRegistration onDonorAdded={handleDonorAdded} />
      )}

      {activeTab === 'log' && (
        <DonationLog
          donors={donors}
          onDonationComplete={handleDonationComplete}
        />
      )}

      {activeTab === 'list' && (
        <div className="space-y-6">
          {/* Donors List */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
              Registered Donors ({donors.length})
            </h2>
            {donors.length === 0 ? (
              <p className="text-gray-500">No donors registered yet.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {donors.map(donor => (
                  <div key={donor.donor_id} className="border border-gray-200 rounded-lg p-4">
                    <h3 className="font-bold text-gray-800 mb-2">{donor.donor_name}</h3>
                    {donor.organization && (
                      <p className="text-sm text-gray-600 mb-2">{donor.organization}</p>
                    )}
                    {donor.contact_email && (
                      <p className="text-xs text-gray-500">📧 {donor.contact_email}</p>
                    )}
                    {donor.contact_phone && (
                      <p className="text-xs text-gray-500">📞 {donor.contact_phone}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Donations */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
              Recent Donations
            </h2>
            {donations.length === 0 ? (
              <p className="text-gray-500">No donations recorded yet.</p>
            ) : (
              <div className="space-y-3">
                {donations.slice(0, 10).map(donation => (
                  <div key={donation.donation_id} className="border-l-4 border-green-500 bg-green-50 rounded-lg p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-semibold text-gray-800">
                          {donation.donor_name}
                        </h3>
                        <p className="text-sm text-gray-600 mt-1">
                          {new Date(donation.donation_date).toLocaleDateString()}
                        </p>
                        {donation.items_donated && (
                          <p className="text-xs text-gray-500 mt-1">
                            {donation.items_donated.length} item(s) donated
                          </p>
                        )}
                        {donation.total_value > 0 && (
                          <p className="text-sm font-semibold text-green-700 mt-1">
                            Value: ${donation.total_value.toFixed(2)}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default DonorDashboard
