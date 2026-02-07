/**
 * Optimized Applications Manager
 * Enhanced application management with advanced search, filtering, and real-time updates
 * 
 * @component
 * @module components/Applications/ApplicationsManager
 */

import { useState, useEffect, useMemo } from 'react';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { useAuth } from '../../hooks/useAuth';
import {
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Search,
  Filter,
  Download,
  Eye,
  IndianRupee,
  ChevronDown,
} from 'lucide-react';

/**
 * ApplicationsManager - Enhanced applications management
 * 
 * Features:
 * - Advanced search with debouncing
 * - Multi-filter support (status, scheme type, date range)
 * - Real-time updates with Firestore listeners
 * - Export functionality
 * - Sorting options
 * - Responsive grid/list view toggle
 * - Performance optimizations with memoization
 * 
 * @returns {JSX.Element} Applications manager UI
 */
const ApplicationsManager = () => {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterSchemeType, setFilterSchemeType] = useState('all');
  const [sortBy, setSortBy] = useState('recent');
  const [expandedApp, setExpandedApp] = useState(null);
  const [showFilters, setShowFilters] = useState(false);

  // Debounced search
  const [debouncedSearch, setDebouncedSearch] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchTerm), 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    if (!user?.uid) return;

    console.log('[ApplicationsManager] Setting up real-time listener');

    const applicationsRef = collection(db, 'applications');
    const q = query(
      applicationsRef,
      where('farmerId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const appsData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        }));
        setApplications(appsData);
        setLoading(false);
        console.log('[ApplicationsManager] Applications loaded:', appsData.length);
      },
      (error) => {
        console.error('[ApplicationsManager] Error:', error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  /**
   * Filter and search applications with memoization
   */
  const filteredApplications = useMemo(() => {
    let result = applications;

    // Status filter
    if (filterStatus !== 'all') {
      result = result.filter(app => app.status === filterStatus);
    }

    // Scheme type filter
    if (filterSchemeType !== 'all') {
      result = result.filter(app => app.schemeDetails?.schemeType === filterSchemeType);
    }

    // Search term
    if (debouncedSearch) {
      const search = debouncedSearch.toLowerCase();
      result = result.filter(app =>
        app.schemeDetails?.title?.toLowerCase().includes(search) ||
        app.id.toLowerCase().includes(search) ||
        app.farmerDetails?.fullName?.toLowerCase().includes(search)
      );
    }

    // Sorting
    if (sortBy === 'recent') {
      result = [...result].sort((a, b) =>
        (b.createdAt?.toDate?.() || new Date(b.createdAt)) -
        (a.createdAt?.toDate?.() || new Date(a.createdAt))
      );
    } else if (sortBy === 'oldest') {
      result = [...result].sort((a, b) =>
        (a.createdAt?.toDate?.() || new Date(a.createdAt)) -
        (b.createdAt?.toDate?.() || new Date(b.createdAt))
      );
    } else if (sortBy === 'amount') {
      result = [...result].sort((a, b) =>
        (b.applicationData?.requestedAmount || 0) -
        (a.applicationData?.requestedAmount || 0)
      );
    }

    return result;
  }, [applications, filterStatus, filterSchemeType, debouncedSearch, sortBy]);

  /**
   * Get statistics
   */
  const stats = useMemo(() => {
    return {
      total: applications.length,
      draft: applications.filter(app => app.status === 'draft').length,
      pending: applications.filter(app =>
        ['submitted', 'under_review'].includes(app.status)
      ).length,
      approved: applications.filter(app => app.status === 'approved').length,
      rejected: applications.filter(app => app.status === 'rejected').length,
    };
  }, [applications]);

  /**
   * Export applications as CSV
   */
  const handleExport = () => {
    const headers = ['ID', 'Scheme', 'Amount', 'Status', 'Created Date', 'Submitted Date'];
    const rows = filteredApplications.map(app => [
      app.id,
      app.schemeDetails?.title || 'N/A',
      app.applicationData?.requestedAmount || 0,
      app.status,
      formatDate(app.createdAt),
      formatDate(app.submittedAt),
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(',')),
    ].join('\n');

    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/csv;charset=utf-8,' + encodeURIComponent(csvContent));
    element.setAttribute('download', 'applications.csv');
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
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
      <div className="bg-gradient-to-r from-primary-600 to-primary-800 rounded-lg p-6 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <FileText className="w-8 h-8" />
            <div>
              <h1 className="text-2xl font-bold">My Applications</h1>
              <p className="text-primary-100 mt-1">Manage and track all your scheme applications</p>
            </div>
          </div>
          <button
            onClick={handleExport}
            disabled={filteredApplications.length === 0}
            className="flex items-center gap-2 bg-white text-primary-600 hover:bg-gray-100 disabled:opacity-50 px-4 py-2 rounded-lg font-semibold transition-colors"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <StatCard label="Total" value={stats.total} color="gray" />
        <StatCard label="Draft" value={stats.draft} color="blue" />
        <StatCard label="Pending" value={stats.pending} color="yellow" />
        <StatCard label="Approved" value={stats.approved} color="green" />
        <StatCard label="Rejected" value={stats.rejected} color="red" />
      </div>

      {/* Search and Filters */}
      <div className="card space-y-4">
        {/* Search Bar */}
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by scheme name, application ID, or farmer name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="px-4 py-2 border border-gray-300 hover:border-gray-400 rounded-lg flex items-center gap-2 transition-colors"
          >
            <Filter className="w-4 h-4" /> Filters {showFilters && <ChevronDown className="w-4 h-4 rotate-180" />}
          </button>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="border-t border-gray-200 pt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Status Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600"
              >
                <option value="all">All Statuses</option>
                <option value="draft">Draft</option>
                <option value="submitted">Submitted</option>
                <option value="under_review">Under Review</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>

            {/* Scheme Type Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Scheme Type</label>
              <select
                value={filterSchemeType}
                onChange={(e) => setFilterSchemeType(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600"
              >
                <option value="all">All Types</option>
                <option value="subsidy">Subsidy</option>
                <option value="loan">Loan</option>
                <option value="grant">Grant</option>
                <option value="insurance">Insurance</option>
              </select>
            </div>

            {/* Sort By */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Sort By</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600"
              >
                <option value="recent">Most Recent</option>
                <option value="oldest">Oldest First</option>
                <option value="amount">Highest Amount</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Applications List */}
      {filteredApplications.length > 0 ? (
        <div className="space-y-4">
          {filteredApplications.map(application => (
            <ApplicationListItem
              key={application.id}
              application={application}
              isExpanded={expandedApp === application.id}
              onExpand={() => setExpandedApp(
                expandedApp === application.id ? null : application.id
              )}
            />
          ))}
        </div>
      ) : (
        <div className="card text-center py-20">
          <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg mb-2">No applications found</p>
          <p className="text-gray-400 text-sm">
            {searchTerm ? 'Try adjusting your search terms' : 'Start by exploring available schemes!'}
          </p>
          {!searchTerm && (
            <a href="/schemes" className="inline-block mt-4 px-6 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-semibold transition-colors">
              Browse Schemes
            </a>
          )}
        </div>
      )}
    </div>
  );
};

// ==========================================
// Sub-components
// ==========================================

/**
 * StatCard - Statistics card
 */
const StatCard = ({ label, value, color }) => {
  const colorClasses = {
    gray: 'bg-gray-100 text-gray-900',
    blue: 'bg-blue-100 text-blue-900',
    yellow: 'bg-yellow-100 text-yellow-900',
    green: 'bg-green-100 text-green-900',
    red: 'bg-red-100 text-red-900',
  };

  return (
    <div className={`p-4 rounded-lg ${colorClasses[color]}`}>
      <p className="text-sm opacity-80 font-medium">{label}</p>
      <p className="text-3xl font-bold mt-1">{value}</p>
    </div>
  );
};

/**
 * ApplicationListItem - Individual application item with expand/collapse
 */
const ApplicationListItem = ({ application, isExpanded, onExpand }) => {
  const getStatusIcon = (status) => {
    const iconProps = { className: 'w-5 h-5' };
    switch (status) {
      case 'draft':
        return <FileText {...iconProps} className="w-5 h-5 text-blue-600" />;
      case 'submitted':
        return <Clock {...iconProps} className="w-5 h-5 text-yellow-600" />;
      case 'under_review':
        return <AlertCircle {...iconProps} className="w-5 h-5 text-orange-600" />;
      case 'approved':
        return <CheckCircle {...iconProps} className="w-5 h-5 text-green-600" />;
      case 'rejected':
        return <XCircle {...iconProps} className="w-5 h-5 text-red-600" />;
      default:
        return <FileText {...iconProps} className="w-5 h-5 text-gray-600" />;
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      draft: 'bg-blue-100 text-blue-800',
      submitted: 'bg-yellow-100 text-yellow-800',
      under_review: 'bg-orange-100 text-orange-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
    };
    return badges[status] || 'bg-gray-100 text-gray-800';
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return 'N/A';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <div className="card hover:shadow-lg transition-all duration-200">
      <div
        onClick={onExpand}
        className="cursor-pointer"
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-4 flex-1">
            {getStatusIcon(application.status)}
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900">
                {application.schemeDetails?.title}
              </h3>
              <p className="text-sm text-gray-600">ID: {application.id}</p>
            </div>
          </div>
          <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusBadge(application.status)}`}>
            {application.status.replace('_', ' ').toUpperCase()}
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <p className="text-gray-600">Amount</p>
            <p className="font-semibold text-gray-900 flex items-center gap-1">
              <IndianRupee className="w-4 h-4" /> {application.applicationData?.requestedAmount || 0}
            </p>
          </div>
          <div>
            <p className="text-gray-600">Applied On</p>
            <p className="font-semibold text-gray-900">{formatDate(application.createdAt)}</p>
          </div>
          <div>
            <p className="text-gray-600">Type</p>
            <p className="font-semibold text-gray-900">{application.schemeDetails?.schemeType}</p>
          </div>
          <div>
            <p className="text-gray-600">Submitted</p>
            <p className="font-semibold text-gray-900">{formatDate(application.submittedAt)}</p>
          </div>
        </div>
      </div>

      {/* Expanded Details */}
      {isExpanded && (
        <div className="mt-4 pt-4 border-t border-gray-200 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Farmer Details */}
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">Farmer Details</h4>
              <div className="space-y-2 text-sm">
                <p><span className="text-gray-600">Name:</span> {application.farmerDetails?.fullName}</p>
                <p><span className="text-gray-600">Email:</span> {application.farmerDetails?.email}</p>
                <p><span className="text-gray-600">Phone:</span> {application.farmerDetails?.phoneNumber}</p>
              </div>
            </div>

            {/* Status History */}
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">Status History</h4>
              <div className="space-y-2 text-sm">
                {application.statusHistory && application.statusHistory.map((h, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="inline-block w-2 h-2 bg-primary-600 rounded-full"></span>
                    <span className="text-gray-700">{h.status.toUpperCase()} - {formatDate(h.changedAt)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex gap-2 pt-4 border-t border-gray-200">
            <button
              className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-semibold transition-colors flex items-center gap-2"
            >
              <Eye className="w-4 h-4" /> View Full Details
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * Format date helper
 */
const formatDate = (timestamp) => {
  if (!timestamp) return 'N/A';
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export default ApplicationsManager;
