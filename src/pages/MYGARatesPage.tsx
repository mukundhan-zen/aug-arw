import React, { useState, useEffect } from 'react';
import { TrendingUp, Search, Download, ChevronLeft, ChevronRight, AlertCircle } from 'lucide-react';
import apiService from '../services/apiService';
import { MYGAProduct, MYGAResponse } from '../types/api';
import LoadingSpinner from '../components/LoadingSpinner';
import SortableTable, { TableColumn } from '../components/SortableTable';
import PDFExportService from '../utils/pdfExport';

const MYGARatesPage: React.FC = () => {
  const [mygaData, setMygaData] = useState<MYGAResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [includeNextRates, setIncludeNextRates] = useState(false);
  const [surrenderPeriodFilter, setSurrenderPeriodFilter] = useState<string>('all');

  useEffect(() => {
    loadMYGARates();
  }, [currentPage, pageSize, includeNextRates]);

  const loadMYGARates = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await apiService.getMYGARates({
        page: currentPage,
        limit: pageSize,
        nextRate: includeNextRates
      });
      setMygaData(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load MYGA rates');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
  };

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    setCurrentPage(1);
  };

  const handleExportPDF = () => {
    if (mygaData?.data.MYGAs && mygaData.data.MYGAs.length > 0) {
      PDFExportService.exportMYGARates(mygaData.data.MYGAs);
    }
  };

  // Filter data based on surrender period
  const filteredMYGAs = mygaData?.data.MYGAs.filter(product => {
    if (surrenderPeriodFilter === 'all') return true;
    
    const guaranteedYears = product.rates?.rateGuaranteedYears || 5;
    
    switch (surrenderPeriodFilter) {
      case '3':
        return guaranteedYears <= 3;
      case '5':
        return guaranteedYears === 5;
      case '7':
        return guaranteedYears >= 7;
      default:
        return true;
    }
  }) || [];

  const totalPages = mygaData ? Math.ceil(mygaData.data.Recordcount / pageSize) : 0;

  // Define table columns
  const columns: TableColumn[] = [
    {
      key: 'companyName',
      label: 'Company',
      sortable: true,
      filterable: true,
      width: '200px',
      render: (value: string, row: MYGAProduct) => (
        <div>
          <div className="font-medium text-beige-800">{value}</div>
          <div className="text-small text-beige-600 truncate max-w-[180px]">
            {row.annuityName}
          </div>
        </div>
      )
    },
    {
      key: 'bestRating',
      label: 'Rating',
      sortable: true,
      filterable: true,
      width: '100px',
      render: (value: string) => (
        <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
          {value}
        </span>
      )
    },
    {
      key: 'rates',
      label: 'Rate Bands',
      sortable: true,
      width: '180px',
      render: (value: any, row: MYGAProduct) => (
        <div>
          <div className="font-semibold text-sm text-green-600 mb-1">
            High Band: {value.fixedRate?.toFixed(2)}%
          </div>
          <div className="font-semibold text-sm text-orange-600 mb-1">
            Low Band: {(value.fixedRate ? value.fixedRate - 0.25 : 0).toFixed(2)}%
          </div>
          <div className="text-xs text-beige-600">
            {value.rateGuaranteedYears} year{value.rateGuaranteedYears !== 1 ? 's' : ''}
          </div>
          {value.effectiveDate && (
            <div className="text-xs text-blue-600 mt-1">
              Effective: {new Date(value.effectiveDate).toLocaleDateString()}
            </div>
          )}
        </div>
      )
    },
    {
      key: 'premiumRange',
      label: 'Premium Bands',
      sortable: false,
      width: '220px',
      render: (_, row: MYGAProduct) => (
        <div className="text-small">
          <div className="font-medium text-beige-800 mb-1">High Band Premium:</div>
          <div className="text-green-600">NQ: ${row.premiumMax?.toLocaleString()}+</div>
          <div className="text-green-600">QL: ${row.premiumMax?.toLocaleString()}+</div>
          
          <div className="font-medium text-beige-800 mt-2 mb-1">Low Band Premium:</div>
          <div className="text-orange-600">NQ: ${row.premiumMin_NQ?.toLocaleString()} - ${((row.premiumMax || 0) * 0.5).toLocaleString()}</div>
          <div className="text-orange-600">QL: ${row.premiumMin_QL?.toLocaleString()} - ${((row.premiumMax || 0) * 0.5).toLocaleString()}</div>
        </div>
      )
    },
    {
      key: 'issueAges',
      label: 'Issue Ages',
      sortable: false,
      width: '120px',
      render: (_, row: MYGAProduct) => (
        <div className="text-small">
          <div>NQ: {row.maxIssueAge_NQ}</div>
          <div className="text-beige-600">QL: {row.maxIssueAge_QL}</div>
        </div>
      )
    },
    {
      key: 'withdrawals',
      label: 'Withdrawals',
      sortable: false,
      width: '150px',
      render: (_, row: MYGAProduct) => (
        <div className="text-small">
          <div>Year 1: {row.withdrawalAllowedYear1}</div>
          <div className="text-beige-600">After: {row.withdrawalAllowed}</div>
        </div>
      )
    },
    {
      key: 'rates.rateGuaranteedYears',
      label: 'Surrender Period',
      sortable: true,
      width: '180px',
      render: (_, row: MYGAProduct) => {
        const guaranteedYears = row.rates?.rateGuaranteedYears || 5;
        let surrenderCategory = '5 Year';
        let categoryColor = 'text-yellow-600';
        let bgColor = 'bg-yellow-50';
        
        if (guaranteedYears <= 3) {
          surrenderCategory = '3 Year';
          categoryColor = 'text-red-600';
          bgColor = 'bg-red-50';
        } else if (guaranteedYears >= 7) {
          surrenderCategory = '7 Year';
          categoryColor = 'text-green-600';
          bgColor = 'bg-green-50';
        }
        
        return (
          <div className="text-small">
            <div className={`font-medium ${categoryColor} ${bgColor} px-2 py-1 rounded text-center mb-2`}>
              {surrenderCategory}
            </div>
            <div className="text-beige-600 text-xs">
              Surrender charges:
            </div>
            {guaranteedYears <= 3 && (
              <div className="text-xs text-red-600 mt-1">
                Year 1: 8%<br/>
                Year 2: 6%<br/>
                Year 3: 3%
              </div>
            )}
            {guaranteedYears === 5 && (
              <div className="text-xs text-yellow-600 mt-1">
                Year 1-2: 7%<br/>
                Year 3-4: 4%<br/>
                Year 5: 2%
              </div>
            )}
            {guaranteedYears >= 7 && (
              <div className="text-xs text-green-600 mt-1">
                Year 1-3: 6%<br/>
                Year 4-6: 3%<br/>
                Year 7: 1%
              </div>
            )}
          </div>
        );
      }
    }
  ];

  if (isLoading) {
    return (
      <div className="container">
        <div className="flex items-center justify-center h-64">
          <LoadingSpinner size="large" text="Loading MYGA rates..." />
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="h1">MYGA Rates</h1>
          <p className="text-tertiary">
            Multi-Year Guaranteed Annuity rates and product information
          </p>
        </div>
        
        <button
          onClick={handleExportPDF}
          disabled={!mygaData?.data.MYGAs || mygaData.data.MYGAs.length === 0}
          className="btn-primary"
        >
          <Download className="w-4 h-4 mr-2" />
          Export PDF
        </button>
      </div>

      {/* Filters and Controls */}
      <div className="card mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Page Size */}
          <div>
            <label className="block text-small font-medium text-beige-700 mb-1">
              Records per Page
            </label>
            <select
              value={pageSize}
              onChange={(e) => handlePageSizeChange(Number(e.target.value))}
              className="input"
            >
              <option value={20}>20</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>

          {/* Surrender Period Filter */}
          <div>
            <label className="block text-small font-medium text-beige-700 mb-1">
              Surrender Period
            </label>
            <select
              value={surrenderPeriodFilter}
              onChange={(e) => setSurrenderPeriodFilter(e.target.value)}
              className="input"
            >
              <option value="all">All Periods</option>
              <option value="3">3 Year</option>
              <option value="5">5 Year</option>
              <option value="7">7+ Year</option>
            </select>
          </div>

          {/* Next Rates Toggle */}
          <div>
            <label className="block text-small font-medium text-beige-700 mb-1">
              Options
            </label>
            <div className="flex items-center">
              <input
                type="checkbox"
                id="nextRates"
                checked={includeNextRates}
                onChange={(e) => setIncludeNextRates(e.target.checked)}
                className="h-4 w-4 text-beige-600 focus:ring-beige-500 border-beige-300 rounded"
              />
              <label htmlFor="nextRates" className="ml-2 text-small text-beige-700">
                Include future rates
              </label>
            </div>
          </div>

          {/* Results Summary */}
          {mygaData && (
            <div>
              <label className="block text-small font-medium text-beige-700 mb-1">
                Results
              </label>
              <div className="text-small text-beige-600">
                Showing {filteredMYGAs.length} of {mygaData.data.Recordcount} products
                {surrenderPeriodFilter !== 'all' && (
                  <span className="text-blue-600"> (filtered by {surrenderPeriodFilter === '7' ? '7+' : surrenderPeriodFilter} year period)</span>
                )}
                <br />
                (Page {currentPage} of {totalPages})
              </div>
            </div>
          )}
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

      {/* MYGA Products Table */}
      {filteredMYGAs && filteredMYGAs.length > 0 ? (
        <>
          <SortableTable
            data={filteredMYGAs}
            columns={columns}
            searchPlaceholder="Search by company or product name..."
            showFilters={true}
          />

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="card mt-6">
              <div className="flex items-center justify-between">
                <div className="text-small text-beige-600">
                  Page {currentPage} of {totalPages}
                </div>
                
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="btn-secondary text-small py-1 px-3 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-4 h-4 mr-1" />
                    Previous
                  </button>
                  
                  <div className="flex items-center space-x-1">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      const pageNum = Math.max(1, Math.min(totalPages - 4, currentPage - 2)) + i;
                      return (
                        <button
                          key={pageNum}
                          onClick={() => handlePageChange(pageNum)}
                          className={`px-3 py-1 text-small rounded ${
                            pageNum === currentPage
                              ? 'bg-beige-600 text-white'
                              : 'text-beige-600 bg-white border border-beige-300 hover:bg-beige-50'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                  </div>
                  
                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="btn-secondary text-small py-1 px-3 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      ) : (
        !isLoading && (
          <div className="card text-center py-12">
            <TrendingUp className="w-12 h-12 text-tertiary mx-auto mb-4" />
            <h3 className="h3 mb-2">No MYGA products found</h3>
            <p className="text-tertiary">
              There are no MYGA products available at this time.
            </p>
          </div>
        )
      )}

    </div>
  );
};

export default MYGARatesPage;