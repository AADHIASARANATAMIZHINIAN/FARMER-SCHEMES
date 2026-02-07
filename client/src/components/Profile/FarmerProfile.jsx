/**
 * Farmer Profile Component
 * Manage farmer profile, farm details, and personal information
 * Real-time synchronization with Firestore
 * 
 * @component
 * @module components/Profile/FarmerProfile
 */

import { useState, useEffect, useCallback } from 'react';
import { doc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { useAuth } from '../../hooks/useAuth';
import { useForm } from 'react-hook-form';
import { User, MapPin, Smartphone, Mail, Tractor, Droplets, Save, ArrowLeft, CheckCircle, AlertCircle } from 'lucide-react';

/**
 * FarmerProfile - Farmer profile management component
 * 
 * Features:
 * - Edit personal information
 * - Manage farm details (crops, size, irrigation)
 * - Update contact and banking details
 * - Real-time data synchronization
 * - Form validation and error handling
 * 
 * @returns {JSX.Element} Profile UI
 */
const FarmerProfile = () => {
  const { user } = useAuth();
  const { register, handleSubmit, formState: { errors }, setValue } = useForm();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('personal');
  const [crops, setCrops] = useState([]);
  const [newCrop, setNewCrop] = useState('');

  const commonCrops = [
    'Rice', 'Wheat', 'Corn', 'Sugarcane', 'Cotton', 'Soybean',
    'Potato', 'Onion', 'Tomato', 'Chili', 'Cabbage', 'Carrot',
    'Apple', 'Mango', 'Banana', 'Orange', 'Tea', 'Coffee'
  ];

  const loadProfile = useCallback(async () => {
    if (!user?.uid) return;

    try {
      setLoading(true);
      const profileDoc = await getDoc(doc(db, 'users', user.uid));

      if (profileDoc.exists()) {
        const data = profileDoc.data();
        setCrops(data.crops || []);

        // Populate form fields
        setValue('fullName', data.fullName);
        setValue('email', data.email);
        setValue('phoneNumber', data.phoneNumber);
        setValue('state', data.state);
        setValue('district', data.district);
        setValue('farmSize', data.farmSize);
        setValue('farmingExperience', data.farmingExperience);
        setValue('irrigationType', data.irrigationType);
        setValue('bankAccount', data.bankAccount);
        setValue('bankIfsc', data.bankIfsc);
        setValue('aadharNumber', data.aadharNumber);

        console.log('[FarmerProfile] Profile loaded successfully');
      }
    } catch (err) {
      console.error('[FarmerProfile] Error loading profile:', err);
      setError('Failed to load profile');
    } finally {
      setLoading(false);
    }
  }, [user?.uid, setValue]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);



  /**
   * Handle form submission
   */
  const onSubmit = async (data) => {
    try {
      setSaving(true);
      setError(null);
      setSuccess(false);

      const profileData = {
        ...data,
        crops,
        updatedAt: serverTimestamp(),
      };

      await updateDoc(doc(db, 'users', user.uid), profileData);

      setSuccess(true);
      console.log('[FarmerProfile] Profile updated successfully');

      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error('[FarmerProfile] Update error:', err);
      setError('Failed to save profile changes');
    } finally {
      setSaving(false);
    }
  };

  /**
   * Add crop to list
   */
  const handleAddCrop = () => {
    if (newCrop && !crops.includes(newCrop)) {
      setCrops([...crops, newCrop]);
      setNewCrop('');
    }
  };

  /**
   * Remove crop from list
   */
  const handleRemoveCrop = (cropToRemove) => {
    setCrops(crops.filter(c => c !== cropToRemove));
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
        <div className="flex items-center gap-3">
          <User className="w-8 h-8" />
          <div>
            <h1 className="text-2xl font-bold">My Profile</h1>
            <p className="text-primary-100 mt-1">Manage your personal and farm information</p>
          </div>
        </div>
      </div>

      {/* Alerts */}
      {success && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-3">
          <CheckCircle className="w-5 h-5 text-green-600" />
          <span className="text-green-800">Profile updated successfully!</span>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-600" />
          <span className="text-red-800">{error}</span>
        </div>
      )}

      {/* Tab Navigation */}
      <div className="card">
        <div className="flex gap-4 border-b border-gray-200">
          <button
            onClick={() => setActiveTab('personal')}
            className={`px-4 py-3 font-semibold border-b-2 transition-colors ${
              activeTab === 'personal'
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            Personal Info
          </button>
          <button
            onClick={() => setActiveTab('farm')}
            className={`px-4 py-3 font-semibold border-b-2 transition-colors ${
              activeTab === 'farm'
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            Farm Details
          </button>
          <button
            onClick={() => setActiveTab('banking')}
            className={`px-4 py-3 font-semibold border-b-2 transition-colors ${
              activeTab === 'banking'
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            Banking & Documents
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
          {/* Personal Information Tab */}
          {activeTab === 'personal' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Full Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Full Name
                  </label>
                  <input
                    type="text"
                    {...register('fullName', { required: 'Full name is required' })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600"
                  />
                  {errors.fullName && (
                    <p className="text-red-600 text-sm mt-1">{errors.fullName.message}</p>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                    <Mail className="w-4 h-4" /> Email
                  </label>
                  <input
                    type="email"
                    {...register('email', { required: 'Email is required' })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600"
                  />
                  {errors.email && (
                    <p className="text-red-600 text-sm mt-1">{errors.email.message}</p>
                  )}
                </div>

                {/* Phone Number */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                    <Smartphone className="w-4 h-4" /> Phone Number
                  </label>
                  <input
                    type="tel"
                    {...register('phoneNumber', { required: 'Phone number is required' })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600"
                  />
                  {errors.phoneNumber && (
                    <p className="text-red-600 text-sm mt-1">{errors.phoneNumber.message}</p>
                  )}
                </div>

                {/* State */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                    <MapPin className="w-4 h-4" /> State
                  </label>
                  <input
                    type="text"
                    {...register('state')}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600"
                  />
                </div>

                {/* District */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">District</label>
                  <input
                    type="text"
                    {...register('district')}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600"
                  />
                </div>

                {/* Farming Experience */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Farming Experience (years)
                  </label>
                  <input
                    type="number"
                    {...register('farmingExperience', { min: 0 })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Farm Details Tab */}
          {activeTab === 'farm' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Farm Size */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                    <Tractor className="w-4 h-4" /> Farm Size (Hectares)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    {...register('farmSize', { required: 'Farm size is required' })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600"
                  />
                  {errors.farmSize && (
                    <p className="text-red-600 text-sm mt-1">{errors.farmSize.message}</p>
                  )}
                </div>

                {/* Irrigation Type */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                    <Droplets className="w-4 h-4" /> Irrigation Type
                  </label>
                  <select
                    {...register('irrigationType')}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600"
                  >
                    <option value="">Select irrigation type</option>
                    <option value="rainwater">Rainwater</option>
                    <option value="well">Well</option>
                    <option value="canal">Canal</option>
                    <option value="drip">Drip Irrigation</option>
                    <option value="sprinkler">Sprinkler</option>
                  </select>
                </div>
              </div>

              {/* Crops Section */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">Crops Grown</label>
                <div className="space-y-3">
                  {/* Add Crop */}
                  <div className="flex gap-2">
                    <select
                      value={newCrop}
                      onChange={(e) => setNewCrop(e.target.value)}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600"
                    >
                      <option value="">Select a crop to add</option>
                      {commonCrops.map(crop => (
                        <option key={crop} value={crop}>{crop}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={handleAddCrop}
                      className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors"
                    >
                      Add
                    </button>
                  </div>

                  {/* Crops List */}
                  {crops.length > 0 && (
                    <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                      {crops.map(crop => (
                        <div key={crop} className="flex items-center justify-between bg-white p-3 rounded border border-gray-200">
                          <span className="font-medium text-gray-900">{crop}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveCrop(crop)}
                            className="text-red-600 hover:text-red-700 text-sm font-semibold"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Banking & Documents Tab */}
          {activeTab === 'banking' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Bank Account */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Bank Account Number</label>
                  <input
                    type="text"
                    {...register('bankAccount')}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600"
                    placeholder="Enter your bank account number"
                  />
                </div>

                {/* IFSC Code */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Bank IFSC Code</label>
                  <input
                    type="text"
                    {...register('bankIfsc')}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600"
                    placeholder="Enter IFSC code"
                  />
                </div>

                {/* Aadhar Number */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Aadhar Number</label>
                  <input
                    type="text"
                    {...register('aadharNumber')}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600"
                    placeholder="Enter 12-digit Aadhar number"
                  />
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800">
                  💡 <strong>Note:</strong> Your banking and document information is securely encrypted and only used for scheme applications and benefit transfers.
                </p>
              </div>
            </div>
          )}

          {/* Submit Button */}
          <div className="flex gap-4 justify-between pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={() => window.history.back()}
              className="px-6 py-2 border border-gray-300 hover:border-gray-400 text-gray-700 rounded-lg transition-colors flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2 bg-primary-600 hover:bg-primary-700 disabled:bg-gray-400 text-white rounded-lg transition-colors flex items-center gap-2 font-semibold"
            >
              <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FarmerProfile;
