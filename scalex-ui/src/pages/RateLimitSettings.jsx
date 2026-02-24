import React, { useState, useEffect } from 'react';
import { Save, AlertCircle } from 'lucide-react';
import { MainLayout } from '../layouts/MainLayout';
import { LoadingSpinner, SkeletonLoader } from '../components/Loading';
import { Alert } from '../components/Alert';
import { Button, Input, Select } from '../components/FormElements';
import { rateLimitService } from '../services/api';

const TierCard = ({ tier, limits, onUpdate, isUpdating }) => {
  const [formData, setFormData] = useState(limits);
  const [changed, setChanged] = useState(false);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setChanged(true);
  };

  const handleSave = () => {
    onUpdate(tier, formData);
    setChanged(false);
  };

  const colors = {
    free: 'from-blue-500 to-blue-600',
    standard: 'from-green-500 to-green-600',
    premium: 'from-purple-500 to-purple-600',
    enterprise: 'from-indigo-500 to-indigo-600'
  };

  return (
    <div className="card border-t-4 border-blue-600 hover:shadow-lg transition-shadow">
      <div className={`inline-block bg-gradient-to-r ${colors[tier]} text-white px-4 py-2 rounded-lg font-semibold mb-4 capitalize`}>
        {tier} Tier
      </div>

      <div className="space-y-4">
        <div>
          <label className="text-sm font-medium text-gray-700">
            Requests per Minute
          </label>
          <input
            type="number"
            value={formData.requestsPerMinute}
            onChange={(e) => handleChange('requestsPerMinute', parseInt(e.target.value))}
            className="input mt-2"
          />
          <p className="text-xs text-gray-500 mt-1">Maximum API requests allowed per minute</p>
        </div>

        <div>
          <label className="text-sm font-medium text-gray-700">
            Requests per Hour
          </label>
          <input
            type="number"
            value={formData.requestsPerHour}
            onChange={(e) => handleChange('requestsPerHour', parseInt(e.target.value))}
            className="input mt-2"
          />
          <p className="text-xs text-gray-500 mt-1">Maximum API requests allowed per hour</p>
        </div>

        <div>
          <label className="text-sm font-medium text-gray-700">
            Requests per Day
          </label>
          <input
            type="number"
            value={formData.requestsPerDay}
            onChange={(e) => handleChange('requestsPerDay', parseInt(e.target.value))}
            className="input mt-2"
          />
          <p className="text-xs text-gray-500 mt-1">Maximum API requests allowed per day</p>
        </div>

        <div>
          <label className="text-sm font-medium text-gray-700">
            Concurrent Connections
          </label>
          <input
            type="number"
            value={formData.concurrentConnections}
            onChange={(e) => handleChange('concurrentConnections', parseInt(e.target.value))}
            className="input mt-2"
          />
          <p className="text-xs text-gray-500 mt-1">Maximum concurrent API connections</p>
        </div>

        {changed && (
          <Button
            variant="primary"
            onClick={handleSave}
            loading={isUpdating}
            className="w-full flex items-center justify-center gap-2"
          >
            <Save size={18} />
            Save Changes
          </Button>
        )}
      </div>
    </div>
  );
};

