'use client';

import { memo } from 'react';

const TableSkeleton = memo(() => {
  const rows = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  
  return (
    <div className="w-full overflow-x-auto animate-pulse">
      {/* Header */}
      <div className="bg-gray-50 border-b border-gray-200 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="w-32 h-5 bg-gray-200 rounded"></div>
          <div className="w-24 h-4 bg-gray-200 rounded"></div>
        </div>
      </div>
      
      {/* Table Header */}
      <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
        <div className="flex gap-4">
          <div className="w-24 h-4 bg-gray-200 rounded"></div>
          <div className="w-48 h-4 bg-gray-200 rounded"></div>
          <div className="w-32 h-4 bg-gray-200 rounded"></div>
          <div className="w-20 h-4 bg-gray-200 rounded"></div>
          <div className="w-16 h-4 bg-gray-200 rounded"></div>
          <div className="w-32 h-4 bg-gray-200 rounded"></div>
          <div className="w-24 h-4 bg-gray-200 rounded"></div>
        </div>
      </div>
      
      {/* Table Rows */}
      {rows.map((_, idx) => (
        <div key={idx} className="px-4 py-4 border-b border-gray-100">
          <div className="flex gap-4 items-center">
            <div className="w-24 h-4 bg-gray-200 rounded"></div>
            <div className="w-48 h-4 bg-gray-200 rounded"></div>
            <div className="w-32 h-4 bg-gray-200 rounded"></div>
            <div className="w-20 h-4 bg-gray-200 rounded"></div>
            <div className="w-16 h-4 bg-gray-200 rounded"></div>
            <div className="w-32 h-4 bg-gray-200 rounded"></div>
            <div className="w-24 h-4 bg-gray-200 rounded"></div>
          </div>
        </div>
      ))}
      
      {/* Footer */}
      <div className="px-4 py-3 bg-gray-50 border-t border-gray-200">
        <div className="w-32 h-4 bg-gray-200 rounded"></div>
      </div>
    </div>
  );
});

TableSkeleton.displayName = 'TableSkeleton';
export default TableSkeleton;