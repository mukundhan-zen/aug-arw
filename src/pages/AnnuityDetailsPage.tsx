import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { 
  FileText, 
  Download, 
  ChevronDown, 
  ChevronRight, 
  AlertCircle,
  Building2,
  DollarSign,
  Calendar,
  Percent,
  MapPin
} from 'lucide-react';
import apiService from '../services/apiService';
import { AnnuityDetail, AnnuityDetailsResponse, SurrenderSchedule, Account, Band } from '../types/api';
import LoadingSpinner from '../components/LoadingSpinner';
import PDFExportService from '../utils/pdfExport';

const AnnuityDetailsPage: React.FC = () => {
  const { carrierCode } = useParams<{ carrierCode?: string }>();
  const [annuityData, setAnnuityData] = useState<AnnuityDetailsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());
  const [selectedAnnuity, setSelectedAnnuity] = useState<AnnuityDetail | null>(null);

  useEffect(() => {
    loadAnnuityDetails();
  }, [carrierCode]);

  const loadAnnuityDetails = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      let data;
      if (carrierCode) {
        data = await apiService.getAnnuityDetailsByCarrier(carrierCode, 50, 1);
      } else {
        data = await apiService.getAnnuityDetails({ limit: 50 });
      }
      
      setAnnuityData(data);
      if (data.data.Annuities.length > 0) {
        setSelectedAnnuity(data.data.Annuities[0]);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load annuity details');
    } finally {
      setIsLoading(false);
    }
  };

  const toggleSection = (sectionId: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(sectionId)) {
      newExpanded.delete(sectionId);
    } else {
      newExpanded.add(sectionId);
    }
    setExpandedSections(newExpanded);
  };

  const handleExportPDF = () => {
    if (selectedAnnuity) {
      PDFExportService.exportAnnuityDetails(selectedAnnuity);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="large" text="Loading annuity details..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Annuity Details</h1>
          <p className="mt-2 text-gray-600">
            {carrierCode 
              ? `Detailed information for ${carrierCode} products`
              : 'Comprehensive annuity product information with drill-down capabilities'
            }
          </p>
        </div>
        
        {selectedAnnuity && (
          <button
            onClick={handleExportPDF}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Export PDF</span>
          </button>
        )}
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

      {annuityData && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Product List Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow p-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Products ({annuityData.data.Annuities.length})
              </h3>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {annuityData.data.Annuities.map((annuity) => (
                  <button
                    key={annuity.annuityCode}
                    onClick={() => setSelectedAnnuity(annuity)}
                    className={`w-full text-left p-3 rounded-lg transition-colors ${
                      selectedAnnuity?.annuityCode === annuity.annuityCode
                        ? 'bg-blue-50 border-2 border-blue-200'
                        : 'bg-gray-50 hover:bg-gray-100 border-2 border-transparent'
                    }`}
                  >
                    <div className="text-sm font-medium text-gray-900 truncate">
                      {annuity.companyName}
                    </div>
                    <div className="text-xs text-gray-600 truncate">
                      {annuity.annuityName}
                    </div>
                    <div className="text-xs text-gray-400 font-mono">
                      {annuity.annuityCode}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {selectedAnnuity ? (
              <div className="space-y-6">
                {/* Basic Information */}
                <div className="bg-white rounded-lg shadow p-6">
                  <div className="flex items-center space-x-3 mb-6">
                    <Building2 className="w-6 h-6 text-blue-600" />
                    <h2 className="text-xl font-bold text-gray-900">Product Overview</h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-3">
                        {selectedAnnuity.annuityName}
                      </h3>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Company:</span>
                          <span className="font-medium">{selectedAnnuity.companyName}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Product Code:</span>
                          <span className="font-mono">{selectedAnnuity.annuityCode}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Type:</span>
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            {selectedAnnuity.annuityType}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Rating:</span>
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            {selectedAnnuity.bestRating}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 className="text-md font-semibold text-gray-900 mb-3">Key Features</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Surrender Period:</span>
                          <span className="font-medium">{selectedAnnuity.surrenderPeriodYears} years</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Withdrawal Allowed:</span>
                          <span className="font-medium">{selectedAnnuity.withdrawalAllowed}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Year 1 Withdrawal:</span>
                          <span className="font-medium">{selectedAnnuity.withdrawalAllowedYear1}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Available Accounts:</span>
                          <span className="font-medium">{selectedAnnuity.accountCount}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* State Availability */}
                <div className="bg-white rounded-lg shadow">
                  <button
                    onClick={() => toggleSection('states')}
                    className="w-full flex items-center justify-between p-6 text-left"
                  >
                    <div className="flex items-center space-x-3">
                      <MapPin className="w-5 h-5 text-green-600" />
                      <h3 className="text-lg font-semibold text-gray-900">State Availability</h3>
                    </div>
                    {expandedSections.has('states') ? (
                      <ChevronDown className="w-5 h-5 text-gray-400" />
                    ) : (
                      <ChevronRight className="w-5 h-5 text-gray-400" />
                    )}
                  </button>
                  
                  {expandedSections.has('states') && (
                    <div className="px-6 pb-6 border-t border-gray-200">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                        <div>
                          <h4 className="text-sm font-medium text-green-700 mb-2">Available States</h4>
                          <div className="text-sm text-gray-600 bg-green-50 p-3 rounded-md">
                            {selectedAnnuity.statesAvailable || 'Not specified'}
                          </div>
                        </div>
                        <div>
                          <h4 className="text-sm font-medium text-red-700 mb-2">Not Available States</h4>
                          <div className="text-sm text-gray-600 bg-red-50 p-3 rounded-md">
                            {selectedAnnuity.statesNotAvailable || 'None specified'}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Surrender Schedules */}
                {selectedAnnuity.surrenderYears && selectedAnnuity.surrenderYears.length > 0 && (
                  <div className="bg-white rounded-lg shadow">
                    <button
                      onClick={() => toggleSection('surrender')}
                      className="w-full flex items-center justify-between p-6 text-left"
                    >
                      <div className="flex items-center space-x-3">
                        <Percent className="w-5 h-5 text-orange-600" />
                        <h3 className="text-lg font-semibold text-gray-900">
                          Surrender Charge Schedules ({selectedAnnuity.surrenderYears.length})
                        </h3>
                      </div>
                      {expandedSections.has('surrender') ? (
                        <ChevronDown className="w-5 h-5 text-gray-400" />
                      ) : (
                        <ChevronRight className="w-5 h-5 text-gray-400" />
                      )}
                    </button>
                    
                    {expandedSections.has('surrender') && (
                      <div className="px-6 pb-6 border-t border-gray-200">
                        <div className="space-y-4 mt-4">
                          {selectedAnnuity.surrenderYears.map((schedule, index) => (
                            <div key={index} className="border border-gray-200 rounded-lg p-4">
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                                <div>
                                  <span className="text-sm font-medium text-gray-700">States:</span>
                                  <div className="text-sm text-gray-600 mt-1">{schedule.states}</div>
                                </div>
                                <div>
                                  <span className="text-sm font-medium text-gray-700">Age Range:</span>
                                  <div className="text-sm text-gray-600 mt-1">
                                    {schedule.fromAge} - {schedule.toAge || 'No limit'}
                                  </div>
                                </div>
                                <div>
                                  <span className="text-sm font-medium text-gray-700">Premium Range:</span>
                                  <div className="text-sm text-gray-600 mt-1">
                                    ${schedule.premiumMin_NQ?.toLocaleString()} - ${schedule.premiumMax?.toLocaleString()}
                                  </div>
                                </div>
                              </div>
                              
                              <div>
                                <span className="text-sm font-medium text-gray-700 mb-2 block">Surrender Charges by Year:</span>
                                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2">
                                  {schedule.ratesByYear.map((yearRate) => (
                                    <div key={yearRate.year} className="text-center p-2 bg-gray-50 rounded">
                                      <div className="text-xs text-gray-500">Year {yearRate.year}</div>
                                      <div className="text-sm font-semibold text-gray-900">{yearRate.rate}%</div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Account Details */}
                {selectedAnnuity.accounts && selectedAnnuity.accounts.length > 0 && (
                  <div className="bg-white rounded-lg shadow">
                    <button
                      onClick={() => toggleSection('accounts')}
                      className="w-full flex items-center justify-between p-6 text-left"
                    >
                      <div className="flex items-center space-x-3">
                        <DollarSign className="w-5 h-5 text-purple-600" />
                        <h3 className="text-lg font-semibold text-gray-900">
                          Account Options ({selectedAnnuity.accounts.length})
                        </h3>
                      </div>
                      {expandedSections.has('accounts') ? (
                        <ChevronDown className="w-5 h-5 text-gray-400" />
                      ) : (
                        <ChevronRight className="w-5 h-5 text-gray-400" />
                      )}
                    </button>
                    
                    {expandedSections.has('accounts') && (
                      <div className="px-6 pb-6 border-t border-gray-200">
                        <div className="space-y-6 mt-4">
                          {selectedAnnuity.accounts.map((account, accountIndex) => (
                            <div key={accountIndex} className="border border-gray-200 rounded-lg p-4">
                              <h4 className="text-lg font-semibold text-gray-900 mb-4">
                                {account.name}
                              </h4>
                              
                              {account.bands && account.bands.length > 0 && (
                                <div className="space-y-3">
                                  <h5 className="text-sm font-medium text-gray-700">Premium Bands & Rates:</h5>
                                  {account.bands.map((band, bandIndex) => (
                                    <div key={bandIndex} className="bg-gray-50 rounded-lg p-3">
                                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
                                        <div>
                                          <span className="text-xs text-gray-500">Premium Range (NQ):</span>
                                          <div className="text-sm font-medium">
                                            ${band.premiumMin_NQ?.toLocaleString()} - ${band.premiumMax?.toLocaleString()}
                                          </div>
                                        </div>
                                        <div>
                                          <span className="text-xs text-gray-500">Premium Range (QL):</span>
                                          <div className="text-sm font-medium">
                                            ${band.premiumMin_QL?.toLocaleString()} - ${band.premiumMax?.toLocaleString()}
                                          </div>
                                        </div>
                                        <div>
                                          <span className="text-xs text-gray-500">Rate Information:</span>
                                          <div className="text-sm">
                                            {band.rates && band.rates.length > 0 && (
                                              <div className="space-y-1">
                                                {band.rates.map((rate, rateIndex) => (
                                                  <div key={rateIndex} className="flex justify-between">
                                                    <span className="text-xs text-gray-500">
                                                      {new Date(rate.effectiveDate).toLocaleDateString()}:
                                                    </span>
                                                    <span className="text-sm font-medium">
                                                      {rate.fixedRate ? `${rate.fixedRate}%` : 
                                                       rate.cap ? `Cap: ${rate.cap}%` : 
                                                       rate.partRate ? `Part: ${rate.partRate}%` : 'N/A'}
                                                    </span>
                                                  </div>
                                                ))}
                                              </div>
                                            )}
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-12">
                <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Select a product
                </h3>
                <p className="text-gray-600">
                  Choose a product from the list to view detailed information.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* No Data */}
      {!isLoading && (!annuityData || annuityData.data.Annuities.length === 0) && (
        <div className="text-center py-12">
          <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No annuity details available
          </h3>
          <p className="text-gray-600">
            {carrierCode 
              ? `No products found for carrier ${carrierCode}.`
              : 'No annuity details are available at this time.'
            }
          </p>
        </div>
      )}
    </div>
  );
};

export default AnnuityDetailsPage;