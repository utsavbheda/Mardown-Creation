import React from 'react';
import { FileText, Clock, HardDrive } from 'lucide-react';

interface ConversionStatsProps {
  originalSize: number;
  convertedSize: number;
  conversionTime: number;
}

export const ConversionStats: React.FC<ConversionStatsProps> = ({
  originalSize,
  convertedSize,
  conversionTime
}) => {
  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="flex flex-wrap gap-4 text-sm text-gray-600 dark:text-gray-400">
      <div className="flex items-center gap-1">
        <HardDrive size={14} />
        <span>Original: {formatSize(originalSize)}</span>
      </div>
      <div className="flex items-center gap-1">
        <FileText size={14} />
        <span>Markdown: {formatSize(convertedSize)}</span>
      </div>
      <div className="flex items-center gap-1">
        <Clock size={14} />
        <span>Time: {conversionTime}ms</span>
      </div>
    </div>
  );
};
