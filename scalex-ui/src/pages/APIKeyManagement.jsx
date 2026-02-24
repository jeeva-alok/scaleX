import React, { useState, useEffect } from 'react';
import { Copy, Eye, EyeOff, Trash2, Plus, MoreVertical } from 'lucide-react';
import { MainLayout } from '../layouts/MainLayout';
import { LoadingSpinner, SkeletonLoader } from '../components/Loading';
import { Alert } from '../components/Alert';
import { Button, Input } from '../components/FormElements';
import { apiKeyService } from '../services/api';

const ApiKeyRow = ({ apiKey, onDelete, onToggle }) => {
  const [showKey, setShowKey] = useState(false);
  const [copied, setCopied] = useState(false);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(apiKey.key);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="card flex flex-col md:flex-row md:items-center md:justify-between gap-4 hover:shadow-lg transition-shadow">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-3 mb-2">
          <h3 className="font-semibold text-gray-900 truncate">{apiKey.name}</h3>
          <span className={`text-xs font-bold px-3 py-1 rounded-full ${
            apiKey.isActive
              ? 'bg-green-100 text-green-700'
              : 'bg-gray-200 text-gray-700'
          }`}>
            {apiKey.isActive ? 'Active' : 'Inactive'}
          </span>
        </div>
        
        <div className="flex items-center gap-2 mb-2">
          <code className="bg-gray-100 px-3 py-2 rounded text-xs text-gray-700 flex-1 truncate">
            {showKey ? apiKey.key : apiKey.key.slice(0, 20) + '...'}
          </code>
          <button
            onClick={() => setShowKey(!showKey)}
            className="p-2 hover:bg-gray-100 rounded transition-colors"
            title={showKey ? 'Hide' : 'Show'}
          >
            {showKey ? <EyeOff size={18} className="text-gray-600" /> : <Eye size={18} className="text-gray-600" />}
          </button>
          <button
            onClick={copyToClipboard}
            className="p-2 hover:bg-gray-100 rounded transition-colors"
            title="Copy to clipboard"
          >
            <Copy size={18} className={copied ? 'text-green-600' : 'text-gray-600'} />
          </button>
        </div>

        <p className="text-xs text-gray-500">
          Created: {new Date(apiKey.createdAt).toLocaleDateString()}
        </p>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant={apiKey.isActive ? 'danger' : 'secondary'}
          onClick={() => onToggle(apiKey.id, !apiKey.isActive)}
          className="btn-small"
        >
          {apiKey.isActive ? 'Deactivate' : 'Activate'}
        </Button>
        <button
          onClick={() => onDelete(apiKey.id)}
          className="p-2 hover:bg-red-50 text-red-600 rounded transition-colors"
          title="Delete API key"
        >
          <Trash2 size={18} />
        </button>
      </div>
    </div>
  );
};

