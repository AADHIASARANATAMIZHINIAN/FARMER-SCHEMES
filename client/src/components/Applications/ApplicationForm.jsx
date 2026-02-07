/**
 * ApplicationForm Component
 * Digital application form for government schemes with document upload
 * 
 * @component
 * @module components/Applications/ApplicationForm
 */

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { useAuth } from '../../hooks/useAuth';
import { useForm } from 'react-hook-form';
import { FileText, Upload, AlertCircle, CheckCircle, ArrowLeft } from 'lucide-react';

/**
 * ApplicationForm - Form component for scheme applications
 * 
 * Features:
 * - Dynamic form based on scheme requirements
 * - Document upload functionality
 * - Form validation
 * - Draft save functionality
 * - Real-time form state management
 * - Comprehensive logging
 * 
 * @returns {JSX.Element} Application form UI
 */
const ApplicationForm = () => {
  const { schemeId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { register, handleSubmit, formState: { errors }, setValue, watch } = useForm();

  const [scheme, setScheme] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [uploadedDocs, setUploadedDocs] = useState([]);

  useEffect(() => {
    loadScheme();
    console.log('[ApplicationForm] Component initialized for scheme:', schemeId);
  }, [schemeId]);

  /**
   * Load scheme details from Firestore
   */
  const loadScheme = async () => {
    try {
      console.log('[ApplicationForm] Loading scheme details');
      const schemeDoc = await getDoc(doc(db, 'schemes', schemeId));

      if (!schemeDoc.exists()) {
        setError('Scheme not found');
        setLoading(false);
        return;
      }

      const schemeData = { id: schemeDoc.id, ...schemeDoc.data() };
      setScheme(schemeData);
      setDocuments(schemeData.applicationProcess?.requiredDocuments || []);
      setLoading(false);
      console.log('[ApplicationForm] Scheme loaded:', schemeData.title);
    } catch (err) {
      console.error('[ApplicationForm] Error loading scheme:', err);
      setError('Failed to load scheme details');
      setLoading(false);
    }
  };

  /**
   * Handle document file selection
   */
  const handleFileChange = (docType, event) => {
    const file = event.target.files[0];
    if (!file) return;

    console.log('[ApplicationForm] Document selected:', docType, file.name);

    // In production, upload to Firebase Storage
    // For now, we'll store file metadata
    const docData = {
      documentType: docType,
      fileName: file.name,
      fileUrl: URL.createObjectURL(file), // Temporary URL for preview
      file: file, // Store file object for actual upload
      uploadedAt: new Date(),
    };

    setUploadedDocs(prev => {
      const filtered = prev.filter(d => d.documentType !== docType);
      return [...filtered, docData];
    });
  };

  /**
   * Save application as draft
   */
  const saveDraft = async (data) => {
    try {
      console.log('[ApplicationForm] Saving draft');
      setSubmitting(true);

      const applicationData = {
        farmerId: user.uid,
        schemeId: scheme.id,
        farmerDetails: {
          fullName: user.fullName,
          email: user.email,
          phoneNumber: user.phoneNumber,
          location: user.location,
          landSize: user.landSize,
        },
        schemeDetails: {
          title: scheme.title,
          schemeType: scheme.schemeType,
          subsidyPercentage: scheme.benefits?.subsidyPercentage,
          maxAmount: scheme.benefits?.maxAmount,
        },
        applicationData: {
          requestedAmount: parseFloat(data.requestedAmount),
          purposeDescription: data.purposeDescription,
          customFields: {
            bankAccount: data.bankAccount,
            ifscCode: data.ifscCode,
          },
        },
        documents: uploadedDocs.map(doc => ({
          documentType: doc.documentType,
          fileName: doc.fileName,
          fileUrl: doc.fileUrl, // In production, upload to Storage first
          uploadedAt: serverTimestamp(),
        })),
        status: 'draft',
        statusHistory: [
          {
            status: 'draft',
            changedBy: user.uid,
            changedAt: serverTimestamp(),
            remarks: 'Application saved as draft',
          },
        ],
        priority: 'medium',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      const docRef = await addDoc(collection(db, 'applications'), applicationData);
      console.log('[ApplicationForm] Draft saved successfully:', docRef.id);

      alert('Application saved as draft!');
      navigate('/applications');
    } catch (err) {
      console.error('[ApplicationForm] Error saving draft:', err);
      setError('Failed to save draft. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  /**
   * Submit application
   */
  const onSubmit = async (data) => {
    try {
      console.log('[ApplicationForm] Submitting application');
      setSubmitting(true);

      // Validate all required documents are uploaded
      const missingDocs = documents.filter(
        docType => !uploadedDocs.find(d => d.documentType === docType)
      );

      if (missingDocs.length > 0) {
        setError(`Please upload all required documents: ${missingDocs.join(', ')}`);
        setSubmitting(false);
        return;
      }

      const applicationData = {
        farmerId: user.uid,
        schemeId: scheme.id,
        farmerDetails: {
          fullName: user.fullName,
          email: user.email,
          phoneNumber: user.phoneNumber,
          location: user.location,
          landSize: user.landSize,
        },
        schemeDetails: {
          title: scheme.title,
          schemeType: scheme.schemeType,
          subsidyPercentage: scheme.benefits?.subsidyPercentage,
          maxAmount: scheme.benefits?.maxAmount,
        },
        applicationData: {
          requestedAmount: parseFloat(data.requestedAmount),
          purposeDescription: data.purposeDescription,
          customFields: {
            bankAccount: data.bankAccount,
            ifscCode: data.ifscCode,
          },
        },
        documents: uploadedDocs.map(doc => ({
          documentType: doc.documentType,
          fileName: doc.fileName,
          fileUrl: doc.fileUrl,
          uploadedAt: serverTimestamp(),
        })),
        status: 'submitted',
        statusHistory: [
          {
            status: 'submitted',
            changedBy: user.uid,
            changedAt: serverTimestamp(),
            remarks: 'Application submitted for review',
          },
        ],
        priority: 'medium',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        submittedAt: serverTimestamp(),
      };

      const docRef = await addDoc(collection(db, 'applications'), applicationData);
      console.log('[ApplicationForm] Application submitted successfully:', docRef.id);

      alert('Application submitted successfully!');
      navigate('/applications');
    } catch (err) {
      console.error('[ApplicationForm] Error submitting application:', err);
      setError('Failed to submit application. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card">
        <div className="flex items-center gap-3 text-red-600">
          <AlertCircle className="w-6 h-6" />
          <p className="text-lg font-semibold">{error}</p>
        </div>
        <button onClick={() => navigate('/schemes')} className="btn-primary mt-4">
          Back to Schemes
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="card">
        <button
          onClick={() => navigate('/schemes')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Schemes
        </button>

        <div className="flex items-center gap-3">
          <FileText className="w-8 h-8 text-primary-600" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Application Form</h1>
            <p className="text-gray-600">{scheme.title}</p>
          </div>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Farmer Details (Read-only) */}
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Your Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input
                type="text"
                value={user.fullName}
                disabled
                className="input-field bg-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                value={user.email}
                disabled
                className="input-field bg-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
              <input
                type="text"
                value={user.phoneNumber}
                disabled
                className="input-field bg-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
              <input
                type="text"
                value={user.location}
                disabled
                className="input-field bg-gray-100"
              />
            </div>
          </div>
        </div>

        {/* Application Details */}
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Application Details</h2>
          <div className="space-y-4">
            {/* Requested Amount */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Requested Amount (INR) *
              </label>
              <input
                type="number"
                {...register('requestedAmount', {
                  required: 'Requested amount is required',
                  min: { value: 1000, message: 'Minimum amount is ₹1,000' },
                  max: {
                    value: scheme.benefits?.maxAmount || 1000000,
                    message: `Maximum amount is ₹${scheme.benefits?.maxAmount?.toLocaleString('en-IN')}`,
                  },
                })}
                placeholder="Enter amount"
                className="input-field"
              />
              {errors.requestedAmount && (
                <p className="text-red-600 text-sm mt-1">{errors.requestedAmount.message}</p>
              )}
              {scheme.benefits?.maxAmount && (
                <p className="text-gray-500 text-sm mt-1">
                  Maximum eligible amount: ₹{scheme.benefits.maxAmount.toLocaleString('en-IN')}
                </p>
              )}
            </div>

            {/* Purpose Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Purpose Description *
              </label>
              <textarea
                {...register('purposeDescription', {
                  required: 'Purpose description is required',
                  minLength: { value: 50, message: 'Minimum 50 characters required' },
                })}
                rows={4}
                placeholder="Explain the purpose and how you plan to use the scheme benefits..."
                className="input-field"
              />
              {errors.purposeDescription && (
                <p className="text-red-600 text-sm mt-1">{errors.purposeDescription.message}</p>
              )}
            </div>

            {/* Bank Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Bank Account Number *
                </label>
                <input
                  type="text"
                  {...register('bankAccount', {
                    required: 'Bank account number is required',
                    pattern: {
                      value: /^[0-9]{9,18}$/,
                      message: 'Invalid account number',
                    },
                  })}
                  placeholder="Enter account number"
                  className="input-field"
                />
                {errors.bankAccount && (
                  <p className="text-red-600 text-sm mt-1">{errors.bankAccount.message}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  IFSC Code *
                </label>
                <input
                  type="text"
                  {...register('ifscCode', {
                    required: 'IFSC code is required',
                    pattern: {
                      value: /^[A-Z]{4}0[A-Z0-9]{6}$/,
                      message: 'Invalid IFSC code',
                    },
                  })}
                  placeholder="e.g., SBIN0001234"
                  className="input-field uppercase"
                />
                {errors.ifscCode && (
                  <p className="text-red-600 text-sm mt-1">{errors.ifscCode.message}</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Document Upload */}
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            <Upload className="inline w-5 h-5 mr-2" />
            Required Documents
          </h2>
          <div className="space-y-4">
            {documents.map((docType, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-gray-700">{docType} *</label>
                  {uploadedDocs.find(d => d.documentType === docType) && (
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  )}
                </div>
                <input
                  type="file"
                  onChange={(e) => handleFileChange(docType, e)}
                  accept=".pdf,.jpg,.jpeg,.png"
                  className="block w-full text-sm text-gray-500
                    file:mr-4 file:py-2 file:px-4
                    file:rounded-lg file:border-0
                    file:text-sm file:font-semibold
                    file:bg-primary-50 file:text-primary-700
                    hover:file:bg-primary-100"
                />
                {uploadedDocs.find(d => d.documentType === docType) && (
                  <p className="text-sm text-green-600 mt-2">
                    ✓ {uploadedDocs.find(d => d.documentType === docType).fileName}
                  </p>
                )}
              </div>
            ))}
          </div>
          <p className="text-sm text-gray-500 mt-4">
            Accepted formats: PDF, JPG, PNG (Max 5MB per file)
          </p>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center gap-2 text-red-600">
              <AlertCircle className="w-5 h-5" />
              <p className="font-medium">{error}</p>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="card">
          <div className="flex gap-4">
            <button
              type="button"
              onClick={handleSubmit(saveDraft)}
              disabled={submitting}
              className="btn-secondary flex-1"
            >
              Save as Draft
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary flex-1"
            >
              {submitting ? 'Submitting...' : 'Submit Application'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default ApplicationForm;
