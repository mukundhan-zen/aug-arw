import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Building2, Download, ArrowLeft, AlertCircle, FileText, Bot } from 'lucide-react';
import apiService from '../services/apiService';
import { AnnuityDetail } from '../types/api';
import LoadingSpinner from '../components/LoadingSpinner';
import SortableTable, { TableColumn } from '../components/SortableTable';
import PDFExportService from '../utils/pdfExport';
import AICopilot from '../components/AICopilot';
import PDFExportModal from '../components/PDFExportModal';

const CarrierProductsPage: React.FC = () => {
  const { carrierCode } = useParams<{ carrierCode: string }>();
  const navigate = useNavigate();
  const [products, setProducts] = useState<AnnuityDetail[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [carrierName, setCarrierName] = useState<string>('');
  const [showAICopilot, setShowAICopilot] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);

  useEffect(() => {
    if (carrierCode) {
      loadCarrierProducts();
    }
  }, [carrierCode]);

  const loadCarrierProducts = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiService.getAnnuityDetailsByCarrier(carrierCode!, 100, 1);
      setProducts(response.data.Annuities);
      if (response.data.Annuities.length > 0) {
        setCarrierName(response.data.Annuities[0].companyName);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load carrier products');
    } finally {
      setIsLoading(false);
    }
  };

  const handleExportPDF = (selectedColumns: string[]) => {
    if (products.length > 0) {
      const exportData = products.map(product => ({
        companyCode: product.companyCode,
        companyName: product.companyName,
        annuityCode: product.annuityCode,
        annuityName: product.annuityName,
        annuityType: product.annuityType,
        bestRating: product.bestRating,
        surrenderPeriodYears: `${product.surrenderPeriodYears} years`,
        withdrawalAllowed: product.withdrawalAllowed || 'N/A',
        withdrawalAllowedYear1: product.withdrawalAllowedYear1 || 'N/A',
        accountCount: product.accountCount,
        statesAvailable: product.statesAvailable || 'All states',
        statesNotAvailable: product.statesNotAvailable || 'None'
      }));

      const exportColumns = columns
        .filter(col => col.key !== 'actions')
        .map(col => ({
          key: col.key,
          label: col.label,
          width: typeof col.width === 'string' ? undefined : col.width
        }));

      PDFExportService.exportWithColumnSelection({
        title: `${carrierName} - Annuity Products Report`,
        filename: `${carrierCode}_annuity_products_report.pdf`,
        data: exportData,
        columns: exportColumns,
        selectedColumns,
        includeTimestamp: true
      });
    }
  };

  const handleProductClick = (product: AnnuityDetail) => {
    navigate(`/annuity-details/${product.annuityCode}`, {
      state: {
        product,
        carrierCode,
        carrierName
      }
    });
  };

  // Define table columns
  const columns: TableColumn[] = [
    { key: 'companyCode', label: 'Company Code', sortable: true, filterable: true, width: '120px' },
    { key: 'companyName', label: 'Company Name', sortable: true, filterable: true, width: '200px' },
    { key: 'annuityCode', label: 'Annuity Code', sortable: true, filterable: true, width: '120px' },
    { key: 'annuityName', label: 'Annuity Name', sortable: true, filterable: true, width: '250px' },
    {
      key: 'annuityType',
      label: 'Type',
      sortable: true,
      filterable: true,
      width: '100px',
      render: (value: string) => (
        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
          value === 'MYGA' ? 'bg-blue-100 text-blue-800' :
          value === 'Fixed' ? 'bg-green-100 text-green-800' :
          'bg-purple-100 text-purple-800'
        }`}>
          {value}
        </span>
      )
    },
    { key: 'bestRating', label: 'Best Rating', sortable: true, filterable: true, width: '100px' },
    { key: 'surrenderPeriodYears', label: 'Surrender Period', sortable: true, width: '120px' },
    { key: 'withdrawalAllowed', label: 'Withdrawals (Standard)', sortable: false, width: '180px' },
    { key: 'withdrawalAllowedYear1', label: 'Withdrawals (Year 1)', sortable: false, width: '180px' },
    { key: 'accountCount', label: 'Accounts', sortable: true, width: '100px' },
    { key: 'statesAvailable', label: 'States Available', sortable: false, width: '200px' },
    { key: 'statesNotAvailable', label: 'States Not Available', sortable: false, width: '200px' },
    {
      key: 'actions',
      label: 'Actions',
      sortable: false,
      width: '100px',
      render: (_, row: AnnuityDetail) => (
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleProductClick(row);
          }}
          className="btn-primary text-xs py-1 px-2"
        >
          <FileText className="w-3 h-3 mr-1" />
          Details
        </button>
      )
    }
  ];

  if (isLoading) {
    return (
      <div className="container">
        <div className="flex items-center justify-center h-64">
          <LoadingSpinner size="large" text="Loading carrier products..." />
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/carriers')}
            className="btn-primary"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Carriers
          </button>
          <div>
            <h1 className="h1">{carrierName || 'Carrier'} - Annuity Products</h1>
            <p className="text-tertiary">
              Browse all annuity products for carrier {carrierCode}
            </p>
          </div>
        </div>
        
        <div className="flex space-x-2">
          <button
            onClick={() => setShowAICopilot(true)}
            disabled={products.length === 0}
            className="btn-secondary"
          >
            <Bot className="w-4 h-4 mr-2" />
            AI Insights
          </button>
          <button
            onClick={() => setShowExportModal(true)}
            disabled={products.length === 0}
            className="btn-primary"
          >
            <Download className="w-4 h-4 mr-2" />
            Export PDF
          </button>
        </div>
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

      {/* Products Table */}
      {products.length > 0 ? (
        <>
          <SortableTable
            data={products}
            columns={columns}
            onRowClick={handleProductClick}
            searchPlaceholder="Search products by name, code, type..."
            showFilters={true}
          />

          {/* Summary */}
          <div className="card mt-6">
            <h2 className="h2 mb-4">Summary</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="text-3xl font-mono status-info">
                  {products.length}
                </div>
                <div className="text-tertiary text-small mt-1">
                  Total Products
                </div>
              </div>
              
              <div className="text-center">
                <div className="text-3xl font-mono status-success">
                  {new Set(products.map(p => p.annuityType)).size}
                </div>
                <div className="text-tertiary text-small mt-1">
                  Product Types
                </div>
              </div>
              
              <div className="text-center">
                <div className="text-3xl font-mono status-warning">
                  {Math.round(products.reduce((sum, p) => sum + p.accountCount, 0) / products.length)}
                </div>
                <div className="text-tertiary text-small mt-1">
                  Avg Accounts
                </div>
              </div>
              
              <div className="text-center">
                <div className="text-3xl font-mono text-primary">
                  {Math.round(products.reduce((sum, p) => sum + p.surrenderPeriodYears, 0) / products.length)}
                </div>
                <div className="text-tertiary text-small mt-1">
                  Avg Surrender Period
                </div>
              </div>
            </div>
          </div>
        </>
      ) : (
        !isLoading && (
          <div className="card text-center py-12">
            <Building2 className="w-12 h-12 text-tertiary mx-auto mb-4" />
            <h3 className="h3 mb-2">No products available</h3>
            <p className="text-tertiary">
              There are no annuity products available for this carrier.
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
        title={`${carrierName} - Annuity Products Report`}
      />

      {/* AI Copilot */}
      <AICopilot
        data={products}
        dataType="annuity_products"
        isOpen={showAICopilot}
        onClose={() => setShowAICopilot(false)}
        title={`AI Insights - ${carrierName} Products`}
      />
    </div>
  );
};

export default CarrierProductsPage;