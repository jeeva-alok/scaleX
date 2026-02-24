import apiClient from './axiosClient';

const API_BASE = '';

export const dashboardService = {
  // Get dashboard stats
  getStats: async () => {
    try {
      const response = await apiClient.get(`${API_BASE}/dashboard/stats`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Get traffic data for charts
  getTrafficData: async (timeRange = '24h') => {
    try {
      const response = await apiClient.get(`${API_BASE}/dashboard/traffic`, {
        params: { range: timeRange }
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Get top users
  getTopUsers: async (limit = 10) => {
    try {
      const response = await apiClient.get(`${API_BASE}/dashboard/top-users`, {
        params: { limit }
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Get rejected requests
  getRejectedRequests: async (limit = 10) => {
    try {
      const response = await apiClient.get(`${API_BASE}/dashboard/rejected`, {
        params: { limit }
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  }
};

export const apiKeyService = {
  // Get all API keys for user
  getApiKeys: async () => {
    try {
      const response = await apiClient.get(`${API_BASE}/api-keys`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Generate new API key
  generateApiKey: async (name) => {
    try {
      const response = await apiClient.post(`${API_BASE}/api-keys`, { name });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Activate API key
  activateApiKey: async (keyId) => {
    try {
      const response = await apiClient.patch(`${API_BASE}/api-keys/${keyId}/activate`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Deactivate API key
  deactivateApiKey: async (keyId) => {
    try {
      const response = await apiClient.patch(`${API_BASE}/api-keys/${keyId}/deactivate`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Delete API key
  deleteApiKey: async (keyId) => {
    try {
      const response = await apiClient.delete(`${API_BASE}/api-keys/${keyId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  }
};

export const rateLimitService = {
  // Get rate limit settings
  getSettings: async () => {
    try {
      const response = await apiClient.get(`${API_BASE}/rate-limits`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Update rate limit for user
  updateUserLimit: async (userId, limit) => {
    try {
      const response = await apiClient.patch(`${API_BASE}/rate-limits/users/${userId}`, { limit });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Update premium tier limits
  updatePremiumLimits: async (limitData) => {
    try {
      const response = await apiClient.patch(`${API_BASE}/rate-limits/premium`, limitData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Get limit history
  getLimitHistory: async (userId) => {
    try {
      const response = await apiClient.get(`${API_BASE}/rate-limits/history/${userId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  }
};

export const abuseMonitorService = {
  // Get users exceeding limits
  getAbusingUsers: async () => {
    try {
      const response = await apiClient.get(`${API_BASE}/abuse/users`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Block user
  blockUser: async (userId, reason = '') => {
    try {
      const response = await apiClient.post(`${API_BASE}/abuse/block/${userId}`, { reason });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Unblock user
  unblockUser: async (userId) => {
    try {
      const response = await apiClient.patch(`${API_BASE}/abuse/unblock/${userId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Get abuse details
  getAbuseDetails: async (userId) => {
    try {
      const response = await apiClient.get(`${API_BASE}/abuse/details/${userId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  }
};

export const userService = {
  // Get all users
  getUsers: async (page = 1, limit = 20) => {
    try {
      const response = await apiClient.get(`${API_BASE}/users`, {
        params: { page, limit }
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Get user details
  getUserDetails: async (userId) => {
    try {
      const response = await apiClient.get(`${API_BASE}/users/${userId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Update user tier
  updateUserTier: async (userId, tier) => {
    try {
      const response = await apiClient.patch(`${API_BASE}/users/${userId}/tier`, { tier });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  }
};
