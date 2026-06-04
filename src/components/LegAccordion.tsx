import React, { useState } from 'react';
import { ShipmentLeg } from '../types';

interface LegAccordionProps {
  leg: ShipmentLeg;
  index: number;
  isSelected: boolean;
  onSelect: () => void;
  onDelete: () => void;
  onUpdate: (legId: string, field: keyof ShipmentLeg, value: string | number) => void;
  getModeIcon: (mode: string) => string;
  getRiskLevelForLeg: (leg: ShipmentLeg) => { level: string; factors: string[] };
  getRiskColor: (level: string) => string;
  getRiskBgColor: (level: string) => string;
  getRiskTextColor: (level: string) => string;
  formatETA: (eta: string) => string;
  updateLegWithCalculations: (legId: string, field: keyof ShipmentLeg, value: string | number) => void;
  totalLegs: number;
}

const LegAccordion: React.FC<LegAccordionProps> = ({ 
  leg, 
  index, 
  isSelected, 
  onSelect, 
  onDelete, 
  onUpdate,
  getModeIcon, 
  getRiskLevelForLeg, 
  getRiskColor,
  getRiskBgColor,
  getRiskTextColor,
  formatETA,
  updateLegWithCalculations,
  totalLegs
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const riskData = getRiskLevelForLeg(leg);
  const hasRisk = riskData.level === 'medium' || riskData.level === 'high';
  const isMiddleLeg = index > 0 && index < totalLegs - 1;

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

  return (
    <div className="group relative flex items-start space-x-2">
      <div
        className={`relative bg-white/80 backdrop-blur-sm rounded-xl border-2 transition-all duration-200 flex-1 ${
          isSelected 
            ? 'border-blue-500 shadow-lg shadow-blue-500/20' 
            : 'border-slate-200/50 hover:border-blue-400/60 hover:shadow-lg hover:shadow-blue-500/15'
        }`}
      >
        {/* Header - Always visible */}
        <div 
          className="p-4 cursor-pointer"
          onClick={() => {
            setIsExpanded(!isExpanded);
            if (!isSelected) onSelect();
          }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              {/* Number Badge */}
              <div className="w-7 h-7 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-xs flex-shrink-0">
                {index + 1}
              </div>
              
              {/* Mode and Route */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2 mb-1">
                  <span className="text-base">{getModeIcon(leg.mode)}</span>
                  <span className="font-medium text-slate-800 truncate">{leg.mode}</span>
                </div>
                <div className="text-sm text-slate-600 truncate">
                  {leg.startLocation || 'No start'} → {leg.endLocation || 'No end'}
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              {/* Risk Tag */}
              {hasRisk && (
                <div 
                  className={`px-2 py-1 rounded-full text-xs font-medium ${getRiskBgColor(riskData.level)} ${getRiskTextColor(riskData.level)} border ${riskData.level === 'high' ? 'border-red-200' : riskData.level === 'medium' ? 'border-yellow-200' : 'border-green-200'}`}
                  title={`Risk Factors: ${riskData.factors.join(', ')}`}
                >
                  {riskData.level.toUpperCase()} RISK
                </div>
              )}
              
              {/* Cost and Duration */}
              <div className="text-right flex-shrink-0">
                <div className="font-semibold text-slate-800 text-sm">${leg.costEstimate.toLocaleString()}</div>
                <div className="text-xs text-slate-500">{leg.duration > 0 ? `${leg.duration}h` : 'No duration'}</div>
              </div>
              
              {/* Expand/Collapse Icon */}
              <div className={`w-5 h-5 flex items-center justify-center transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}>
                <span className="text-slate-400">▼</span>
              </div>
            </div>
          </div>
        </div>

        {/* Expanded Content */}
        {isExpanded && (
          <div className="border-t border-slate-200/50 p-4 bg-slate-50/30">
            <div className="space-y-6">
              {/* Transport Mode and Cost */}
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-2">Transport Mode</label>
                  <select
                    value={leg.mode}
                    onChange={(e) => updateLegWithCalculations(leg.id, 'mode', e.target.value as ShipmentLeg['mode'])}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-sm"
                  >
                    <option value="Truck">Truck</option>
                    <option value="Rail">Rail</option>
                    <option value="Ship">Ship</option>
                    <option value="Air">Air</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-2">Cost Estimate ($)</label>
                  <input
                    type="number"
                    value={leg.costEstimate}
                    onChange={(e) => updateLegWithCalculations(leg.id, 'costEstimate', parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
                    placeholder="0"
                    min="0"
                    step="0.01"
                  />
                </div>
              </div>

              {/* Route Information */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-3">Route</label>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">From</div>
                    <input
                      type="text"
                      value={leg.startLocation}
                      onChange={(e) => updateLegWithCalculations(leg.id, 'startLocation', e.target.value)}
                      placeholder="e.g., New York, NY"
                      list="cities"
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    />
                  </div>
                  
                  <div>
                    <div className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">To</div>
                    <input
                      type="text"
                      value={leg.endLocation}
                      onChange={(e) => updateLegWithCalculations(leg.id, 'endLocation', e.target.value)}
                      placeholder="e.g., Los Angeles, CA"
                      list="cities"
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    />
                  </div>
                </div>
                <datalist id="cities">
                  {commonCities.map((city, index) => (
                    <option key={index} value={city} />
                  ))}
                </datalist>
              </div>

              {/* Timeline Information */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-3">Timeline</label>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <div className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">Start Time</div>
                    <input
                      type="datetime-local"
                      value={leg.startTime}
                      onChange={(e) => updateLegWithCalculations(leg.id, 'startTime', e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    />
                    <div className="text-xs text-slate-500 mt-1">
                      {formatETA(leg.startTime)}
                    </div>
                  </div>
                  
                  <div>
                    <div className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">Arrival Time</div>
                    <div className="px-3 py-2 bg-slate-100 rounded-lg text-slate-700 font-medium flex items-center justify-between text-sm">
                      <span>{formatETA(leg.eta)}</span>
                      <span className="text-xs text-slate-400 bg-slate-200 px-2 py-0.5 rounded">Auto</span>
                    </div>
                  </div>

                  <div>
                    <div className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">Duration</div>
                    <div className="px-3 py-2 bg-slate-100 rounded-lg text-slate-700 font-medium flex items-center justify-between text-sm">
                      <span>{leg.duration > 0 ? `${leg.duration} hours` : 'Calculating...'}</span>
                      <span className="text-xs text-slate-400 bg-slate-200 px-2 py-0.5 rounded">Auto</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Delete Button - Now positioned outside the card */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onDelete();
        }}
        className="opacity-0 group-hover:opacity-100 transition-opacity w-6 h-6 bg-white hover:bg-red-50 text-slate-400 hover:text-red-600 rounded-lg flex items-center justify-center text-sm border border-slate-300 hover:border-red-300 shadow-sm flex-shrink-0 mt-2"
        title={isMiddleLeg ? "Delete leg (will auto-connect adjacent legs)" : "Delete leg"}
      >
        ×
      </button>
    </div>
  );
};

export default LegAccordion; 