import React from 'react';
import { KeyIcon, CheckCircleIcon, XCircleIcon } from './icons';

interface ApiKeyStatusProps {
  apiKey: string;
  className?: string;
}

export const ApiKeyStatus: React.FC<ApiKeyStatusProps> = ({ apiKey, className = '' }) => {
  const isValid = apiKey && apiKey.length > 10; // Basic validation

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {isValid ? (
        <>
          <CheckCircleIcon className="w-4 h-4 text-green-500" />
          <span className="text-sm text-green-600 dark:text-green-400">
            API Key Valid ({apiKey.length} karakter)
          </span>
        </>
      ) : (
        <>
          <XCircleIcon className="w-4 h-4 text-red-500" />
          <span className="text-sm text-red-600 dark:text-red-400">
            API Key tidak valid atau kosong
          </span>
        </>
      )}
    </div>
  );
};
