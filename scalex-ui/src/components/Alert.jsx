import React from 'react';
import { AlertCircle, CheckCircle, Info, AlertTriangle } from 'lucide-react';

export const Alert = ({ type = 'info', message, onClose, closable = true }) => {
  const types = {
    info: { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-700', icon: Info },
    success: { bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-700', icon: CheckCircle },
    error: { bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-700', icon: AlertCircle },
    warning: { bg: 'bg-yellow-50', border: 'border-yellow-200', text: 'text-yellow-700', icon: AlertTriangle }
  };

  const config = types[type];
  const Icon = config.icon;

  return (
    <div className={`${config.bg} border ${config.border} rounded-lg p-4 flex items-start gap-3 fade-in`}>
      <Icon className={`flex-shrink-0 w-5 h-5 ${config.text}`} />
      <p className={`flex-1 ${config.text} text-sm`}>{message}</p>
      {closable && (
        <button
          onClick={onClose}
          className={`text-gray-400 hover:text-gray-600`}
        >
          ✕
        </button>
      )}
    </div>
  );
};
