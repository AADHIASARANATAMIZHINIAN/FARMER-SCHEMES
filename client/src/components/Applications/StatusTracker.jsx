/**
 * StatusTracker Component
 * Real-time application status tracking with timeline visualization
 * 
 * @component
 * @module components/Applications/StatusTracker
 */

import React, { useState, useEffect } from 'react';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { useAuth } from '../../hooks/useAuth';
import {
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Eye,
  Calendar,
  IndianRupee,
  TrendingUp,
} from 'lucide-react';

/**
 * StatusTracker - Track and view application status in real-time
 * 
 * Features:
 * - Real-time status updates using Firestore snapshots
 * - Timeline visualization of application progress
 * - Filtering by status
 * - Detailed status history
 * - Application details modal
 * - Comprehensive logging
 * 
 * @returns {JSX.Element} Status tracker UI
 */
const StatusTracker = () => {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [filteredApplications, setFilteredApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedApplication, setSelectedApplication] = useState(null);

  const statuses = [
    { value: 'all', label: 'All Applications' },
    { value: 'draft', label: 'Draft' },
    { value: 'submitted', label: 'Submitted' },
    { value: 'under_review', label: 'Under Review' },
    { value: 'approved', label: 'Approved' },
    { value: 'rejected', label: 'Rejected' },
  ];

  useEffect(() => {
    if (!user?.uid) return;

    console.log('[StatusTracker] Initializing for user:', user.uid);

    // Subscribe to real-time application updates
    const applicationsRef = collection(db, 'applications');
    const q = query(
      applicationsRef,
      where('farmerId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const appsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }));

      setApplications(appsData);
      setFilteredApplications(appsData);
      setLoading(false);
      console.log('[StatusTracker] Applications updated:', appsData.length);
    });

    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    filterApplications();
  }, [selectedStatus, applications]);

  /**
   * Filter applications by status
   */
  const filterApplications = () => {
    if (selectedStatus === 'all') {
      setFilteredApplications(applications);
    } else {
      setFilteredApplications(
        applications.filter(app => app.status === selectedStatus)
      );
    }
    console.log('[StatusTracker] Filtered applications:', selectedStatus);
  };

  /**
   * Get statistics
   */
  const getStatistics = () => {
    return {
      total: applications.length,
      draft: applications.filter(app => app.status === 'draft').length,
      pending: applications.filter(app => ['submitted', 'under_review'].includes(app.status)).length,
      approved: applications.filter(app => app.status === 'approved').length,
      rejected: applications.filter(app => app.status === 'rejected').length,
    };
  };

  const stats = getStatistics();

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
          <TrendingUp className="w-8 h-8 text-primary-600" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Application Status Tracker</h1>
            <p className="text-gray-600">Monitor your scheme applications in real-time</p>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <StatCard label="Total" value={stats.total} color="gray" />
          <StatCard label="Draft" value={stats.draft} color="blue" />
          <StatCard label="Pending" value={stats.pending} color="yellow" />
          <StatCard label="Approved" value={stats.approved} color="green" />
          <StatCard label="Rejected" value={stats.rejected} color="red" />
        </div>
      </div>

      {/* Filter */}
      <div className="card">
        <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Status</label>
        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          className="input-field max-w-xs"
        >
          {statuses.map(status => (
            <option key={status.value} value={status.value}>
              {status.label}
            </option>
          ))}
        </select>
      </div>

      {/* Applications List */}
      {filteredApplications.length > 0 ? (
        <div className="space-y-4">
          {filteredApplications.map(application => (
            <ApplicationCard
              key={application.id}
              application={application}
              onViewDetails={() => setSelectedApplication(application)}
            />
          ))}
        </div>
      ) : (
        <div className="card text-center py-20">
          <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">
            {selectedStatus === 'all'
              ? 'No applications yet. Start by exploring available schemes!'
              : `No ${selectedStatus} applications found`}
          </p>
          <a href="/schemes" className="btn-primary mt-4">
            Browse Schemes
          </a>
        </div>
      )}

      {/* Application Details Modal */}
      {selectedApplication && (
        <ApplicationDetailsModal
          application={selectedApplication}
          onClose={() => setSelectedApplication(null)}
        />
      )}
    </div>
  );
};

// ==========================================
// Sub-components
// ==========================================

