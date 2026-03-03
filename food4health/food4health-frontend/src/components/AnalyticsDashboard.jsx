import React, { useState, useEffect } from 'react'
import { Bar, Line, Pie } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js'
import RecentActivity from './RecentActivity'

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
)

/**
 * Analytics Dashboard Component
 * Displays summary statistics, charts, and recent activity
 */
const AnalyticsDashboard = () => {
  const [summary, setSummary] = useState(null)
  const [topItems, setTopItems] = useState([])
  const [patientsTimeline, setPatientsTimeline] = useState([])
  const [inventoryByCategory, setInventoryByCategory] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchAllData()
  }, [])

  const fetchAllData = async () => {
    try {
      setLoading(true)
      setError(null)

      const [summaryRes, topItemsRes, timelineRes, categoryRes] = await Promise.all([
        fetch('http://localhost:5000/api/analytics/summary'),
        fetch('http://localhost:5000/api/analytics/top-items'),
        fetch('http://localhost:5000/api/analytics/patients-timeline'),
        fetch('http://localhost:5000/api/analytics/inventory-by-category')
      ])

      if (!summaryRes.ok || !topItemsRes.ok || !timelineRes.ok || !categoryRes.ok) {
        throw new Error('Failed to fetch analytics data')
      }

      setSummary(await summaryRes.json())
      setTopItems(await topItemsRes.json())
      setPatientsTimeline(await timelineRes.json())
      setInventoryByCategory(await categoryRes.json())
    } catch (err) {
      setError(err.message)
      console.error('Error fetching analytics:', err)
    } finally {
      setLoading(false)
    }
  }

  // Bar chart data for top distributed items
  const topItemsChartData = {
    labels: topItems.map(item => item.item_name),
    datasets: [{
      label: 'Total Quantity Distributed',
      data: topItems.map(item => item.total_quantity),
      backgroundColor: 'rgba(0, 115, 230, 0.6)',
      borderColor: 'rgba(0, 115, 230, 1)',
      borderWidth: 1
    }]
  }

  // Line chart data for patients over time
  const patientsChartData = {
    labels: patientsTimeline.map(item => {
      const date = new Date(item.date)
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    }),
    datasets: [{
      label: 'Patients Served',
      data: patientsTimeline.map(item => item.count),
      borderColor: 'rgba(0, 153, 85, 1)',
      backgroundColor: 'rgba(0, 153, 85, 0.1)',
      tension: 0.4,
      fill: true
    }]
  }

  // Pie chart data for inventory by category
  const categoryChartData = {
    labels: inventoryByCategory.map(item => item.category),
    datasets: [{
      data: inventoryByCategory.map(item => item.total_quantity),
      backgroundColor: [
        'rgba(0, 115, 230, 0.8)',
        'rgba(0, 153, 85, 0.8)',
        'rgba(255, 159, 64, 0.8)',
        'rgba(255, 99, 132, 0.8)',
        'rgba(153, 102, 255, 0.8)',
        'rgba(54, 162, 235, 0.8)',
        'rgba(255, 206, 86, 0.8)',
        'rgba(75, 192, 192, 0.8)'
      ],
      borderWidth: 2,
      borderColor: '#fff'
    }]
  }

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        font: {
          size: 16
        }
      }
    }
  }

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        <p className="mt-4 text-gray-600">Loading analytics...</p>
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
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <SummaryCard
          title="Total Inventory Items"
          value={summary?.total_inventory_items || 0}
          icon="📦"
          color="blue"
        />
        <SummaryCard
          title="Patients Served (This Month)"
          value={summary?.patients_served_this_month || 0}
          icon="👥"
          color="green"
        />
        <SummaryCard
          title="Low Stock Alerts"
          value={summary?.low_stock_count || 0}
          icon="⚠️"
          color="orange"
          alert={summary?.low_stock_count > 0}
        />
        <SummaryCard
          title="Total Donations"
          value={summary?.total_donations || 0}
          icon="❤️"
          color="red"
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Distributed Items Bar Chart */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">
            Top 10 Most Distributed Items
          </h3>
          <div className="h-64">
            <Bar data={topItemsChartData} options={{
              ...chartOptions,
              plugins: {
                ...chartOptions.plugins,
                title: {
                  display: false
                }
              }
            }} />
          </div>
        </div>

        {/* Patients Timeline Line Chart */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">
            Patients Served (Last 30 Days)
          </h3>
          <div className="h-64">
            <Line data={patientsChartData} options={{
              ...chartOptions,
              plugins: {
                ...chartOptions.plugins,
                title: {
                  display: false
                }
              }
            }} />
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Inventory by Category Pie Chart */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">
            Inventory by Category
          </h3>
          <div className="h-64">
            <Pie data={categoryChartData} options={{
              ...chartOptions,
              plugins: {
                ...chartOptions.plugins,
                title: {
                  display: false
                }
              }
            }} />
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">
            Recent Activity
          </h3>
          <RecentActivity />
        </div>
      </div>

      {/* Low Stock Alerts Detail */}
      {summary?.low_stock_items && summary.low_stock_items.length > 0 && (
        <div className="bg-orange-50 border-l-4 border-orange-500 rounded-lg p-6">
          <h3 className="text-lg font-bold text-orange-800 mb-3">
            ⚠️ Low Stock Items
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {summary.low_stock_items.map((item, idx) => (
              <div key={idx} className="bg-white p-3 rounded border border-orange-200">
                <p className="font-semibold text-gray-800">{item.item_name}</p>
                <p className="text-sm text-gray-600">
                  {item.quantity} {item.unit} remaining
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

const SummaryCard = ({ title, value, icon, color, alert }) => {
  const colorClasses = {
    blue: 'bg-blue-100 text-blue-800 border-blue-300',
    green: 'bg-green-100 text-green-800 border-green-300',
    orange: 'bg-orange-100 text-orange-800 border-orange-300',
    red: 'bg-red-100 text-red-800 border-red-300'
  }

  return (
    <div className={`bg-white rounded-lg shadow-md p-6 border-l-4 ${colorClasses[color]}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
          <p className="text-3xl font-bold">{value}</p>
        </div>
        <div className="text-4xl">{icon}</div>
      </div>
      {alert && (
        <p className="text-xs text-orange-600 mt-2 font-semibold">Action needed</p>
      )}
    </div>
  )
}

export default AnalyticsDashboard
