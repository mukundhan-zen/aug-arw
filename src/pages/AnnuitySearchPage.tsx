import React, { useState } from 'react';
import { Search, Filter, Download, AlertCircle, ExternalLink } from 'lucide-react';
import apiService from '../services/apiService';
import { AnnuitySearchRequest, AnnuitySearchResponse, AnnuitySummary } from '../types/api';
import LoadingSpinner from '../components/LoadingSpinner';
import PDFExportService from '../utils/pdfExport';

const AnnuitySearchPage: React.FC = () => {
  const [searchCriteria, setSearchCriteria] = useState<AnnuitySearchRequest>({
    age: 55,
    state: '',
    type: 'Fixed',
    amount: 100000,
    qualified: false,
    limit: 20,
    page: 1
  });
  
  const [searchResults, setSearchResults] = useState<AnnuitySearchResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const handleInputChange = (field: keyof AnnuitySearchRequest, value: any) => {
    setSearchCriteria(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!searchCriteria.state) {
      setError('Please select a state');
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      setHasSearched(true);
      
      const results = await apiService.searchAnnuities(searchCriteria);
      setSearchResults(results);
    } catch (err: any) {
      setError(err.message || 'Search failed');
      setSearchResults(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleExportPDF = () => {
    if (searchResults && searchResults.data.Annuities.length > 0) {
      PDFExportService.exportSearchResults(searchResults.data.Annuities, searchCriteria);
    }
  };

  const stateOptions = [
    'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA',
    'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD',
    'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
    'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC',
    'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY'
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Search Annuities</h1>
          <p className="mt-2 text-gray-600">
            Find annuity products based on your specific criteria
          </p>
        </div>
        
        {searchResults && (
          <button
            onClick={handleExportPDF}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Export Results</span>
          </button>
        )}
      </div>

      {/* Search Form */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center space-x-2 mb-6">
          <Filter className="w-5 h-5 text-gray-600" />
          <h2 className="text-lg font-semibold text-gray-900">Search Criteria</h2>
        </div>

        <form onSubmit={handleSearch} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Age */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Age *
              </label>
              <input
                type="number"
                min="0"
                max="120"
                value={searchCriteria.age}
                onChange={(e) => handleInputChange('age', Number(e.target.value))}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md leading-5 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>

            {/* State */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                State *
              </label>
              <select
                value={searchCriteria.state}
                onChange={(e) => handleInputChange('state', e.target.value)}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md leading-5 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                required
              >
                <option value="">Select a state</option>
                {stateOptions.map(state => (
                  <option key={state} value={state}>{state}</option>
                ))}
              </select>
            </div>

            {/* Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Annuity Type *
              </label>
              <select
                value={searchCriteria.type}
                onChange={(e) => handleInputChange('type', e.target.value as 'MYGA' | 'Fixed' | 'FIA')}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md leading-5 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                required
              >
                <option value="MYGA">MYGA</option>
                <option value="Fixed">Fixed</option>
                <option value="FIA">FIA</option>
              </select>
            </div>

            {/* Amount */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Premium Amount *
              </label>
              <input
                type="number"
                min="0"
                step="1000"
                value={searchCriteria.amount}
                onChange={(e) => handleInputChange('amount', Number(e.target.value))}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md leading-5 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>

            {/* Qualified */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Fund Type *
              </label>
              <select
                value={searchCriteria.qualified.toString()}
                onChange={(e) => handleInputChange('qualified', e.target.value === 'true')}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md leading-5 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                required
              >
                <option value="false">Non-Qualified</option>
                <option value="true">Qualified</option>
              </select>
            </div>

            {/* Results Limit */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Results Limit
              </label>
              <select
                value={searchCriteria.limit}
                onChange={(e) => handleInputChange('limit', Number(e.target.value))}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md leading-5 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>
          </div>

          {/* Search Button */}
          <div className="flex justify-center">
            <button
              type="submit"
              disabled={isLoading}
              className="flex items-center space-x-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isLoading ? (
                <LoadingSpinner size="small" />
              ) : (
                <>
                  <Search className="w-5 h-5" />
                  <span>Search Annuities</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <div className="flex">
            <AlertCircle className="w-5 h-5 text-red-400 mr-2 flex-shrink-0" />
            <div className="text-sm text-red-700">{error}</div>
          </div>
        </div>
      )}

      {/* Search Results */}
      {searchResults && (
        <div className="bg-white rounded-lg shadow">
          {/* Results Header */}
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Search Results</h3>
                <p className="text-sm text-gray-600">
                  Found {searchResults.data.Recordcount} products matching your criteria
                </p>
              </div>
              <div className="text-sm text-gray-500">
                Request ID: {searchResults.request_id}
              </div>
            </div>
          </div>

          {/* Results Table */}
          {searchResults.data.Annuities.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Company & Product
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Type & Rating
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Premium Range
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Issue Ages
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Surrender Period
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {searchResults.data.Annuities.map((annuity) => (
                    <tr key={annuity.annuityCode} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {annuity.companyName}
                          </div>
                          <div className="text-sm text-gray-500 truncate max-w-xs">
                            {annuity.annuityName}
                          </div>
                          <div className="text-xs text-gray-400 font-mono">
                            {annuity.annuityCode}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            {annuity.annuityType}
                          </span>
                          <div className="text-sm text-gray-600 mt-1">
                            Rating: {annuity.bestRating}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        <div>
                          <div>Max: ${annuity.premiumMax?.toLocaleString()}</div>
                          <div className="text-gray-500">
                            Min NQ: ${annuity.premiumMin_NQ?.toLocaleString()}
                          </div>
                          <div className="text-gray-500">
                            Min QL: ${annuity.premiumMin_LQ?.toLocaleString()}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        <div>
                          <div>NQ: {annuity.maxIssueAge_NQ}</div>
                          <div className="text-gray-500">QL: {annuity.maxIssueAge_QL}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {annuity.surrenderPeriodYears} years
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        <button className="flex items-center space-x-1 text-blue-600 hover:text-blue-800 transition-colors">
                          <span>View Details</span>
                          <ExternalLink className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <Search className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No products found
              </h3>
              <p className="text-gray-600">
                No annuity products match your search criteria. Try adjusting your filters.
              </p>
            </div>
          )}
        </div>
      )}

      {/* No Search Performed */}
      {!hasSearched && !isLoading && (
        <div className="text-center py-12">
          <Search className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Ready to search
          </h3>
          <p className="text-gray-600">
            Enter your search criteria above and click "Search Annuities" to find products.
          </p>
        </div>
      )}
    </div>
  );
};

export default AnnuitySearchPage;