/**
 * StatCard - Statistics display card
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
      <p className="text-sm opacity-80">{label}</p>
      <p className="text-2xl font-bold mt-1">{value}</p>
    </div>
  );
};

/**
 * ApplicationCard - Individual application card
 */
const ApplicationCard = ({ application, onViewDetails }) => {
  const getStatusIcon = (status) => {
    switch (status) {
      case 'draft':
        return <FileText className="w-5 h-5 text-blue-600" />;
      case 'submitted':
        return <Clock className="w-5 h-5 text-yellow-600" />;
      case 'under_review':
        return <AlertCircle className="w-5 h-5 text-orange-600" />;
      case 'approved':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'rejected':
        return <XCircle className="w-5 h-5 text-red-600" />;
      default:
        return <FileText className="w-5 h-5 text-gray-600" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'draft':
        return 'badge-info';
      case 'submitted':
      case 'under_review':
        return 'badge-warning';
      case 'approved':
        return 'badge-success';
      case 'rejected':
        return 'badge-danger';
      default:
        return 'badge';
    }
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return 'N/A';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="card hover:shadow-xl transition-all duration-200">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            {getStatusIcon(application.status)}
            <h3 className="text-lg font-bold text-gray-900">
              {application.schemeDetails?.title}
            </h3>
          </div>
          <p className="text-sm text-gray-600 mb-3">
            Application ID: {application.id}
          </p>
          <div className="flex flex-wrap gap-2">
            <span className={getStatusColor(application.status)}>
              {application.status.replace('_', ' ').toUpperCase()}
            </span>
            <span className="badge badge-info">
              {application.schemeDetails?.schemeType}
            </span>
          </div>
        </div>
      </div>

      {/* Application Details Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
        <div>
          <p className="text-xs text-gray-600">Submitted On</p>
          <p className="text-sm font-semibold text-gray-900">
            {formatDate(application.submittedAt || application.createdAt)}
          </p>
        </div>
        <div>
          <p className="text-xs text-gray-600">Requested Amount</p>
          <p className="text-sm font-semibold text-gray-900 flex items-center">
            <IndianRupee className="w-3 h-3" />
            {application.applicationData?.requestedAmount?.toLocaleString('en-IN')}
          </p>
        </div>
        {application.reviewDetails?.approvedAmount && (
          <div>
            <p className="text-xs text-gray-600">Approved Amount</p>
            <p className="text-sm font-semibold text-green-600 flex items-center">
              <IndianRupee className="w-3 h-3" />
              {application.reviewDetails.approvedAmount.toLocaleString('en-IN')}
            </p>
          </div>
        )}
        <div>
          <p className="text-xs text-gray-600">Last Updated</p>
          <p className="text-sm font-semibold text-gray-900">
            {formatDate(application.updatedAt)}
          </p>
        </div>
      </div>

      {/* Status Progress */}
      <div className="mb-4">
        <StatusProgress status={application.status} />
      </div>

      {/* Review Remarks */}
      {application.reviewDetails?.remarks && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 mb-4">
          <p className="text-sm font-medium text-gray-700">Reviewer Remarks:</p>
          <p className="text-sm text-gray-900 mt-1">{application.reviewDetails.remarks}</p>
        </div>
      )}

      {/* Action Button */}
      <button onClick={onViewDetails} className="btn-outline w-full">
        <Eye className="inline w-4 h-4 mr-2" />
        View Details
      </button>
    </div>
  );
};

/**
 * StatusProgress - Visual progress indicator
 */
