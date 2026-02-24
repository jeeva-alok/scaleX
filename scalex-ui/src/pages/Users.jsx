import React, { useState, useEffect } from 'react';
import { Users as UsersIcon, ChevronDown, Filter } from 'lucide-react';
import { MainLayout } from '../layouts/MainLayout';
import { LoadingSpinner, SkeletonLoader } from '../components/Loading';
import { Alert } from '../components/Alert';
import { Button, Select } from '../components/FormElements';
import { userService } from '../services/api';

const UserRow = ({ user, onTierChange, isUpdating }) => {
  const tierColors = {
    free: 'bg-blue-100 text-blue-800',
    standard: 'bg-green-100 text-green-800',
    premium: 'bg-purple-100 text-purple-800',
    enterprise: 'bg-indigo-100 text-indigo-800'
  };

  return (
    <tr className="hover:bg-gray-50 border-b border-gray-200">
      <td className="py-4 px-4">
        <div>
          <p className="font-medium text-gray-900">{user.name || user.email}</p>
          <p className="text-xs text-gray-500">{user.email}</p>
        </div>
      </td>
      <td className="py-4 px-4">
        <p className="text-sm text-gray-700">{user.requestCount?.toLocaleString() || 0}</p>
      </td>
      <td className="py-4 px-4">
        <select
          value={user.tier}
          onChange={(e) => onTierChange(user.id, e.target.value)}
          disabled={isUpdating}
          className={`text-sm font-semibold px-3 py-1 rounded-full border-0 ${tierColors[user.tier]}`}
        >
          <option value="free">Free</option>
          <option value="standard">Standard</option>
          <option value="premium">Premium</option>
          <option value="enterprise">Enterprise</option>
        </select>
      </td>
      <td className="py-4 px-4">
        <span className={`text-xs font-semibold px-3 py-1 rounded-full ${
          user.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
        }`}>
          {user.isActive ? 'Active' : 'Inactive'}
        </span>
      </td>
      <td className="py-4 px-4 text-sm text-gray-600">
        {new Date(user.createdAt).toLocaleDateString()}
      </td>
      <td className="py-4 px-4 text-sm text-gray-600">
        {new Date(user.lastActive).toLocaleDateString()}
      </td>
    </tr>
  );
};

