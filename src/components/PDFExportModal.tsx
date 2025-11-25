import React, { useState, useEffect } from 'react';
import { X, Download, Check, Settings } from 'lucide-react';
import { TableColumn } from './SortableTable';

interface PDFExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onExport: (selectedColumns: string[]) => void;
  columns: TableColumn[];
  title: string;
}

const PDFExportModal: React.FC<PDFExportModalProps> = ({
  isOpen,
  onClose,
  onExport,
  columns,
  title
}) => {
  const [selectedColumns, setSelectedColumns] = useState<string[]>([]);

  // Initialize with all columns except actions
  useEffect(() => {
    if (isOpen) {
      const exportableColumns = columns
        .filter(col => col.key !== 'actions')
        .map(col => col.key);
      setSelectedColumns(exportableColumns);
    }
  }, [isOpen, columns]);

  const handleColumnToggle = (columnKey: string) => {
    setSelectedColumns(prev => 
      prev.includes(columnKey)
        ? prev.filter(key => key !== columnKey)
        : [...prev, columnKey]
    );
  };

  const handleSelectAll = () => {
    const exportableColumns = columns
      .filter(col => col.key !== 'actions')
      .map(col => col.key);
    setSelectedColumns(exportableColumns);
  };

  const handleSelectNone = () => {
    setSelectedColumns([]);
  };

  const handleExport = () => {
    if (selectedColumns.length > 0) {
      onExport(selectedColumns);
      onClose();
    }
  };

  if (!isOpen) return null;

  const exportableColumns = columns.filter(col => col.key !== 'actions');

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 max-h-[80vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <Settings className="w-5 h-5 text-royal-blue" />
            <h2 className="text-lg font-semibold text-gray-900">
              Configure PDF Export
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          <div className="mb-4">
            <h3 className="text-sm font-medium text-gray-900 mb-2">
              Export: {title}
            </h3>
            <p className="text-sm text-gray-600">
              Select the columns you want to include in the PDF export. All data will be displayed without truncation.
            </p>
          </div>

          {/* Select All/None */}
          <div className="flex space-x-2 mb-4">
            <button
              onClick={handleSelectAll}
              className="text-xs px-3 py-1 bg-royal-blue text-white rounded hover:bg-royal-blue-dark transition-colors"
            >
              Select All
            </button>
            <button
              onClick={handleSelectNone}
              className="text-xs px-3 py-1 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 transition-colors"
            >
              Select None
            </button>
          </div>

          {/* Column Selection */}
          <div className="max-h-60 overflow-y-auto border border-gray-200 rounded-lg">
            {exportableColumns.map((column) => (
              <label
                key={column.key}
                className="flex items-center space-x-3 p-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
              >
                <div className="relative">
                  <input
                    type="checkbox"
                    checked={selectedColumns.includes(column.key)}
                    onChange={() => handleColumnToggle(column.key)}
                    className="sr-only"
                  />
                  <div className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-colors ${
                    selectedColumns.includes(column.key)
                      ? 'bg-royal-blue border-royal-blue'
                      : 'border-gray-300 hover:border-royal-blue'
                  }`}>
                    {selectedColumns.includes(column.key) && (
                      <Check className="w-3 h-3 text-white" />
                    )}
                  </div>
                </div>
                <span className="text-sm text-gray-900 flex-1">
                  {column.label}
                </span>
              </label>
            ))}
          </div>

          {/* Selected Count */}
          <div className="mt-4 text-sm text-gray-600">
            {selectedColumns.length} of {exportableColumns.length} columns selected
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end space-x-3 p-6 border-t border-gray-200 bg-gray-50">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleExport}
            disabled={selectedColumns.length === 0}
            className="px-4 py-2 text-sm font-medium text-white bg-royal-blue rounded-md hover:bg-royal-blue-dark disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
          >
            <Download className="w-4 h-4" />
            <span>Export PDF</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default PDFExportModal;