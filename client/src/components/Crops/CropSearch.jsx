/**
 * CropSearch Component
 * Searchable database for crops, pesticides, and cultivation information
 * 
 * @component
 * @module components/Crops/CropSearch
 */

import { useState, useEffect } from 'react';
import { Search, Filter, Sprout, AlertCircle, TrendingUp, Calendar } from 'lucide-react';

/**
 * CropSearch - Comprehensive crop and pesticide search component
 * 
 * Features:
 * - Real-time search with multiple filters
 * - Category-based filtering (cereals, pulses, vegetables, etc.)
 * - Season-based filtering
 * - Detailed crop information display
 * - Recommended pesticides and cultivation tips
 * 
 * @returns {JSX.Element} Crop search UI
 */
const CropSearch = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedSeason, setSelectedSeason] = useState('all');
  const [crops, setCrops] = useState([]);
  const [filteredCrops, setFilteredCrops] = useState([]);
  const [selectedCrop, setSelectedCrop] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pesticides, setPesticides] = useState([]);

  const categories = ['all', 'cereals', 'pulses', 'vegetables', 'fruits', 'oilseeds'];
  const seasons = ['all', 'Kharif', 'Rabi', 'Zaid'];

  // Load all crops on component mount
  useEffect(() => {
    loadCrops();
    console.log('[CropSearch] Component initialized');
  }, []);

  // Filter crops based on search and filters
  useEffect(() => {
    filterCrops();
  }, [searchTerm, selectedCategory, selectedSeason, crops]);

  /**
   * Load crops from API
   */
  const loadCrops = async () => {
    try {
      console.log('[CropSearch] Loading crops from API');
      const response = await fetch('http://localhost:5000/api/crops');
      const result = await response.json();

      if (result.success && result.data) {
        setCrops(result.data);
        setFilteredCrops(result.data);
        console.log('[CropSearch] Loaded', result.data.length, 'crops');
      } else {
        console.error('[CropSearch] API returned no data');
        setCrops([]);
        setFilteredCrops([]);
      }
      setLoading(false);
    } catch (error) {
      console.error('[CropSearch] Error loading crops:', error);
      setCrops([]);
      setFilteredCrops([]);
      setLoading(false);
    }
  };

  /**
   * Filter crops based on search term and selected filters
   */
  const filterCrops = () => {
    let filtered = [...crops];

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(crop =>
        crop.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        crop.scientificName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        crop.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(crop => crop.category === selectedCategory);
    }

    // Filter by season
    if (selectedSeason !== 'all') {
      filtered = filtered.filter(crop =>
        crop.season?.includes(selectedSeason)
      );
    }

    setFilteredCrops(filtered);
    console.log('[CropSearch] Filtered to', filtered.length, 'crops');
  };

  /**
   * Load pesticides for selected crop (displayed from crop data)
   */
  const loadPesticidesForCrop = async (crop) => {
    try {
      console.log('[CropSearch] Loading pesticides for crop:', crop.name);
      // Pesticides are now stored in the crop object
      setPesticides(crop.pesticides || []);
      console.log('[CropSearch] Loaded', (crop.pesticides || []).length, 'pesticides');
    } catch (error) {
      console.error('[CropSearch] Error loading pesticides:', error);
      setPesticides([]);
    }
  };

  /**
   * Handle crop selection
   */
  const handleCropSelect = (crop) => {
    setSelectedCrop(crop);
    loadPesticidesForCrop(crop.id);
    console.log('[CropSearch] Crop selected:', crop.name);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
        <p className="ml-4 text-gray-600">Loading crops...</p>
      </div>
    );
  }

  if (!crops || crops.length === 0) {
    return (
      <div className="card p-8 text-center">
        <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-gray-900 mb-2">No Crops Available</h2>
        <p className="text-gray-600">Unable to load crops data. Please try refreshing the page.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="card">
        <div className="flex items-center gap-3 mb-6">
          <Sprout className="w-8 h-8 text-green-600" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Crop Database</h1>
            <p className="text-gray-600">Search and browse available crops</p>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search crops..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>

        {/* Filters */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat.charAt(0).toUpperCase() + cat.slice(1)}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Season</label>
            <select
              value={selectedSeason}
              onChange={(e) => setSelectedSeason(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              {seasons.map(season => (
                <option key={season} value={season}>{season.charAt(0).toUpperCase() + season.slice(1)}</option>
              ))}
            </select>
          </div>
        </div>

        <p className="text-sm text-gray-600">Found {filteredCrops.length} crop{filteredCrops.length !== 1 ? 's' : ''}</p>
      </div>

      {/* Crops Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredCrops.map(crop => (
          <div 
            key={crop.id} 
            className="card p-4 cursor-pointer hover:shadow-lg transition-shadow border-2 border-transparent hover:border-green-500"
            onClick={() => handleCropSelect(crop)}
          >
            <h3 className="font-bold text-lg text-gray-900 mb-1">{crop.name}</h3>
            <p className="text-sm text-gray-600 italic mb-3">{crop.scientificName}</p>
            
            <div className="space-y-2 text-sm">
              <p><span className="font-semibold text-gray-700">Category:</span> {crop.category}</p>
              <p><span className="font-semibold text-gray-700">Season:</span> {crop.season}</p>
              <p><span className="font-semibold text-gray-700">Duration:</span> {crop.duration}</p>
            </div>

            <button 
              onClick={(e) => {
                e.stopPropagation();
                handleCropSelect(crop);
              }}
              className="mt-4 w-full bg-green-600 text-white py-2 px-4 rounded hover:bg-green-700 transition-colors"
            >
              View Details
            </button>
          </div>
        ))}
      </div>

      {/* Crop Details Modal */}
      {selectedCrop && (
        <div className="card">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{selectedCrop.name}</h2>
              <p className="text-gray-600 italic">{selectedCrop.scientificName}</p>
            </div>
            <button
              onClick={() => setSelectedCrop(null)}
              className="text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <p className="text-sm font-semibold text-gray-700">Category</p>
              <p className="text-gray-900">{selectedCrop.category}</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-700">Season</p>
              <p className="text-gray-900">{selectedCrop.season}</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-700">Duration</p>
              <p className="text-gray-900">{selectedCrop.duration}</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-700">Water Requirement</p>
              <p className="text-gray-900">{selectedCrop.waterRequirement}</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-700">Soil Type</p>
              <p className="text-gray-900">{selectedCrop.soilType}</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-700">Temperature</p>
              <p className="text-gray-900">{selectedCrop.temperature}</p>
            </div>
          </div>

          <div className="mb-4">
            <p className="text-sm font-semibold text-gray-700 mb-2">Description</p>
            <p className="text-gray-600">{selectedCrop.description}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-semibold text-gray-700">Yield Per Hectare</p>
              <p className="text-gray-900">{selectedCrop.yieldPerHectare}</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-700">Profitability</p>
              <p className="text-green-600 font-semibold">{selectedCrop.profitability}</p>
            </div>
          </div>

          {selectedCrop.pesticides && selectedCrop.pesticides.length > 0 && (
            <div className="mt-4">
              <p className="text-sm font-semibold text-gray-700 mb-2">Common Pests</p>
              <div className="flex flex-wrap gap-2">
                {selectedCrop.pesticides.map((pest, idx) => (
                  <span key={idx} className="px-3 py-1 bg-red-100 text-red-700 text-sm rounded-full">
                    {pest}
                  </span>
                ))}
              </div>
            </div>
          )}

          {selectedCrop.fertilizers && selectedCrop.fertilizers.length > 0 && (
            <div className="mt-4">
              <p className="text-sm font-semibold text-gray-700 mb-2">Recommended Fertilizers</p>
              <div className="flex flex-wrap gap-2">
                {selectedCrop.fertilizers.map((fert, idx) => (
                  <span key={idx} className="px-3 py-1 bg-blue-100 text-blue-700 text-sm rounded-full">
                    {fert}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CropSearch;
