import React, { useState } from 'react';
import { generateShipmentPlan } from '../utils/routePlanner';
import { ShipmentLeg } from '../types';

interface RoutePlannerProps {
  onPlanGenerated: (legs: ShipmentLeg[]) => void;
}

const RoutePlanner: React.FC<RoutePlannerProps> = ({ onPlanGenerated }) => {
  const [startLocation, setStartLocation] = useState('');
  const [endLocation, setEndLocation] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');
  const [showAdditionalDetails, setShowAdditionalDetails] = useState(false);
  const [maxDuration, setMaxDuration] = useState('');
  const [maxBudget, setMaxBudget] = useState('');
  const [preferredModes, setPreferredModes] = useState('');
  const [additionalNotes, setAdditionalNotes] = useState('');

  const commonCities = [
    'New York, NY',
    'Los Angeles, CA',
    'Chicago, IL',
    'Miami, FL',
    'Seattle, WA',
    'Denver, CO',
    'Atlanta, GA',
    'Dallas, TX',
    'Phoenix, AZ',
    'Las Vegas, NV',
    'San Francisco, CA',
    'Boston, MA',
    'Philadelphia, PA',
    'Houston, TX',
    'Detroit, MI',
    'Minneapolis, MN',
    'Portland, OR',
    'San Diego, CA',
    'Tampa, FL',
    'Orlando, FL'
  ];

  const handleGeneratePlan = async () => {
    if (!startLocation.trim() || !endLocation.trim()) {
      setError('Please enter both start and end locations');
      return;
    }

    setError('');
    setIsGenerating(true);

    try {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const generatedLegs = generateShipmentPlan(startLocation.trim(), endLocation.trim());
      onPlanGenerated(generatedLegs);
      
      // Clear form
      setStartLocation('');
      setEndLocation('');
    } catch (err) {
      setError('Failed to generate route plan. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleGeneratePlan();
    }
  };

  return (
    <div className="p-2">
      <div className="flex items-center space-x-3 mb-4">
        <div>
          <h2 className="text-lg font-bold text-slate-800">Plan My Route</h2>
          <p className="text-xs text-slate-500">Enter locations to auto-generate a shipment plan</p>
        </div>
      </div>

      <div className="space-y-3">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">From</label>
          <input
            type="text"
            value={startLocation}
            onChange={(e) => setStartLocation(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="e.g., New York, NY"
            list="cities"
            className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
          />
        </div>

        <div className="flex justify-center">
          <div className="w-6 h-6 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-full flex items-center justify-center">
            <span className="text-white text-xs">↓</span>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">To</label>
          <input
            type="text"
            value={endLocation}
            onChange={(e) => setEndLocation(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="e.g., Los Angeles, CA"
            list="cities"
            className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
          />
        </div>

        <datalist id="cities">
          {commonCities.map((city, index) => (
            <option key={index} value={city} />
          ))}
        </datalist>

        {/* Additional Details Accordion */}
        <div className="border border-slate-200 rounded-lg">
          <button
            type="button"
            onClick={() => setShowAdditionalDetails(!showAdditionalDetails)}
            className="w-full px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-inset rounded-lg"
          >
            <div className="flex items-center justify-between">
              <span>Additional Details</span>
              <span className={`transform transition-transform ${showAdditionalDetails ? 'rotate-180' : ''}`}>
                ▼
              </span>
            </div>
          </button>
          
          {showAdditionalDetails && (
            <div className="px-3 pb-3 space-y-3 border-t border-slate-200">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Max Duration (hours)</label>
                <input
                  type="number"
                  value={maxDuration}
                  onChange={(e) => setMaxDuration(e.target.value)}
                  placeholder="e.g., 48"
                  className="w-full px-2 py-1 border border-slate-200 rounded text-xs focus:outline-none focus:ring-1 focus:ring-purple-500"
                />
              </div>
              
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Max Budget ($)</label>
                <input
                  type="number"
                  value={maxBudget}
                  onChange={(e) => setMaxBudget(e.target.value)}
                  placeholder="e.g., 5000"
                  className="w-full px-2 py-1 border border-slate-200 rounded text-xs focus:outline-none focus:ring-1 focus:ring-purple-500"
                />
              </div>
              
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Preferred Transport Modes</label>
                <input
                  type="text"
                  value={preferredModes}
                  onChange={(e) => setPreferredModes(e.target.value)}
                  placeholder="e.g., Truck, Rail"
                  className="w-full px-2 py-1 border border-slate-200 rounded text-xs focus:outline-none focus:ring-1 focus:ring-purple-500"
                />
              </div>
              
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Additional Notes</label>
                <textarea
                  value={additionalNotes}
                  onChange={(e) => setAdditionalNotes(e.target.value)}
                  placeholder="Any special requirements or constraints..."
                  rows={2}
                  className="w-full px-2 py-1 border border-slate-200 rounded text-xs focus:outline-none focus:ring-1 focus:ring-purple-500 resize-none"
                />
              </div>
            </div>
          )}
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-2">
            <div className="text-xs text-red-600">{error}</div>
          </div>
        )}

        <button
          onClick={handleGeneratePlan}
          disabled={isGenerating || !startLocation.trim() || !endLocation.trim()}
          className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-4 py-2 rounded-lg hover:from-purple-700 hover:to-indigo-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 font-medium disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none text-sm"
        >
          {isGenerating ? (
            <div className="flex items-center justify-center space-x-2">
              <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Generating Plan...</span>
            </div>
          ) : (
            'Generate Shipment Plan'
          )}
        </button>
      </div>

      <div className="mt-4 p-3 bg-slate-50 rounded-lg">
        <h3 className="text-xs font-semibold text-slate-700 mb-1">How it works:</h3>
        <ul className="text-xs text-slate-600 space-y-0.5">
          <li>• Short routes: Direct truck transport</li>
          <li>• Long routes: Truck → Rail/Air → Truck</li>
          <li>• Automatic cost and duration calculations</li>
          <li>• Smart midpoint selection for efficiency</li>
        </ul>
      </div>
    </div>
  );
};

export default RoutePlanner; 