const StatusProgress = ({ status }) => {
  const stages = ['submitted', 'under_review', 'approved'];
  const currentStageIndex = stages.indexOf(status);

  if (status === 'draft' || status === 'rejected') {
    return null;
  }

  return (
    <div className="flex items-center gap-2">
      {stages.map((stage, index) => (
        <React.Fragment key={stage}>
          <div className="flex-1 flex items-center gap-2">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold ${
                index <= currentStageIndex
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-200 text-gray-500'
              }`}
            >
              {index + 1}
            </div>
            <span className="text-xs text-gray-600 capitalize">
              {stage.replace('_', ' ')}
            </span>
          </div>
          {index < stages.length - 1 && (
            <div
              className={`flex-1 h-1 ${
                index < currentStageIndex ? 'bg-primary-600' : 'bg-gray-200'
              }`}
            />
          )}
        </React.Fragment>
      ))}
    </div>
  );
};

/**
 * ApplicationDetailsModal - Detailed application view
 */
const ApplicationDetailsModal = ({ application, onClose }) => {
  const formatDate = (timestamp) => {
    if (!timestamp) return 'N/A';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                {application.schemeDetails?.title}
              </h2>
              <p className="text-gray-600 mt-1">Application ID: {application.id}</p>
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <XCircle className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          {/* Application Details */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Application Details</h3>
            <div className="grid grid-cols-2 gap-4">
              <DetailItem
                label="Requested Amount"
                value={`₹${application.applicationData?.requestedAmount?.toLocaleString('en-IN')}`}
              />
              <DetailItem label="Status" value={application.status.toUpperCase()} />
              <DetailItem label="Submitted On" value={formatDate(application.submittedAt)} />
              <DetailItem label="Last Updated" value={formatDate(application.updatedAt)} />
            </div>
            <div className="mt-4">
              <p className="text-sm font-medium text-gray-700 mb-2">Purpose Description</p>
              <p className="text-gray-900 bg-gray-50 p-3 rounded-lg">
                {application.applicationData?.purposeDescription}
              </p>
            </div>
          </div>

          {/* Farmer Details */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Farmer Details</h3>
            <div className="grid grid-cols-2 gap-4">
              <DetailItem label="Full Name" value={application.farmerDetails?.fullName} />
              <DetailItem label="Email" value={application.farmerDetails?.email} />
              <DetailItem label="Phone" value={application.farmerDetails?.phoneNumber} />
              <DetailItem label="Location" value={application.farmerDetails?.location} />
              <DetailItem
                label="Land Size"
                value={`${application.farmerDetails?.landSize} acres`}
              />
            </div>
          </div>

          {/* Documents */}
          {application.documents && application.documents.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Uploaded Documents
              </h3>
              <div className="space-y-2">
                {application.documents.map((doc, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <FileText className="w-5 h-5 text-gray-600" />
                      <div>
                        <p className="font-medium text-gray-900">{doc.documentType}</p>
                        <p className="text-sm text-gray-600">{doc.fileName}</p>
                      </div>
                    </div>
                    <a
                      href={doc.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary-600 hover:text-primary-700 text-sm font-medium"
                    >
                      View
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Status History */}
          {application.statusHistory && application.statusHistory.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                <Calendar className="inline w-5 h-5 mr-2" />
                Status Timeline
              </h3>
              <div className="space-y-3">
                {application.statusHistory.map((history, index) => (
                  <div key={index} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className="w-3 h-3 bg-primary-600 rounded-full"></div>
                      {index < application.statusHistory.length - 1 && (
                        <div className="w-0.5 h-full bg-primary-200 my-1"></div>
                      )}
                    </div>
                    <div className="flex-1 pb-6">
                      <p className="font-semibold text-gray-900 capitalize">
                        {history.status.replace('_', ' ')}
                      </p>
                      <p className="text-sm text-gray-600">{formatDate(history.changedAt)}</p>
                      {history.remarks && (
                        <p className="text-sm text-gray-700 mt-1">{history.remarks}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Review Details */}
          {application.reviewDetails && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Review Details</h3>
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 space-y-3">
                <DetailItem label="Reviewer" value={application.reviewDetails.reviewerName} />
                <DetailItem label="Review Date" value={formatDate(application.reviewDetails.reviewDate)} />
                {application.reviewDetails.approvedAmount && (
                  <DetailItem
                    label="Approved Amount"
                    value={`₹${application.reviewDetails.approvedAmount.toLocaleString('en-IN')}`}
                  />
                )}
                {application.reviewDetails.remarks && (
                  <div>
                    <p className="text-sm font-medium text-gray-700">Remarks</p>
                    <p className="text-gray-900 mt-1">{application.reviewDetails.remarks}</p>
                  </div>
                )}
                {application.reviewDetails.rejectionReason && (
                  <div>
                    <p className="text-sm font-medium text-red-700">Rejection Reason</p>
                    <p className="text-red-900 mt-1">{application.reviewDetails.rejectionReason}</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-white border-t border-gray-200 p-6">
          <button onClick={onClose} className="btn-primary w-full">
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

/**
 * DetailItem - Key-value display component
 */
const DetailItem = ({ label, value }) => (
  <div>
    <p className="text-sm text-gray-600">{label}</p>
    <p className="font-semibold text-gray-900">{value || 'N/A'}</p>
  </div>
);

export default StatusTracker;