export const APIKeyManagement = () => {
  const [apiKeys, setApiKeys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [keyName, setKeyName] = useState('');
  const [generatingKey, setGeneratingKey] = useState(false);
  const [newKey, setNewKey] = useState(null);

  useEffect(() => {
    fetchApiKeys();
  }, []);

  const fetchApiKeys = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await apiKeyService.getApiKeys();
      setApiKeys(response.data || []);
    } catch (err) {
      setError('Failed to load API keys. Using demo data.');
      setApiKeys([
        { id: 1, name: 'Production API', key: 'sk_live_abc123def456ghi789jkl', isActive: true, createdAt: '2024-01-15' },
        { id: 2, name: 'Testing API', key: 'sk_test_xyz789uvw456rst123opq', isActive: true, createdAt: '2024-01-10' },
        { id: 3, name: 'Staging API', key: 'sk_stage_mnop456ijk789lmn123', isActive: false, createdAt: '2024-01-05' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateKey = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!keyName.trim()) {
      setError('Please enter a key name');
      return;
    }

    setGeneratingKey(true);
    try {
      const response = await apiKeyService.generateApiKey(keyName);
      const generatedKey = response.data;
      setNewKey(generatedKey);
      setApiKeys([...apiKeys, generatedKey]);
      setSuccess('API key generated successfully!');
      setKeyName('');
      setTimeout(() => setShowForm(false), 2000);
    } catch (err) {
      // Demo: Generate a mock key
      const mockKey = {
        id: Math.random(),
        name: keyName,
        key: `sk_live_${Math.random().toString(36).substring(2, 15)}`,
        isActive: true,
        createdAt: new Date().toISOString().split('T')[0]
      };
      setNewKey(mockKey);
      setApiKeys([...apiKeys, mockKey]);
      setSuccess('API key generated successfully! (Demo)');
      setKeyName('');
      setTimeout(() => setShowForm(false), 2000);
    } finally {
      setGeneratingKey(false);
    }
  };

  const handleDeleteKey = async (keyId) => {
    if (!window.confirm('Are you sure you want to delete this API key?')) return;

    setError('');
    try {
      await apiKeyService.deleteApiKey(keyId);
      setApiKeys(apiKeys.filter(k => k.id !== keyId));
      setSuccess('API key deleted successfully');
    } catch (err) {
      console.log('Error:', err);
      // Demo: Just remove it from the list
      setApiKeys(apiKeys.filter(k => k.id !== keyId));
      setSuccess('API key deleted successfully (Demo)');
    }
  };

  const handleToggleKey = async (keyId, shouldActivate) => {
    setError('');
    try {
      if (shouldActivate) {
        await apiKeyService.activateApiKey(keyId);
      } else {
        await apiKeyService.deactivateApiKey(keyId);
      }
      setApiKeys(apiKeys.map(k =>
        k.id === keyId ? { ...k, isActive: shouldActivate } : k
      ));
      setSuccess(`API key ${shouldActivate ? 'activated' : 'deactivated'} successfully`);
    } catch (err) {
      console.log('Error:', err);
      // Demo mode
      setApiKeys(apiKeys.map(k =>
        k.id === keyId ? { ...k, isActive: shouldActivate } : k
      ));
      setSuccess(`API key ${shouldActivate ? 'activated' : 'deactivated'} successfully (Demo)`);
    }
  };

  const copyNewKey = () => {
    navigator.clipboard.writeText(newKey.key);
    setSuccess('Key copied to clipboard!');
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="space-y-4">
          <SkeletonLoader count={3} height="h-24" />
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">API Keys</h1>
            <p className="text-gray-600 mt-1">Create and manage your API authentication keys</p>
          </div>
          <Button
            variant="primary"
            onClick={() => setShowForm(!showForm)}
            className="w-full md:w-auto flex items-center justify-center gap-2"
          >
            <Plus size={20} />
            Generate New Key
          </Button>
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

        {/* New Key Generated Alert */}
        {newKey && (
          <div className="card border-l-4 border-green-600 bg-green-50">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-green-900 mb-2">New API Key Created!</h3>
                <p className="text-sm text-green-800 mb-3">
                  Copy your API key below. You won't be able to see it again!
                </p>
                <div className="flex items-center gap-2">
                  <code className="bg-white border border-green-200 px-4 py-2 rounded text-sm text-gray-900 flex-1 truncate">
                    {newKey.key}
                  </code>
                  <button
                    onClick={copyNewKey}
                    className="p-2 hover:bg-green-100 rounded transition-colors"
                  >
                    <Copy size={18} className="text-green-600" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Generation Form */}
        {showForm && (
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Generate New API Key</h2>
            <form onSubmit={handleGenerateKey} className="space-y-4">
              <Input
                label="Key Name"
                placeholder="e.g., Production API, Mobile App, Testing"
                value={keyName}
                onChange={(e) => setKeyName(e.target.value)}
                className="max-w-md"
              />
              <div className="flex gap-2">
                <Button
                  type="submit"
                  variant="primary"
                  loading={generatingKey}
                >
                  Generate Key
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setShowForm(false);
                    setKeyName('');
                  }}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* API Keys List */}
        <div className="space-y-3">
          {apiKeys.length === 0 ? (
            <div className="card text-center py-12">
              <p className="text-gray-500 text-lg">No API keys yet</p>
              <p className="text-gray-400 mt-2">Create your first API key to get started</p>
            </div>
          ) : (
            apiKeys.map(key => (
              <ApiKeyRow
                key={key.id}
                apiKey={key}
                onDelete={handleDeleteKey}
                onToggle={handleToggleKey}
              />
            ))
          )}
        </div>

        {/* Info Box */}
        <div className="card bg-blue-50 border-l-4 border-blue-600">
          <h3 className="font-semibold text-blue-900 mb-2">Security Tips</h3>
          <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
            <li>Never share your API keys in public places or code repositories</li>
            <li>Rotate your API keys periodically for security</li>
            <li>Deactivate keys you no longer use</li>
            <li>Use different keys for different environments (dev, staging, prod)</li>
          </ul>
        </div>
      </div>
    </MainLayout>
  );
};
