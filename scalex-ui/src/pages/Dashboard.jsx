import React, { useState, useEffect } from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { TrendingUp, AlertCircle, Users, BarChart3 } from 'lucide-react';
import { MainLayout } from '../layouts/MainLayout';
import { LoadingSpinner, SkeletonLoader } from '../components/Loading';
import { Alert } from '../components/Alert';
import { dashboardService } from '../services/api';

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444'];

const StatCard = ({ icon: Icon, label, value, subtext, color }) => {
  return (
    <div className="card flex items-start gap-4 hover:shadow-lg transition-shadow">
      <div className={`p-3 rounded-lg ${color}`}>
        <Icon className="text-white" size={24} />
      </div>
      <div className="flex-1">
        <p className="text-gray-600 text-sm">{label}</p>
        <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
        {subtext && <p className="text-xs text-gray-500 mt-1">{subtext}</p>}
      </div>
    </div>
  );
};

export const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [trafficData, setTrafficData] = useState([]);
  const [topUsers, setTopUsers] = useState([]);
  const [rejectedRequests, setRejectedRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [timeRange, setTimeRange] = useState('24h');

  useEffect(() => {
    fetchDashboardData();
  }, [timeRange]);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, trafficRes, usersRes, rejectedRes] = await Promise.all([
        dashboardService.getStats(),
        dashboardService.getTrafficData(timeRange),
        dashboardService.getTopUsers(10),
        dashboardService.getRejectedRequests(5)
      ]);

      setStats(statsRes);
      setTrafficData(trafficRes.data || []);
      setTopUsers(usersRes.data || []);
      setRejectedRequests(rejectedRes.data || []);
    } catch (err) {
      setError('Failed to load dashboard data. Using mock data for demonstration.');
      // Mock data for demonstration
      setStats({
        totalRequests: '1,234,567',
        rejectedRequests: '12,456',
        activeUsers: '2,341',
        avgResponseTime: '245ms'
      });
      setTrafficData([
        { time: '00:00', requests: 400, rejected: 24 },
        { time: '04:00', requests: 3000, rejected: 1398 },
        { time: '08:00', requests: 2000, rejected: 9800 },
        { time: '12:00', requests: 2780, rejected: 3908 },
        { time: '16:00', requests: 1890, rejected: 4800 },
        { time: '20:00', requests: 2390, rejected: 3800 },
        { time: '24:00', requests: 3490, rejected: 4300 }
      ]);
      setTopUsers([
        { id: 1, email: 'user1@example.com', requests: 15234, tier: 'premium' },
        { id: 2, email: 'user2@example.com', requests: 12456, tier: 'standard' },
        { id: 3, email: 'user3@example.com', requests: 9876, tier: 'premium' },
        { id: 4, email: 'user4@example.com', requests: 8765, tier: 'standard' }
      ]);
      setRejectedRequests([
        { id: 1, email: 'abuser@example.com', reason: 'Rate limit exceeded', time: '2 hours ago' },
        { id: 2, email: 'bot@example.com', reason: 'Suspicious pattern', time: '3 hours ago' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="space-y-6">
          <SkeletonLoader count={4} height="h-20" />
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-6 animate-fadeIn">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-600 mt-1">Welcome back! Here's your API performance overview.</p>
          </div>
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="input w-full md:w-48"
          >
            <option value="24h">Last 24 Hours</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
          </select>
        </div>

        {/* Error Alert */}
        {error && (
          <Alert
            type="warning"
            message={error}
            onClose={() => setError('')}
          />
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            icon={BarChart3}
            label="Total Requests"
            value={stats?.totalRequests || '0'}
            subtext="All API calls"
            color="bg-blue-600"
          />
          <StatCard
            icon={AlertCircle}
            label="Rejected Requests"
            value={stats?.rejectedRequests || '0'}
            subtext="Rate limited"
            color="bg-red-600"
          />
          <StatCard
            icon={Users}
            label="Active Users"
            value={stats?.activeUsers || '0'}
            subtext="Unique API keys"
            color="bg-green-600"
          />
          <StatCard
            icon={TrendingUp}
            label="Avg Response Time"
            value={stats?.avgResponseTime || '0ms'}
            subtext="Server performance"
            color="bg-yellow-600"
          />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Traffic Chart */}
          <div className="lg:col-span-2 card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Traffic Overview</h2>
            {trafficData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={trafficData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="time" stroke="#6b7280" />
                  <YAxis stroke="#6b7280" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px'
                    }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="requests"
                    stroke="#3B82F6"
                    strokeWidth={2}
                    dot={{ fill: '#3B82F6' }}
                    name="Successful Requests"
                  />
                  <Line
                    type="monotone"
                    dataKey="rejected"
                    stroke="#EF4444"
                    strokeWidth={2}
                    dot={{ fill: '#EF4444' }}
                    name="Rejected Requests"
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-gray-500 text-center py-8">No traffic data available</p>
            )}
          </div>

          {/* Top Users */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Top Users</h2>
            <div className="space-y-3">
              {topUsers.slice(0, 5).map((user) => (
                <div
                  key={user.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-900">{user.email}</p>
                    <p className="text-xs text-gray-500">{user.requests.toLocaleString()} requests</p>
                  </div>
                  <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
                    user.tier === 'premium'
                      ? 'bg-purple-100 text-purple-700'
                      : 'bg-blue-100 text-blue-700'
                  }`}>
                    {user.tier}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Rejections */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Rate Limit Violations</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-gray-200">
                <tr>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">User</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Reason</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Time</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {rejectedRequests.map((req) => (
                  <tr key={req.id} className="hover:bg-gray-50">
                    <td className="py-3 px-4 text-gray-900">{req.email}</td>
                    <td className="py-3 px-4 text-gray-600">{req.reason}</td>
                    <td className="py-3 px-4 text-gray-600">{req.time}</td>
                    <td className="py-3 px-4">
                      <span className="inline-block px-3 py-1 rounded-full bg-red-100 text-red-700 text-xs font-semibold">
                        Blocked
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};
