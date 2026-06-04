import React, { useState } from 'react';
import './App.css';
import { ShipmentLeg } from './types';
import { AlternateRoutePlan } from './utils/aiSuggestions';
import RoutePlanner from './components/RoutePlanner';
import AISuggestionItem from './components/AISuggestionItem';
import LegAccordion from './components/LegAccordion';
import DeleteConfirmationModal from './components/DeleteConfirmationModal';

function App() {
  const [legs, setLegs] = useState<ShipmentLeg[]>([
    {
      id: '1',
      mode: 'Truck',
      startLocation: 'Los Angeles, CA',
      endLocation: 'Phoenix, AZ',
      startTime: '2024-01-15T08:00',
      eta: '2024-01-15T18:00',
      duration: 10,
      costEstimate: 2500
    },
    {
      id: '2',
      mode: 'Rail',
      startLocation: 'Phoenix, AZ',
      endLocation: 'Dallas, TX',
      startTime: '2024-01-16T06:00',
      eta: '2024-01-17T14:00',
      duration: 32,
      costEstimate: 4200
    },
    {
      id: '3',
      mode: 'Truck',
      startLocation: 'Dallas, TX',
      endLocation: 'Atlanta, GA',
      startTime: '2024-01-18T10:00',
      eta: '2024-01-19T22:00',
      duration: 36,
      costEstimate: 3800
    }
  ]);

  const [selectedLegId, setSelectedLegId] = useState<string>('1');
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    legId: string;
    currentLeg: ShipmentLeg | null;
    previousLeg: ShipmentLeg | null;
    nextLeg: ShipmentLeg | null;
  }>({
    isOpen: false,
    legId: '',
    currentLeg: null,
    previousLeg: null,
    nextLeg: null
  });

  const addLeg = () => {
    const newLeg: ShipmentLeg = {
      id: Date.now().toString(),
      mode: 'Truck',
      startLocation: '',
      endLocation: '',
      startTime: '',
      eta: '',
      duration: 0,
      costEstimate: 0
    };
    setLegs([...legs, newLeg]);
    setSelectedLegId(newLeg.id);
  };

  const updateLeg = (legId: string, field: keyof ShipmentLeg, value: string | number) => {
    setLegs(legs.map(leg => 
      leg.id === legId ? { ...leg, [field]: value } : leg
    ));
  };

  const deleteLeg = (legId: string) => {
    const legIndex = legs.findIndex(leg => leg.id === legId);
    const isFirstLeg = legIndex === 0;
    const isLastLeg = legIndex === legs.length - 1;
    const isMiddleLeg = !isFirstLeg && !isLastLeg;
    
    if (isMiddleLeg) {
      // Show custom confirmation modal for middle leg deletion
      const currentLeg = legs[legIndex];
      const nextLeg = legs[legIndex + 1];
      const previousLeg = legs[legIndex - 1];
      
      setDeleteModal({
        isOpen: true,
        legId,
        currentLeg,
        previousLeg,
        nextLeg
      });
    } else {
      // Simple deletion for first or last leg
      const filteredLegs = legs.filter(leg => leg.id !== legId);
      setLegs(filteredLegs);
      
      // If we deleted the selected leg, select the first remaining leg or clear selection
      if (selectedLegId === legId) {
        setSelectedLegId(filteredLegs.length > 0 ? filteredLegs[0].id : '');
      }
    }
  };

  const confirmDeleteLeg = () => {
    if (!deleteModal.currentLeg || !deleteModal.previousLeg || !deleteModal.nextLeg) return;
    
    const legIndex = legs.findIndex(leg => leg.id === deleteModal.legId);
    
    // Auto-fix: Update the next leg's start point to maintain connection
    const updatedLegs = legs.map((leg, index) => {
      if (index === legIndex + 1) {
        // Update the next leg to start from the previous leg's end point
        return {
          ...leg,
          startLocation: deleteModal.previousLeg!.endLocation,
          // Recalculate duration and ETA based on new route
          duration: calculateTravelDuration(deleteModal.previousLeg!.endLocation, leg.endLocation, leg.mode),
          eta: calculateETA(leg.startTime, calculateTravelDuration(deleteModal.previousLeg!.endLocation, leg.endLocation, leg.mode))
        };
      }
      return leg;
    });
    
    // Remove the deleted leg
    const filteredLegs = updatedLegs.filter(leg => leg.id !== deleteModal.legId);
    setLegs(filteredLegs);
    
    // Update selection if needed
    if (selectedLegId === deleteModal.legId) {
      setSelectedLegId(filteredLegs.length > 0 ? filteredLegs[0].id : '');
    }
    
    // Close modal
    setDeleteModal({
      isOpen: false,
      legId: '',
      currentLeg: null,
      previousLeg: null,
      nextLeg: null
    });
  };

  const cancelDeleteLeg = () => {
    setDeleteModal({
      isOpen: false,
      legId: '',
      currentLeg: null,
      previousLeg: null,
      nextLeg: null
    });
  };

  const replaceLegWithAlternatePlan = (legId: string, alternatePlan: AlternateRoutePlan) => {
    // If this is a split-leg plan, replace with multiple legs
    if (alternatePlan.splitLegs && alternatePlan.splitLegs.length > 0) {
      const legIndex = legs.findIndex(leg => leg.id === legId);
      if (legIndex === -1) return;
      
      // Create new legs array with the split legs
      const newLegs = [...legs];
      newLegs.splice(legIndex, 1, ...alternatePlan.splitLegs);
      setLegs(newLegs);
      
      // Select the first of the new legs
      if (alternatePlan.splitLegs.length > 0) {
        setSelectedLegId(alternatePlan.splitLegs[0].id);
      }
    } else {
      // Regular single leg replacement
      setLegs(legs.map(leg => {
        if (leg.id === legId) {
          return {
            ...leg,
            mode: alternatePlan.mode,
            startLocation: alternatePlan.startLocation,
            endLocation: alternatePlan.endLocation,
            startTime: alternatePlan.startTime,
            eta: alternatePlan.eta,
            duration: alternatePlan.duration,
            costEstimate: alternatePlan.costEstimate
          };
        }
        return leg;
      }));
    }
  };

  const handlePlanGenerated = (generatedLegs: ShipmentLeg[]) => {
    setLegs(generatedLegs);
    if (generatedLegs.length > 0) {
      setSelectedLegId(generatedLegs[0].id);
    }
  };

  const totalCost = legs.reduce((sum, leg) => sum + leg.costEstimate, 0);
  const totalDuration = legs.reduce((sum, leg) => sum + leg.duration, 0);

  const formatDuration = (hours: number) => {
    if (hours < 24) {
      return `${Math.round(hours)}h`;
    } else {
      const days = Math.floor(hours / 24);
      const remainingHours = hours % 24;
      if (remainingHours === 0) {
        return `${days}d`;
      } else {
        return `${days}d ${Math.round(remainingHours)}h`;
      }
    }
  };

  const formatETA = (eta: string) => {
    if (!eta) return 'Not set';
    try {
      const date = new Date(eta);
      const now = new Date();
      const diffTime = date.getTime() - now.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays === 0) {
        return `Today at ${date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}`;
      } else if (diffDays === 1) {
        return `Tomorrow at ${date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}`;
      } else if (diffDays > 1 && diffDays <= 7) {
        return `${date.toLocaleDateString('en-US', { weekday: 'long' })} at ${date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}`;
      } else {
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ' at ' + date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
      }
    } catch (error) {
      return 'Invalid date';
    }
  };

  const getRiskLevelForLeg = (leg: ShipmentLeg) => {
    const riskFactors: string[] = [];
    
    // Rule 1: Very long duration (>36 hours)
    if (leg.duration > 36) {
      riskFactors.push("Extended travel time (>36h)");
    }
    
    // Rule 2: High cost (>$8000)
    if (leg.costEstimate > 8000) {
      riskFactors.push("High cost estimate (>$8,000)");
    }
    
    // Rule 3: Truck with long duration (>24 hours)
    if (leg.mode === 'Truck' && leg.duration > 24) {
      riskFactors.push("Long truck route (>24h)");
    }
    
    // Rule 4: Missing critical data
    if (!leg.startLocation || !leg.endLocation) {
      riskFactors.push("Incomplete route data");
    }
    
    // Rule 5: Very high cost per hour
    if (leg.duration > 0 && leg.costEstimate / leg.duration > 800) {
      riskFactors.push("Extremely high cost per hour");
    }
    
    // Determine risk level based on factors
    if (riskFactors.length >= 3 || leg.duration > 48) {
      return { level: 'high', factors: riskFactors };
    } else if (riskFactors.length >= 1) {
      return { level: 'medium', factors: riskFactors };
    } else {
      return { level: 'low', factors: [] };
    }
  };

  const getRecoverySuggestions = (leg: ShipmentLeg) => {
    const suggestions: string[] = [];
    
    // Rule 1: Very long duration (>48 hours)
    if (leg.duration > 48) {
      suggestions.push("Split this leg into two smaller legs to reduce delay.");
    }
    
    // Rule 2: Truck with very long duration (>36 hours)
    if (leg.mode === 'Truck' && leg.duration > 36) {
      suggestions.push("Switch to rail to avoid traffic bottlenecks.");
    }
    
    // Rule 3: Very high cost (>$10,000)
    if (leg.costEstimate > 10000) {
      suggestions.push("Delay shipment by 6 hours to avoid peak pricing.");
    }
    
    // Rule 4: Extremely high cost per hour
    if (leg.duration > 0 && leg.costEstimate / leg.duration > 1000) {
      suggestions.push("Consider alternative routes to reduce cost per hour.");
    }
    
    // Rule 5: Missing route data
    if (!leg.startLocation || !leg.endLocation) {
      suggestions.push("Complete route details to enable better optimization.");
    }
    
    // Rule 6: Early morning start time (potential delay opportunity)
    if (leg.startTime) {
      const startHour = new Date(leg.startTime).getHours();
      if (startHour >= 6 && startHour <= 9) {
        suggestions.push("Consider delaying start by 2-3 hours to avoid morning traffic.");
      }
    }
    
    return suggestions;
  };

  const applyRecoverySuggestion = (legId: string, suggestion: string) => {
    console.log(`Applying suggestion for leg ${legId}: ${suggestion}`);
    
    const leg = legs.find(l => l.id === legId);
    if (!leg) return;
    
    // Simulate applying suggestions
    if (suggestion.includes("Split this leg")) {
      console.log("Would split leg into two smaller legs");
    } else if (suggestion.includes("Switch to rail")) {
      updateLeg(legId, 'mode', 'Rail');
    } else if (suggestion.includes("Delay shipment by 6 hours")) {
      if (leg.startTime) {
        const newStartTime = new Date(leg.startTime);
        newStartTime.setHours(newStartTime.getHours() + 6);
        updateLeg(legId, 'startTime', newStartTime.toISOString().slice(0, 16));
      }
    } else if (suggestion.includes("delaying start by 2-3 hours")) {
      if (leg.startTime) {
        const newStartTime = new Date(leg.startTime);
        newStartTime.setHours(newStartTime.getHours() + 3);
        updateLeg(legId, 'startTime', newStartTime.toISOString().slice(0, 16));
      }
    } else if (suggestion.includes("alternative routes")) {
      console.log("Would suggest alternative routes");
    } else if (suggestion.includes("Complete route details")) {
      console.log("Would prompt for route completion");
    }
  };

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'high': return 'bg-red-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const getRiskTextColor = (level: string) => {
    switch (level) {
      case 'high': return 'text-red-700';
      case 'medium': return 'text-yellow-700';
      case 'low': return 'text-green-700';
      default: return 'text-gray-700';
    }
  };

  const getRiskBgColor = (level: string) => {
    switch (level) {
      case 'high': return 'bg-red-50';
      case 'medium': return 'bg-yellow-50';
      case 'low': return 'bg-green-50';
      default: return 'bg-gray-50';
    }
  };

  const getModeIcon = (mode: string) => {
    switch (mode) {
      case 'Truck': return '🚛';
      case 'Rail': return '🚂';
      case 'Ship': return '🚢';
      case 'Air': return '✈️';
      default: return '📦';
    }
  };

  // Intelligent calculation functions
  const calculateTravelDuration = (startLocation: string, endLocation: string, mode: string): number => {
    // Mock distance calculation based on locations
    const getDistance = (from: string, to: string): number => {
      const distances: { [key: string]: number } = {
        'Los Angeles, CA-Phoenix, AZ': 370,
        'Phoenix, AZ-Dallas, TX': 1060,
        'Dallas, TX-Atlanta, GA': 800,
        'Los Angeles, CA-Dallas, TX': 1430,
        'Phoenix, AZ-Atlanta, GA': 1860,
        'Los Angeles, CA-Atlanta, GA': 2230
      };
      
      const routeKey = `${from}-${to}`;
      const reverseKey = `${to}-${from}`;
      
      return distances[routeKey] || distances[reverseKey] || 500; // Default 500 miles
    };

    const distance = getDistance(startLocation, endLocation);
    
    // Speed calculations based on transport mode (miles per hour)
    const speeds = {
      'Truck': 55, // Average truck speed with stops
      'Rail': 35,  // Average freight train speed
      'Ship': 25,  // Average cargo ship speed
      'Air': 500   // Average cargo plane speed
    };
    
    const speed = speeds[mode as keyof typeof speeds] || 55;
    const baseHours = distance / speed;
    
    // Add mode-specific factors
    const modeFactors = {
      'Truck': 1.2, // 20% extra for stops, traffic, etc.
      'Rail': 1.1,  // 10% extra for stops
      'Ship': 1.3,  // 30% extra for port operations
      'Air': 1.05   // 5% extra for airport operations
    };
    
    const factor = modeFactors[mode as keyof typeof modeFactors] || 1.2;
    return Math.round(baseHours * factor * 10) / 10; // Round to 1 decimal
  };

  const calculateETA = (startTime: string, duration: number): string => {
    if (!startTime || duration <= 0) return '';
    
    const start = new Date(startTime);
    const eta = new Date(start.getTime() + (duration * 60 * 60 * 1000)); // Add hours
    return eta.toISOString().slice(0, 16);
  };

  const updateLegWithCalculations = (legId: string, field: keyof ShipmentLeg, value: string | number) => {
    const leg = legs.find(l => l.id === legId);
    if (!leg) return;

    // Update the field
    updateLeg(legId, field, value);

    // Recalculate duration and ETA when relevant fields change
    if (field === 'startLocation' || field === 'endLocation' || field === 'mode') {
      const newDuration = calculateTravelDuration(
        field === 'startLocation' ? value as string : leg.startLocation,
        field === 'endLocation' ? value as string : leg.endLocation,
        field === 'mode' ? value as string : leg.mode
      );
      
      // Update duration
      setLegs(prev => prev.map(l => 
        l.id === legId ? { ...l, duration: newDuration } : l
      ));

      // Update ETA if we have a start time
      if (leg.startTime) {
        const newETA = calculateETA(leg.startTime, newDuration);
        setLegs(prev => prev.map(l => 
          l.id === legId ? { ...l, eta: newETA } : l
        ));
      }
    }

    // Update ETA when start time changes
    if (field === 'startTime' && leg.duration > 0) {
      const newETA = calculateETA(value as string, leg.duration);
      setLegs(prev => prev.map(l => 
        l.id === legId ? { ...l, eta: newETA } : l
      ));
    }
  };

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Modern Header */}
      <div className="bg-white/80 backdrop-blur-md border-b border-slate-200/50 px-8 py-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center">
              <span className="text-white text-lg font-bold">F</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
                FreightFlow
              </h1>
              <div className="text-sm text-slate-500">Multi-leg Freight Planner</div>
            </div>
          </div>
          
          <div className="flex items-center space-x-8">
            <div className="text-center">
              <div className="text-xs font-medium text-slate-500 uppercase tracking-wide">Total Legs</div>
              <div className="text-2xl font-bold text-slate-800">{legs.length}</div>
            </div>
            <div className="text-center">
              <div className="text-xs font-medium text-slate-500 uppercase tracking-wide">Total Duration</div>
              <div className="text-2xl font-bold text-blue-600">{formatDuration(totalDuration)}</div>
            </div>
            <div className="text-center">
              <div className="text-xs font-medium text-slate-500 uppercase tracking-wide">Total Cost</div>
              <div className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                ${totalCost.toLocaleString()}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* AI Prompting Left Sidebar */}
        <div className="w-80 bg-white/70 backdrop-blur-sm border-r border-slate-200/50 flex flex-col shadow-lg">
          
          {/* Route Planner Section */}
          <div className="flex-1 overflow-y-auto p-4">
            <RoutePlanner onPlanGenerated={handlePlanGenerated} />
          </div>
        </div>

        {/* Center Panel with Leg Accordions */}
        <div className="flex-1 bg-gradient-to-br from-slate-50 to-blue-50 px-6 pt-6 pb-6 pr-0 overflow-y-auto">
          <div className="max-w-4xl mx-auto">
            <div className="mb-6 flex items-center justify-between pr-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-800 mb-2">Shipment Legs</h2>
                <p className="text-slate-600">Click on any leg to expand and edit details • Legs are in logical order</p>
              </div>
              <button
                onClick={addLeg}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-3 rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 font-medium"
              >
                + New Leg
              </button>
            </div>
            
            {legs.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-24 h-24 bg-gradient-to-r from-slate-100 to-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <span className="text-4xl">📦</span>
                </div>
                <h3 className="text-xl font-semibold text-slate-800 mb-2">No shipment legs yet</h3>
                <p className="text-slate-500 mb-4">Use the "Plan My Route" feature or click "New Leg" to get started</p>
                <button
                  onClick={addLeg}
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-3 rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 font-medium"
                >
                  + Add First Leg
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {legs.map((leg, index) => (
                  <LegAccordion
                    key={leg.id}
                    leg={leg}
                    index={index}
                    isSelected={selectedLegId === leg.id}
                    onSelect={() => setSelectedLegId(leg.id)}
                    onDelete={() => deleteLeg(leg.id)}
                    onUpdate={updateLeg}
                    getModeIcon={getModeIcon}
                    getRiskLevelForLeg={getRiskLevelForLeg}
                    getRiskColor={getRiskColor}
                    getRiskBgColor={getRiskBgColor}
                    getRiskTextColor={getRiskTextColor}
                    formatETA={formatETA}
                    updateLegWithCalculations={updateLegWithCalculations}
                    totalLegs={legs.length}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* AI Insights Right Sidebar */}
        <div className="w-96 bg-white/70 backdrop-blur-sm border-l border-slate-200/50 flex flex-col shadow-lg">
          <div className="p-5 border-b border-slate-200/50">
            <h2 className="text-lg font-semibold text-slate-800 mb-1">Leg Insights</h2>
            <p className="text-sm text-slate-500">
              {selectedLegId ? `AI recommendations for selected leg` : 'Select a leg to see insights'}
            </p>
          </div>
          
          <div className="flex-1 overflow-y-auto">
            {!selectedLegId ? (
              <div className="text-center py-12 text-slate-500">
                <div className="text-4xl mb-4">👆</div>
                <div className="text-sm font-medium mb-2">No leg selected</div>
                <div className="text-xs">Click on any leg in the center to see AI insights</div>
              </div>
            ) : (
              <>
                {/* Risk Alerts Section */}
                <div className="p-4 border-b border-slate-200/50">
                  {(() => {
                    const selectedLeg = legs.find(leg => leg.id === selectedLegId);
                    if (!selectedLeg) return null;
                    
                    const riskData = getRiskLevelForLeg(selectedLeg);
                    const recoverySuggestions = riskData.level === 'high' ? getRecoverySuggestions(selectedLeg) : [];
                    
                    if (riskData.level === 'low') {
                      return (
                        <div className="text-center py-4">
                          <div className="text-green-500 text-2xl mb-2">✅</div>
                          <div className="text-sm font-medium text-green-600 mb-1">Low Risk</div>
                          <div className="text-xs text-green-500">This leg looks good!</div>
                        </div>
                      );
                    }
                    
                    return (
                      <div className={`rounded-lg p-4 border ${riskData.level === 'high' ? 'bg-red-50 border-red-200' : 'bg-yellow-50 border-yellow-200'}`}>
                        <div className="flex items-start justify-between mb-3">
                          <div className="font-medium text-slate-800">Risk Assessment</div>
                          <div className={`px-3 py-1 rounded-full text-xs font-medium ${riskData.level === 'high' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
                            {riskData.level.toUpperCase()} RISK
                          </div>
                        </div>
                        
                        <div className="mb-4">
                          <div className="text-sm text-slate-700 mb-2">Risk Factors:</div>
                          <ul className="space-y-1">
                            {riskData.factors.map((factor, index) => (
                              <li key={index} className="flex items-start space-x-2 text-sm">
                                <span className={`mt-0.5 ${riskData.level === 'high' ? 'text-red-500' : 'text-yellow-500'}`}>•</span>
                                <span className="text-slate-700">{factor}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                        
                        {/* Recovery Suggestions for High Risk */}
                        {riskData.level === 'high' && recoverySuggestions.length > 0 && (
                          <div className="pt-3 border-t border-red-200">
                            <div className="text-sm font-medium text-red-700 mb-3 flex items-center">
                              <span className="mr-2">🛠</span>
                              Recovery Actions
                            </div>
                            <ul className="space-y-2">
                              {recoverySuggestions.map((suggestion, idx) => (
                                <li key={idx} className="flex items-start space-x-2 text-sm">
                                  <span className="text-red-500 mt-0.5">•</span>
                                  <div className="flex-1">
                                    <span className="text-slate-700 leading-relaxed">{suggestion}</span>
                                    <button
                                      onClick={() => applyRecoverySuggestion(selectedLeg.id, suggestion)}
                                      className="ml-2 px-2 py-1 bg-red-100 hover:bg-red-200 text-red-700 text-xs rounded border border-red-200 hover:border-red-300 transition-colors"
                                    >
                                      Apply
                                    </button>
                                  </div>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>
                
                {/* AI Suggestions Section */}
                <div className="p-4">
                  <h3 className="text-sm font-semibold text-slate-800 mb-3 flex items-center">
                    <span className="mr-2">🛣️</span>
                    Alternate Routes
                  </h3>
                  {(() => {
                    const selectedLeg = legs.find(leg => leg.id === selectedLegId);
                    if (!selectedLeg) return null;
                    
                    return (
                      <AISuggestionItem 
                        key={selectedLeg.id} 
                        leg={selectedLeg} 
                        index={legs.findIndex(l => l.id === selectedLegId)} 
                        onReplaceLeg={replaceLegWithAlternatePlan}
                      />
                    );
                  })()}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <DeleteConfirmationModal
        isOpen={deleteModal.isOpen}
        onConfirm={confirmDeleteLeg}
        onCancel={cancelDeleteLeg}
        currentLeg={deleteModal.currentLeg || { startLocation: '', endLocation: '' }}
        previousLeg={deleteModal.previousLeg || { endLocation: '' }}
        nextLeg={deleteModal.nextLeg || { endLocation: '' }}
      />
    </div>
  );
}

export default App;
