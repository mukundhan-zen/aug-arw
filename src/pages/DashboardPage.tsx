import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Building2, 
  TrendingUp, 
  Search, 
  FileText, 
  Activity,
  AlertCircle,
  CheckCircle,
  Clock
} from 'lucide-react';
import apiService from '../services/apiService';
import { SummaryData } from '../types/api';
import LoadingSpinner from '../components/LoadingSpinner';

const DashboardPage: React.FC = () => {
  const [summaryData, setSummaryData] = useState<SummaryData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadSummaryData();
  }, []);

  const loadSummaryData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await apiService.getSummary();
      setSummaryData(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load summary data');
    } finally {
      setIsLoading(false);
    }
  };

  const quickActions = [
    {
      title: 'View Carriers',
      description: 'Browse all available insurance carriers',
      icon: Building2,
      path: '/carriers',
      color: 'bg-blue-500',
      count: summaryData?.carriers.total || 0
    },
    {
      title: 'MYGA Rates',
      description: 'Explore Multi-Year Guaranteed Annuity rates',
      icon: TrendingUp,
      path: '/myga-rates',
      color: 'bg-green-500',
      count: summaryData?.mygaProducts.total || 0
    },
    {
      title: 'Search Annuities',
      description: 'Find annuity products by criteria',
      icon: Search,
      path: '/annuity-search',
      color: 'bg-purple-500',
      count: null
    },
    {
      title: 'Annuity Details',
      description: 'View detailed product information',
      icon: FileText,
      path: '/annuity-details',
      color: 'bg-orange-500',
      count: null
    }
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="large" text="Loading dashboard..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-2 text-gray-600">
          Welcome to the ARW API Data Explorer. Access comprehensive annuity data and analytics.
        </p>
      </div>

      {/* API Status */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Activity className="w-6 h-6 text-blue-600" />
            <h2 className="text-lg font-semibold text-gray-900">API Status</h2>
          </div>
          <div className="flex items-center space-x-2">
            {summaryData?.apiStatus === 'healthy' ? (
              <>
                <CheckCircle className="w-5 h-5 text-green-500" />
                <span className="text-sm font-medium text-green-700">Healthy</span>
              </>
            ) : (
              <>
                <AlertCircle className="w-5 h-5 text-red-500" />
                <span className="text-sm font-medium text-red-700">Error</span>
              </>
            )}
          </div>
        </div>
        
        {error && (
          <div className="mt-4 bg-red-50 border border-red-200 rounded-md p-4">
            <div className="flex">
              <AlertCircle className="w-5 h-5 text-red-400 mr-2 flex-shrink-0" />
              <div className="text-sm text-red-700">{error}</div>
            </div>
          </div>
        )}

        {summaryData && (
          <div className="mt-4 text-sm text-gray-600">
            <div className="flex items-center space-x-1">
              <Clock className="w-4 h-4" />
              <span>Last updated: {new Date(summaryData.lastUpdated).toLocaleString()}</span>
            </div>
          </div>
        )}
      </div>

      {/* Quick Actions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {quickActions.map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.path}
              to={action.path}
              className="bg-white rounded-lg shadow hover:shadow-md transition-shadow p-6 group"
            >
              <div className="flex items-center justify-between">
                <div className={`p-3 rounded-lg ${action.color}`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                {action.count !== null && (
                  <div className="text-right">
                    <div className="text-2xl font-bold text-gray-900">
                      {action.count.toLocaleString()}
                    </div>
                    <div className="text-xs text-gray-500">Available</div>
                  </div>
                )}
              </div>
              
              <div className="mt-4">
                <h3 className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                  {action.title}
                </h3>
                <p className="mt-1 text-sm text-gray-600">
                  {action.description}
                </p>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Summary Statistics */}
      {summaryData && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Data Summary</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">
                {summaryData.carriers.total}
              </div>
              <div className="text-sm text-gray-600 mt-1">
                Insurance Carriers
              </div>
            </div>
            
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600">
                {summaryData.mygaProducts.total.toLocaleString()}
              </div>
              <div className="text-sm text-gray-600 mt-1">
                MYGA Products
              </div>
            </div>
            
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600">
                {summaryData.mygaProducts.limit}
              </div>
              <div className="text-sm text-gray-600 mt-1">
                Records per Page
              </div>
            </div>

            <div className="text-center">
              <div className="text-3xl font-bold text-orange-600">
                {new Date().toLocaleDateString()}
              </div>
              <div className="text-sm text-gray-600 mt-1">
                Current Rate Date
              </div>
            </div>
          </div>

          {/* Surrender Period Breakdown */}
          <div className="mt-6 pt-6 border-t border-gray-200">
            <h3 className="text-md font-medium text-gray-900 mb-4">Surrender Period Categories</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center bg-red-50 rounded-lg p-4">
                <div className="text-4xl font-bold text-red-600">
                  3
                </div>
                <div className="text-sm text-gray-600 mt-1">
                  Year Surrender Period
                </div>
                <div className="text-xs text-red-700 mt-2">
                  Short-term commitment
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  ~{Math.floor(summaryData.mygaProducts.total * 0.25).toLocaleString()} products
                </div>
              </div>

              <div className="text-center bg-yellow-50 rounded-lg p-4">
                <div className="text-4xl font-bold text-yellow-600">
                  5
                </div>
                <div className="text-sm text-gray-600 mt-1">
                  Year Surrender Period
                </div>
                <div className="text-xs text-yellow-700 mt-2">
                  Medium-term commitment
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  ~{Math.floor(summaryData.mygaProducts.total * 0.45).toLocaleString()} products
                </div>
              </div>

              <div className="text-center bg-green-50 rounded-lg p-4">
                <div className="text-4xl font-bold text-green-600">
                  7
                </div>
                <div className="text-sm text-gray-600 mt-1">
                  Year Surrender Period
                </div>
                <div className="text-xs text-green-700 mt-2">
                  Long-term commitment
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  ~{Math.floor(summaryData.mygaProducts.total * 0.30).toLocaleString()} products
                </div>
              </div>
            </div>
          </div>

          {/* Additional Rate Information */}
          <div className="mt-6 pt-6 border-t border-gray-200">
            <h3 className="text-md font-medium text-gray-900 mb-3">Product Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-blue-50 rounded-lg p-4">
                <div className="flex items-center space-x-2">
                  <Clock className="w-5 h-5 text-blue-600" />
                  <span className="font-medium text-blue-900">Rate Effective Dates</span>
                </div>
                <p className="text-sm text-blue-700 mt-2">
                  All rates include effective date information for accurate tracking and compliance.
                </p>
              </div>
              
              <div className="bg-green-50 rounded-lg p-4">
                <div className="flex items-center space-x-2">
                  <TrendingUp className="w-5 h-5 text-green-600" />
                  <span className="font-medium text-green-900">High Band Rates</span>
                </div>
                <p className="text-sm text-green-700 mt-2">
                  Premium rates for high-tier investment amounts with maximum returns.
                </p>
              </div>

              <div className="bg-orange-50 rounded-lg p-4">
                <div className="flex items-center space-x-2">
                  <TrendingUp className="w-5 h-5 text-orange-600" />
                  <span className="font-medium text-orange-900">Low Band Rates</span>
                </div>
                <p className="text-sm text-orange-700 mt-2">
                  Entry-level rates for smaller premium amounts with competitive returns.
                </p>
              </div>

              <div className="bg-red-50 rounded-lg p-4">
                <div className="flex items-center space-x-2">
                  <AlertCircle className="w-5 h-5 text-red-600" />
                  <span className="font-medium text-red-900">Surrender Schedules</span>
                </div>
                <p className="text-sm text-red-700 mt-2">
                  Detailed surrender charge schedules available for all annuity products with year-by-year rates.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Recent Activity */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Getting Started</h2>
        
        <div className="space-y-3">
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0 w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
              <span className="text-xs font-medium text-blue-600">1</span>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">Explore Carriers</p>
              <p className="text-xs text-gray-600">Start by browsing the available insurance carriers</p>
            </div>
          </div>
          
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0 w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
              <span className="text-xs font-medium text-blue-600">2</span>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">Check MYGA Rates</p>
              <p className="text-xs text-gray-600">View current Multi-Year Guaranteed Annuity rates</p>
            </div>
          </div>
          
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0 w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
              <span className="text-xs font-medium text-blue-600">3</span>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">Search Products</p>
              <p className="text-xs text-gray-600">Use advanced search to find specific annuity products</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;