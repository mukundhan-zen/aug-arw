import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Search, Download, ExternalLink, AlertCircle } from 'lucide-react';
import apiService from '../services/apiService';
import { Carrier } from '../types/api';
import LoadingSpinner from '../components/LoadingSpinner';
import SortableTable, { TableColumn } from '../components/SortableTable';
import PDFExportService from '../utils/pdfExport';
import PDFExportModal from '../components/PDFExportModal';

const CarrierListPage: React.FC = () => {
  const navigate = useNavigate();
  const [carriers, setCarriers] = useState<Carrier[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showExportModal, setShowExportModal] = useState(false);

  useEffect(() => {
    loadCarriers();
  }, []);


  const loadCarriers = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await apiService.getCarriers();
      setCarriers(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load carriers');
    } finally {
      setIsLoading(false);
    }
  };

  const handleExportPDF = (selectedColumns: string[]) => {
    if (carriers.length > 0) {
      const exportData = carriers.map(carrier => ({
        carrierCode: carrier.carrierCode,
        carrierName: carrier.carrierName
      }));

      const exportColumns = columns
        .filter(col => col.key !== 'actions')
        .map(col => ({
          key: col.key,
          label: col.label,
          width: typeof col.width === 'string' ? undefined : col.width
        }));

      PDFExportService.exportWithColumnSelection({
        title: 'Insurance Carriers Report',
        filename: 'arw-carriers-report.pdf',
        data: exportData,
        columns: exportColumns,
        selectedColumns,
        includeTimestamp: true
      });
    }
  };

  const handleCarrierClick = (carrier: Carrier) => {
    navigate(`/carrier-products/${carrier.carrierCode}`);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="large" text="Loading carriers..." />
      </div>
    );
  }

  // Define table columns
  const columns: TableColumn[] = [
    {
      key: 'carrierCode',
      label: 'Carrier Code',
      sortable: true,
      filterable: true,
      width: '150px',
      render: (value: string) => (
        <span className="font-mono text-beige-700">{value}</span>
      )
    },
    {
      key: 'carrierName',
      label: 'Carrier Name',
      sortable: true,
      filterable: true,
      width: '300px',
      render: (value: string) => (
        <div className="flex items-center space-x-2">
          <Building2 className="w-4 h-4 text-beige-600" />
          <span className="font-medium text-beige-800">{value}</span>
        </div>
      )
    },
    {
      key: 'actions',
      label: 'Actions',
      sortable: false,
      width: '150px',
      render: (_, row: Carrier) => (
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleCarrierClick(row);
          }}
          className="btn-primary text-xs py-1 px-3"
        >
          <ExternalLink className="w-3 h-3 mr-1" />
          View Products
        </button>
      )
    }
  ];

  return (
    <div className="container">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="h1">Insurance Carriers</h1>
          <p className="text-tertiary">
            Browse all available insurance carriers in the ARW database
          </p>
        </div>
        
        <button
          onClick={() => setShowExportModal(true)}
          disabled={carriers.length === 0}
          className="btn-primary"
        >
          <Download className="w-4 h-4 mr-2" />
          Export PDF
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="card mb-6" style={{ borderColor: 'var(--accent-critical)', backgroundColor: 'rgba(178, 34, 34, 0.1)' }}>
          <div className="flex items-center space-x-2">
            <AlertCircle className="w-5 h-5 status-critical flex-shrink-0" />
            <div className="status-critical">{error}</div>
          </div>
        </div>
      )}

      {/* Carriers Table */}
      {carriers.length > 0 ? (
        <>
          <SortableTable
            data={carriers}
            columns={columns}
            onRowClick={handleCarrierClick}
            searchPlaceholder="Search carriers by name or code..."
            showFilters={true}
          />

          {/* Summary */}
          <div className="card mt-6">
            <h2 className="h2 mb-4">Summary</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-3xl font-mono status-info">
                  {carriers.length}
                </div>
                <div className="text-tertiary text-small mt-1">
                  Total Carriers
                </div>
              </div>
              
              <div className="text-center">
                <div className="text-3xl font-mono status-success">
                  {new Set(carriers.map(c => c.carrierCode.substring(0, 2))).size}
                </div>
                <div className="text-tertiary text-small mt-1">
                  Unique Prefixes
                </div>
              </div>
              
              <div className="text-center">
                <div className="text-3xl font-mono status-warning">
                  100%
                </div>
                <div className="text-tertiary text-small mt-1">
                  Data Coverage
                </div>
              </div>
            </div>
          </div>
        </>
      ) : (
        !isLoading && (
          <div className="card text-center py-12">
            <Building2 className="w-12 h-12 text-tertiary mx-auto mb-4" />
            <h3 className="h3 mb-2">No carriers available</h3>
            <p className="text-tertiary">
              There are no carriers available at this time.
            </p>
          </div>
        )
      )}

      {/* PDF Export Modal */}
      <PDFExportModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        onExport={handleExportPDF}
        columns={columns}
        title="Insurance Carriers"
      />
    </div>
  );
};

export default CarrierListPage;