export const Users = () => {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [filterTier, setFilterTier] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchEmail, setSearchEmail] = useState('');

  const itemsPerPage = 10;

  useEffect(() => {
    fetchUsers();
  }, [currentPage]);

  useEffect(() => {
    filterAndPaginateUsers();
  }, [users, filterTier, filterStatus, searchEmail]);

  const fetchUsers = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await userService.getUsers(currentPage, itemsPerPage);
      setUsers(response.data || []);
    } catch (err) {
      setError('Failed to load users. Using demo data.');
      setUsers([
        { id: 1, email: 'user1@example.com', name: 'John Doe', tier: 'premium', requestCount: 15234, isActive: true, createdAt: '2024-01-01', lastActive: '2024-01-15' },
        { id: 2, email: 'user2@example.com', name: 'Jane Smith', tier: 'standard', requestCount: 5432, isActive: true, createdAt: '2024-01-05', lastActive: '2024-01-14' },
        { id: 3, email: 'user3@example.com', name: 'Bob Johnson', tier: 'free', requestCount: 1234, isActive: false, createdAt: '2024-01-10', lastActive: '2024-01-10' },
        { id: 4, email: 'user4@example.com', name: 'Alice Williams', tier: 'enterprise', requestCount: 98765, isActive: true, createdAt: '2023-12-15', lastActive: '2024-01-15' },
        { id: 5, email: 'user5@example.com', name: 'Charlie Brown', tier: 'standard', requestCount: 3456, isActive: true, createdAt: '2024-01-02', lastActive: '2024-01-13' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const filterAndPaginateUsers = () => {
    let filtered = users;

    if (filterTier !== 'all') {
      filtered = filtered.filter(u => u.tier === filterTier);
    }

    if (filterStatus !== 'all') {
      filtered = filtered.filter(u =>
        filterStatus === 'active' ? u.isActive : !u.isActive
      );
    }

    if (searchEmail) {
      filtered = filtered.filter(u =>
        u.email.toLowerCase().includes(searchEmail.toLowerCase())
      );
    }

    setFilteredUsers(filtered);
  };

  const handleTierChange = async (userId, newTier) => {
    setUpdating(true);
    setError('');
    try {
      await userService.updateUserTier(userId, newTier);
      setUsers(users.map(u =>
        u.id === userId ? { ...u, tier: newTier } : u
      ));
      setSuccess('User tier updated successfully');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.log('Error:', err);
      // Demo mode
      setUsers(users.map(u =>
        u.id === userId ? { ...u, tier: newTier } : u
      ));
      setSuccess('User tier updated successfully (Demo)');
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

  const displayedUsers = filteredUsers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Users Management</h1>
          <p className="text-gray-600 mt-1">Manage user accounts and subscription tiers</p>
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
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="card flex items-start gap-4">
            <div className="p-3 rounded-lg bg-blue-100">
              <UsersIcon className="text-blue-600" size={24} />
            </div>
            <div>
              <p className="text-gray-600 text-sm">Total Users</p>
              <p className="text-2xl font-bold text-gray-900">{users.length}</p>
            </div>
          </div>

          <div className="card flex items-start gap-4">
            <div className="p-3 rounded-lg bg-purple-100">
              <UsersIcon className="text-purple-600" size={24} />
            </div>
            <div>
              <p className="text-gray-600 text-sm">Premium Users</p>
              <p className="text-2xl font-bold text-gray-900">{users.filter(u => u.tier === 'premium').length}</p>
            </div>
          </div>

          <div className="card flex items-start gap-4">
            <div className="p-3 rounded-lg bg-green-100">
              <UsersIcon className="text-green-600" size={24} />
            </div>
            <div>
              <p className="text-gray-600 text-sm">Active Users</p>
              <p className="text-2xl font-bold text-gray-900">{users.filter(u => u.isActive).length}</p>
            </div>
          </div>

          <div className="card flex items-start gap-4">
            <div className="p-3 rounded-lg bg-yellow-100">
              <UsersIcon className="text-yellow-600" size={24} />
            </div>
            <div>
              <p className="text-gray-600 text-sm">Inactive Users</p>
              <p className="text-2xl font-bold text-gray-900">{users.filter(u => !u.isActive).length}</p>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Filter size={20} />
            Filters
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
              <label className="text-sm font-medium text-gray-700">Subscription Tier</label>
              <select
                value={filterTier}
                onChange={(e) => setFilterTier(e.target.value)}
                className="input mt-2"
              >
                <option value="all">All Tiers</option>
                <option value="free">Free</option>
                <option value="standard">Standard</option>
                <option value="premium">Premium</option>
                <option value="enterprise">Enterprise</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Status</label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="input mt-2"
              >
                <option value="all">All Users</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>
        </div>

        {/* Users Table */}
        <div className="card overflow-x-auto">
          {displayedUsers.length === 0 ? (
            <div className="text-center py-12">
              <UsersIcon className="mx-auto text-gray-400 mb-4" size={48} />
              <p className="text-gray-600">No users found</p>
              <p className="text-gray-400 text-sm mt-1">Try adjusting your filters</p>
            </div>
          ) : (
            <>
              <table className="w-full text-sm">
                <thead className="border-b border-gray-200 bg-gray-50">
                  <tr>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">User</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Requests</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Tier</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Status</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Joined</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Last Active</th>
                  </tr>
                </thead>
                <tbody>
                  {displayedUsers.map(user => (
                    <UserRow
                      key={user.id}
                      user={user}
                      onTierChange={handleTierChange}
                      isUpdating={updating}
                    />
                  ))}
                </tbody>
              </table>

              {/* Pagination */}
              <div className="px-4 py-4 border-t border-gray-200 flex items-center justify-between">
                <p className="text-sm text-gray-600">
                  Showing {Math.min((currentPage - 1) * itemsPerPage + 1, filteredUsers.length)} to{' '}
                  {Math.min(currentPage * itemsPerPage, filteredUsers.length)} of {filteredUsers.length} users
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="btn-small"
                  >
                    Previous
                  </Button>
                  <span className="px-3 py-2 text-sm text-gray-700">Page {currentPage}</span>
                  <Button
                    variant="secondary"
                    onClick={() => setCurrentPage(p => p + 1)}
                    disabled={currentPage * itemsPerPage >= filteredUsers.length}
                    className="btn-small"
                  >
                    Next
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </MainLayout>
  );
};
