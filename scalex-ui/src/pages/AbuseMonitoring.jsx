import React, { useState, useEffect } from 'react';
import { AlertTriangle, ShieldOff, ShieldCheck, TrendingUp } from 'lucide-react';
import { MainLayout } from '../layouts/MainLayout';
import { LoadingSpinner, SkeletonLoader } from '../components/Loading';
import { Alert } from '../components/Alert';
import { Button } from '../components/FormElements';
import { abuseMonitorService } from '../services/api';

const AbuseUserRow = ({ user, onBlock, onUnblock, isUpdating }) => {
  const severityColor = {
    critical: 'text-red-700 bg-red-50',
    high: 'text-orange-700 bg-orange-50',
    medium: 'text-yellow-700 bg-yellow-50',
    low: 'text-blue-700 bg-blue-50'
  };

  return (
    <tr className="hover:bg-gray-50 border-b border-gray-200">
      <td className="py-4 px-4">
        <div>
          <p className="font-medium text-gray-900">{user.email}</p>
          <p className="text-xs text-gray-500">ID: {user.id}</p>
        </div>
      </td>
      <td className="py-4 px-4 text-right">
        <div>
          <p className="font-semibold text-red-600">{user.violationCount}</p>
          <p className="text-xs text-gray-500">violations</p>
        </div>
      </td>
      <td className="py-4 px-4 text-right">
        <div>
          <p className="font-semibold text-gray-900">{user.percentageOverLimit}%</p>
          <p className="text-xs text-gray-500">over limit</p>
        </div>
      </td>
      <td className="py-4 px-4">
        <span className={`text-xs font-semibold px-3 py-1 rounded-full ${severityColor[user.severity]}`}>
          {user.severity.toUpperCase()}
        </span>
      </td>
      <td className="py-4 px-4 text-right text-sm text-gray-600">
        {new Date(user.lastViolation).toLocaleDateString()}
      </td>
      <td className="py-4 px-4">
        {user.isBlocked ? (
          <Button
            variant="secondary"
            onClick={() => onUnblock(user.id)}
            loading={isUpdating}
            className="btn-small"
          >
            Unblock
          </Button>
        ) : (
          <Button
            variant="danger"
            onClick={() => onBlock(user.id)}
            loading={isUpdating}
            className="btn-small"
          >
            Block
          </Button>
        )}
      </td>
    </tr>
  );
};