export const RateLimitSettings = () => {
  const [limits, setLimits] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchLimits();
  }, []);

  const fetchLimits = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await rateLimitService.getSettings();
      setLimits(response.data || {});
    } catch (err) {
      setError('Failed to load rate limit settings. Using demo data.');
      setLimits({
        free: {
          requestsPerMinute: 10,
          requestsPerHour: 100,
          requestsPerDay: 1000,
          concurrentConnections: 2
        },
        standard: {
          requestsPerMinute: 100,
          requestsPerHour: 5000,
          requestsPerDay: 100000,
          concurrentConnections: 10
        },
        premium: {
          requestsPerMinute: 1000,
          requestsPerHour: 50000,
          requestsPerDay: 1000000,
          concurrentConnections: 50
        },
        enterprise: {
          requestsPerMinute: 5000,
          requestsPerHour: 500000,
          requestsPerDay: 10000000,
          concurrentConnections: 200
        }
      });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateLimits = async (tier, newLimits) => {
    setUpdating(true);
    setError('');
    try {
      await rateLimitService.updatePremiumLimits({
        tier,
        ...newLimits
      });
      setLimits(prev => ({
        ...prev,
        [tier]: newLimits
      }));
      setSuccess(`${tier.charAt(0).toUpperCase() + tier.slice(1)} tier limits updated!`);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.log('Error:', err);
      // Demo mode
      setLimits(prev => ({
        ...prev,
        [tier]: newLimits
      }));
      setSuccess(`${tier.charAt(0).toUpperCase() + tier.slice(1)} tier limits updated! (Demo)`);
      setTimeout(() => setSuccess(''), 3000);
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="space-y-6">
          <SkeletonLoader count={4} height="h-40" />
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Rate Limit Settings</h1>
          <p className="text-gray-600 mt-1">Configure request limits for each subscription tier</p>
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

        {/* Info Box */}
        <div className="card bg-blue-50 border-l-4 border-blue-600 flex gap-4">
          <AlertCircle className="text-blue-600 flex-shrink-0 mt-1" size={20} />
          <div>
            <h3 className="font-semibold text-blue-900">How Rate Limits Work</h3>
            <p className="text-sm text-blue-800 mt-1">
              Rate limits are enforced to ensure fair usage and service stability. When a user exceeds their limit, their requests are rejected with a 429 Too Many Requests response. Limits are reset daily at midnight UTC.
            </p>
          </div>
        </div>

        {/* Tier Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {limits && ['free', 'standard', 'premium', 'enterprise'].map(tier => (
            <TierCard
              key={tier}
              tier={tier}
              limits={limits[tier] || {}}
              onUpdate={handleUpdateLimits}
              isUpdating={updating}
            />
          ))}
        </div>

        {/* Advanced Settings */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Advanced Settings</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="text-sm font-medium text-gray-700">
                Burst Window (seconds)
              </label>
              <input
                type="number"
                defaultValue="60"
                className="input mt-2"
              />
              <p className="text-xs text-gray-500 mt-1">Time window for burst rate limiting</p>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">
                Auto-Block Duration (minutes)
              </label>
              <input
                type="number"
                defaultValue="15"
                className="input mt-2"
              />
              <p className="text-xs text-gray-500 mt-1">How long to block users after abuse detection</p>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">
                Abuse Detection Threshold
              </label>
              <input
                type="number"
                defaultValue="150"
                className="input mt-2"
              />
              <p className="text-xs text-gray-500 mt-1">Percentage over limit to trigger abuse detection</p>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">
                Throttling Strategy
              </label>
              <Select
                options={[
                  { value: 'fixed', label: 'Fixed Window' },
                  { value: 'sliding', label: 'Sliding Window' },
                  { value: 'token', label: 'Token Bucket' }
                ]}
                defaultValue="sliding"
                className="mt-2"
              />
              <p className="text-xs text-gray-500 mt-1">Algorithm for rate limit calculation</p>
            </div>
          </div>

          <Button variant="primary" className="mt-6 flex items-center gap-2">
            <Save size={18} />
            Save Advanced Settings
          </Button>
        </div>

        {/* Rate Limit Examples */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Rate Limit Examples</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-gray-200 bg-gray-50">
                <tr>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Tier</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-700">Per Minute</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-700">Per Hour</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-700">Per Day</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {limits && Object.entries(limits).map(([tier, config]) => (
                  <tr key={tier} className="hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium text-gray-900 capitalize">{tier}</td>
                    <td className="py-3 px-4 text-right text-gray-600">{config.requestsPerMinute}</td>
                    <td className="py-3 px-4 text-right text-gray-600">{config.requestsPerHour}</td>
                    <td className="py-3 px-4 text-right text-gray-600">{config.requestsPerDay}</td>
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
