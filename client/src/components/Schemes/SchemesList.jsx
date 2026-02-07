/**
 * SchemesList Component
 * Browse and filter government schemes with eligibility checking
 * 
 * @component
 * @module components/Schemes/SchemesList
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { 
  Search, 
  Filter, 
  Award, 
  CheckCircle, 
  XCircle, 
  Calendar,
  MapPin,
  IndianRupee,
  FileText 
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

/**
 * SchemesList - Browse government schemes with filtering and eligibility checking
 * 
 * Features:
 * - Real-time scheme data synchronization
 * - Multiple filter options (type, state, status)
 * - Automatic eligibility checking based on farmer profile
 * - Scheme details with application process
 * - Direct application navigation
 * 
 * @returns {JSX.Element} Schemes list UI
 */
const SchemesList = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [schemes, setSchemes] = useState([]);
  const [filteredSchemes, setFilteredSchemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedState, setSelectedState] = useState('all');
  const [showEligibleOnly, setShowEligibleOnly] = useState(false);
  const [selectedScheme, setSelectedScheme] = useState(null);

  const schemeTypes = ['all', 'subsidy', 'loan', 'insurance', 'training', 'equipment'];
  const states = ['all', 'All India', 'Karnataka', 'Maharashtra', 'Punjab', 'Tamil Nadu', 'Uttar Pradesh'];

  useEffect(() => {
    loadSchemes();
    console.log('[SchemesList] Component initialized');
  }, []);

  useEffect(() => {
    filterSchemes();
  }, [searchTerm, selectedType, selectedState, showEligibleOnly, schemes]);

  /**
   * Load active schemes from API
   */
  const loadSchemes = async () => {
    try {
      console.log('[SchemesList] Loading schemes from API');
      const response = await fetch('http://localhost:5000/api/schemes');
      const result = await response.json();

      if (result.success && result.data) {
        setSchemes(result.data);
        setFilteredSchemes(result.data);
        console.log('[SchemesList] Loaded', result.data.length, 'schemes');
      } else {
        console.error('[SchemesList] API returned no data');
        setSchemes([]);
        setFilteredSchemes([]);
      }
      setLoading(false);
    } catch (error) {
      console.error('[SchemesList] Error loading schemes:', error);
      setSchemes([]);
      setFilteredSchemes([]);
      setLoading(false);
    }
  };

  /**
   * Filter schemes based on search and filters
   */
  const filterSchemes = () => {
    let filtered = [...schemes];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(scheme =>
        scheme.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        scheme.shortDescription?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        scheme.department?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Type filter
    if (selectedType !== 'all') {
      filtered = filtered.filter(scheme => scheme.schemeType === selectedType);
    }

    // State filter
    if (selectedState !== 'all') {
      filtered = filtered.filter(scheme =>
        scheme.state === selectedState || scheme.state === 'All India'
      );
    }

    // Eligibility filter
    if (showEligibleOnly && user) {
      filtered = filtered.filter(scheme => checkEligibility(scheme));
    }

    setFilteredSchemes(filtered);
    console.log('[SchemesList] Filtered to', filtered.length, 'schemes');
  };

  /**
   * Check if farmer is eligible for a scheme
   * @param {Object} scheme - Scheme object
   * @returns {boolean} Eligibility status
   */
  const checkEligibility = (scheme) => {
    if (!user || !scheme.eligibility) return false;

    const { minLandSize, maxLandSize, kycRequired } = scheme.eligibility;

    // Check land size
    if (minLandSize && user.landSize < minLandSize) return false;
    if (maxLandSize && user.landSize > maxLandSize) return false;

    // Check KYC status
    if (kycRequired && user.kycStatus !== 'approved') return false;

    return true;
  };

  /**
   * Handle apply for scheme
   */
  const handleApply = (scheme) => {
    console.log('[SchemesList] Navigating to application for scheme:', scheme.id);
    navigate(`/apply/${scheme.id}`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="card">
        <div className="flex items-center gap-3 mb-6">
          <Award className="w-8 h-8 text-primary-600" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Government Schemes</h1>
            <p className="text-gray-600">Browse and apply for eligible schemes</p>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="space-y-4">
          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search schemes by title, department, or description..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-10"
            />
          </div>

          {/* Filters Row */}
          <div className="flex flex-wrap gap-4">
            {/* Type Filter */}
            <div className="flex-1 min-w-[200px]">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Filter className="inline w-4 h-4 mr-1" />
                Scheme Type
              </label>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="input-field"
              >
                {schemeTypes.map(type => (
                  <option key={type} value={type}>
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            {/* State Filter */}
            <div className="flex-1 min-w-[200px]">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <MapPin className="inline w-4 h-4 mr-1" />
                State
              </label>
              <select
                value={selectedState}
                onChange={(e) => setSelectedState(e.target.value)}
                className="input-field"
              >
                {states.map(state => (
                  <option key={state} value={state}>
                    {state}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Eligibility Toggle */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="eligibleOnly"
              checked={showEligibleOnly}
              onChange={(e) => setShowEligibleOnly(e.target.checked)}
              className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
            />
            <label htmlFor="eligibleOnly" className="text-sm font-medium text-gray-700">
              Show only schemes I'm eligible for
            </label>
          </div>
        </div>

        {/* Results Count */}
        <div className="mt-4 text-sm text-gray-600">
          Found {filteredSchemes.length} scheme{filteredSchemes.length !== 1 ? 's' : ''}
        </div>
      </div>

      {/* Schemes Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredSchemes.length > 0 ? (
          filteredSchemes.map(scheme => (
            <SchemeCard
              key={scheme.id}
              scheme={scheme}
              isEligible={checkEligibility(scheme)}
              onApply={() => handleApply(scheme)}
              onViewDetails={() => setSelectedScheme(scheme)}
            />
          ))
        ) : (
          <div className="col-span-2 card text-center py-20">
            <Award className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">No schemes found matching your criteria</p>
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedType('all');
                setSelectedState('all');
                setShowEligibleOnly(false);
              }}
              className="btn-outline mt-4"
            >
              Clear Filters
            </button>
          </div>
        )}
      </div>

      {/* Scheme Details Modal */}
      {selectedScheme && (
        <SchemeDetailsModal
          scheme={selectedScheme}
          isEligible={checkEligibility(selectedScheme)}
          onClose={() => setSelectedScheme(null)}
          onApply={() => handleApply(selectedScheme)}
        />
      )}
    </div>
  );
};

// ==========================================
// Sub-components
// ==========================================

/**
 * SchemeCard - Individual scheme card
 */
const SchemeCard = ({ scheme, isEligible, onApply, onViewDetails }) => {
  const formatDate = (timestamp) => {
    if (!timestamp) return 'Ongoing';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  return (
    <div className="card hover:shadow-xl transition-all duration-200">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-xl font-bold text-gray-900 mb-2">{scheme.title}</h3>
          <p className="text-sm text-gray-600 mb-3">{scheme.shortDescription}</p>
        </div>
        {isEligible ? (
          <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0" title="You are eligible" />
        ) : (
          <XCircle className="w-6 h-6 text-red-400 flex-shrink-0" title="Not eligible" />
        )}
      </div>

      {/* Badges */}
      <div className="flex flex-wrap gap-2 mb-4">
        <span className="badge badge-info">{scheme.schemeType}</span>
        <span className="badge badge-success">{scheme.state}</span>
        {scheme.status === 'active' && (
          <span className="badge bg-green-100 text-green-800">Active</span>
        )}
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
        <div>
          <p className="text-gray-600">Department</p>
          <p className="font-semibold text-gray-900">{scheme.department}</p>
        </div>
        <div>
          <p className="text-gray-600">End Date</p>
          <p className="font-semibold text-gray-900">{formatDate(scheme.endDate)}</p>
        </div>
        {scheme.benefits?.subsidyPercentage && (
          <div>
            <p className="text-gray-600">Subsidy</p>
            <p className="font-semibold text-gray-900">{scheme.benefits.subsidyPercentage}%</p>
          </div>
        )}
        {scheme.benefits?.maxAmount && (
          <div>
            <p className="text-gray-600">Max Amount</p>
            <p className="font-semibold text-gray-900 flex items-center">
              <IndianRupee className="w-3 h-3" />
              {scheme.benefits.maxAmount.toLocaleString('en-IN')}
            </p>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-3 mt-6">
        <button onClick={onViewDetails} className="btn-outline flex-1">
          View Details
        </button>
        <button
          onClick={onApply}
          disabled={!isEligible}
          className="btn-primary flex-1"
        >
          Apply Now
        </button>
      </div>
    </div>
  );
};

/**
 * SchemeDetailsModal - Full scheme details modal
 */
const SchemeDetailsModal = ({ scheme, isEligible, onClose, onApply }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-gray-900">{scheme.title}</h2>
              <p className="text-gray-600 mt-2">{scheme.department}</p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <XCircle className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6">
          {/* Eligibility Status */}
          <div className={`p-4 rounded-lg ${isEligible ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
            <div className="flex items-center gap-3">
              {isEligible ? (
                <>
                  <CheckCircle className="w-6 h-6 text-green-600" />
                  <div>
                    <p className="font-semibold text-green-900">You are eligible for this scheme</p>
                    <p className="text-sm text-green-700">You can proceed with the application</p>
                  </div>
                </>
              ) : (
                <>
                  <XCircle className="w-6 h-6 text-red-600" />
                  <div>
                    <p className="font-semibold text-red-900">You are not eligible for this scheme</p>
                    <p className="text-sm text-red-700">Please check eligibility criteria below</p>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Full Description */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">About This Scheme</h3>
            <p className="text-gray-700">{scheme.fullDescription}</p>
          </div>

          {/* Eligibility Criteria */}
          {scheme.eligibility && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Eligibility Criteria</h3>
              <div className="space-y-2 text-sm">
                {scheme.eligibility.minLandSize && (
                  <p className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-primary-600" />
                    Minimum land size: {scheme.eligibility.minLandSize} acres
                  </p>
                )}
                {scheme.eligibility.maxLandSize && (
                  <p className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-primary-600" />
                    Maximum land size: {scheme.eligibility.maxLandSize} acres
                  </p>
                )}
                {scheme.eligibility.kycRequired && (
                  <p className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-primary-600" />
                    KYC verification required
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Benefits */}
          {scheme.benefits && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Benefits</h3>
              <div className="bg-primary-50 p-4 rounded-lg">
                <p className="text-gray-700">{scheme.benefits.description}</p>
                {scheme.benefits.subsidyPercentage && (
                  <p className="font-semibold text-primary-900 mt-2">
                    Subsidy: {scheme.benefits.subsidyPercentage}% up to ₹{scheme.benefits.maxAmount?.toLocaleString('en-IN')}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Application Process */}
          {scheme.applicationProcess && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Application Process</h3>
              <div className="space-y-3">
                {scheme.applicationProcess.steps?.map((step, index) => (
                  <div key={index} className="flex gap-3">
                    <div className="flex-shrink-0 w-6 h-6 bg-primary-600 text-white rounded-full flex items-center justify-center text-sm font-semibold">
                      {index + 1}
                    </div>
                    <p className="text-gray-700">{step}</p>
                  </div>
                ))}
              </div>
              <p className="text-sm text-gray-600 mt-4">
                <Calendar className="inline w-4 h-4 mr-1" />
                Processing Time: {scheme.applicationProcess.processingTime}
              </p>
            </div>
          )}

          {/* Required Documents */}
          {scheme.applicationProcess?.requiredDocuments && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                <FileText className="inline w-5 h-5 mr-2" />
                Required Documents
              </h3>
              <ul className="list-disc list-inside space-y-1 text-gray-700">
                {scheme.applicationProcess.requiredDocuments.map((doc, index) => (
                  <li key={index}>{doc}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="sticky bottom-0 bg-white border-t border-gray-200 p-6">
          <div className="flex gap-3">
            <button onClick={onClose} className="btn-secondary flex-1">
              Close
            </button>
            <button
              onClick={onApply}
              disabled={!isEligible}
              className="btn-primary flex-1"
            >
              Apply for Scheme
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SchemesList;