export const AbuseMonitoring = () => {
  const [abusingUsers, setAbusingUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [filterSeverity, setFilterSeverity] = useState('all');
  const [searchEmail, setSearchEmail] = useState('');

  useEffect(() => {
    fetchAbusingUsers();
  }, []);

  useEffect(() => {
    filterUsers();
  }, [abusingUsers, filterSeverity, searchEmail]);

  const fetchAbusingUsers = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await abuseMonitorService.getAbusingUsers();
      setAbusingUsers(response.data || []);
    } catch (err) {
      setError('Failed to load abuse data. Using demo data.');
      setAbusingUsers([
        {
          id: 1,
          email: 'abusive-user1@example.com',
          violationCount: 15,
          percentageOverLimit: 350,
          severity: 'critical',
          lastViolation: '2024-01-15T14:30:00',
          isBlocked: false,
          reason: 'Continuous rate limit violations'
        },
        {
          id: 2,
          email: 'suspicious-bot@example.com',
          violationCount: 8,
          percentageOverLimit: 220,
          severity: 'high',
          lastViolation: '2024-01-15T13:20:00',
          isBlocked: false,
          reason: 'Suspected bot activity'
        },
        {
          id: 3,
          email: 'overuse@example.com',
          violationCount: 5,
          percentageOverLimit: 180,
          severity: 'high',
          lastViolation: '2024-01-15T12:15:00',
          isBlocked: true,
          reason: 'Excessive API usage'
        },
        {
          id: 4,
          email: 'moderate-abuse@example.com',
          violationCount: 3,
          percentageOverLimit: 125,
          severity: 'medium',
          lastViolation: '2024-01-15T10:45:00',
          isBlocked: false,
          reason: 'Minor rate limit violations'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const filterUsers = () => {
    let filtered = abusingUsers;

    if (filterSeverity !== 'all') {
      filtered = filtered.filter(u => u.severity === filterSeverity);
    }

    if (searchEmail) {
      filtered = filtered.filter(u =>
        u.email.toLowerCase().includes(searchEmail.toLowerCase())
      );
    }

    setFilteredUsers(filtered);
  };

  const handleBlockUser = async (userId) => {
    if (!window.confirm('Are you sure you want to block this user?')) return;

    setUpdating(true);
    setError('');
    try {
      await abuseMonitorService.blockUser(userId, 'Manual block by admin');
      setAbusingUsers(abusingUsers.map(u =>
        u.id === userId ? { ...u, isBlocked: true } : u
      ));
      setSuccess('User blocked successfully');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.log('Error:', err);
      // Demo mode
      setAbusingUsers(abusingUsers.map(u =>
        u.id === userId ? { ...u, isBlocked: true } : u
      ));
      setSuccess('User blocked successfully (Demo)');
      setTimeout(() => setSuccess(''), 3000);
    } finally {
      setUpdating(false);
    }
  };

  const handleUnblockUser = async (userId) => {
    if (!window.confirm('Are you sure you want to unblock this user?')) return;

    setUpdating(true);
    setError('');
    try {
      await abuseMonitorService.unblockUser(userId);
      setAbusingUsers(abusingUsers.map(u =>
        u.id === userId ? { ...u, isBlocked: false } : u
      ));
      setSuccess('User unblocked successfully');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.log('Error:', err);
      // Demo mode
      setAbusingUsers(abusingUsers.map(u =>
        u.id === userId ? { ...u, isBlocked: false } : u
      ));
      setSuccess('User unblocked successfully (Demo)');
      setTimeout(() => setSuccess(''), 3000);
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="space-y-4">
          <SkeletonLoader count={5} height="h-16" />
        </div>
      </MainLayout>
    );
  }

  const criticalCount = abusingUsers.filter(u => u.severity === 'critical').length;
  const blockedCount = abusingUsers.filter(u => u.isBlocked).length;

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Abuse Monitoring</h1>
          <p className="text-gray-600 mt-1">Monitor and manage users exceeding rate limits</p>
        </div>

        {/* Alerts */}
        {error && (
          <Alert
            type="error"
            message={error}
            onClose={() => setError('')}
          />
        )}
        {success && (
          <Alert
            type="success"
            message={success}
            onClose={() => setSuccess('')}
          />
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="card flex items-start gap-4 hover:shadow-lg transition-shadow">
            <div className="p-3 rounded-lg bg-red-100">
              <AlertTriangle className="text-red-600" size={24} />
            </div>
            <div>
              <p className="text-gray-600 text-sm">Critical Violations</p>
              <p className="text-2xl font-bold text-gray-900">{criticalCount}</p>
              <p className="text-xs text-gray-500 mt-1">Require immediate action</p>
            </div>
          </div>

          <div className="card flex items-start gap-4 hover:shadow-lg transition-shadow">
            <div className="p-3 rounded-lg bg-orange-100">
              <TrendingUp className="text-orange-600" size={24} />
            </div>
            <div>
              <p className="text-gray-600 text-sm">Total Violations</p>
              <p className="text-2xl font-bold text-gray-900">{abusingUsers.length}</p>
              <p className="text-xs text-gray-500 mt-1">Users exceeding limits</p>
            </div>
          </div>

          <div className="card flex items-start gap-4 hover:shadow-lg transition-shadow">
            <div className="p-3 rounded-lg bg-purple-100">
              <ShieldOff className="text-purple-600" size={24} />
            </div>
            <div>
              <p className="text-gray-600 text-sm">Blocked Users</p>
              <p className="text-2xl font-bold text-gray-900">{blockedCount}</p>
              <p className="text-xs text-gray-500 mt-1">Currently blocked</p>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Filters</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Search Email</label>
              <input
                type="text"
                placeholder="Search user email..."
                value={searchEmail}
                onChange={(e) => setSearchEmail(e.target.value)}
                className="input mt-2"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Severity Level</label>
              <select
                value={filterSeverity}
                onChange={(e) => setFilterSeverity(e.target.value)}
                className="input mt-2"
              >
                <option value="all">All Levels</option>
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Users Table */}
        <div className="card overflow-x-auto">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Abusive Users</h2>
          {filteredUsers.length === 0 ? (
            <div className="text-center py-12">
              <ShieldCheck className="mx-auto text-green-600 mb-4" size={48} />
              <p className="text-gray-600">No users exceeding limits</p>
              <p className="text-gray-400 text-sm mt-1">All users are within their rate limits</p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="border-b border-gray-200 bg-gray-50">
                <tr>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">User</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-700">Violations</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-700">Over Limit</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Severity</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-700">Last Violation</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-700">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map(user => (
                  <AbuseUserRow
                    key={user.id}
                    user={user}
                    onBlock={handleBlockUser}
                    onUnblock={handleUnblockUser}
                    isUpdating={updating}
                  />
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Info Section */}
        <div className="card bg-yellow-50 border-l-4 border-yellow-600">
          <h3 className="font-semibold text-yellow-900 mb-2">About Abuse Detection</h3>
          <ul className="text-sm text-yellow-800 space-y-2 list-disc list-inside">
            <li>Violations are automatically detected when users exceed their rate limits</li>
            <li>Severity is calculated based on percentage over limit and violation frequency</li>
            <li>Automatic blocking is triggered for critical violations (&gt;300% over limit)</li>
            <li>Blocked users cannot make API requests until manually unblocked</li>
            <li>All abuse events are logged and can be reviewed</li>
          </ul>
        </div>
      </div>
    </MainLayout>
  );
};
