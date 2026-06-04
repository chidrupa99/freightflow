import { ShipmentLeg } from '../types';

export interface AlternateRoutePlan {
  id: string;
  mode: 'Truck' | 'Rail' | 'Ship' | 'Air';
  startLocation: string;
  endLocation: string;
  startTime: string;
  eta: string;
  duration: number;
  costEstimate: number;
  description: string;
  benefits: string[];
  tradeoffs: string[];
  splitLegs?: ShipmentLeg[]; // For multi-leg alternatives
}

interface AISuggestionResponse {
  alternatePlans: AlternateRoutePlan[];
  error?: string;
}

export const getAlternateRoutePlansForLeg = async (leg: ShipmentLeg): Promise<AlternateRoutePlan[]> => {
  try {
    // Since we're in a React app, we'll need to call a backend API
    // For now, we'll use a mock implementation that can be replaced with actual API call
    const response = await fetch('/api/ai-suggestions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        mode: leg.mode,
        startLocation: leg.startLocation,
        endLocation: leg.endLocation,
        startTime: leg.startTime,
        estimatedDurationHours: leg.duration,
        costEstimate: leg.costEstimate,
      }),
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status}`);
    }

    const data: AISuggestionResponse = await response.json();
    
    if (data.error) {
      console.error('AI Suggestions Error:', data.error);
      return getMockAlternateRoutePlansForLeg(leg);
    }

    return data.alternatePlans || getMockAlternateRoutePlansForLeg(leg);
  } catch (error) {
    console.error('Failed to get AI suggestions:', error);
    return getMockAlternateRoutePlansForLeg(leg);
  }
};

// Fallback mock alternate route plans when API is not available
export const getMockAlternateRoutePlansForLeg = (leg: ShipmentLeg): AlternateRoutePlan[] => {
  const plans: AlternateRoutePlan[] = [];
  const baseId = `alt-${leg.id}`;
  
  // Calculate distance for better estimates
  const distance = getEstimatedDistance(leg.startLocation, leg.endLocation);
  
  // Plan 1: Alternative transport mode
  const alternativeMode = getAlternativeMode(leg.mode, distance);
  if (alternativeMode && alternativeMode !== leg.mode) {
    const altPlan = generateAlternatePlan(leg, alternativeMode, distance, 1, baseId);
    plans.push(altPlan);
  }
  
  // Plan 2: Route optimization (if applicable)
  if (distance > 500) {
    const optimizedPlan = generateOptimizedRoutePlan(leg, distance, 2, baseId);
    plans.push(optimizedPlan);
  }
  
  // Plan 3: Timing optimization
  const timingPlan = generateTimingOptimizedPlan(leg, distance, 3, baseId);
  plans.push(timingPlan);
  
  // Plan 4: Split-leg alternative
  const splitPlan = generateSplitLegPlan(leg, distance, 4, baseId);
  if (splitPlan) {
    plans.push(splitPlan);
  }
  
  return plans;
};

const getEstimatedDistance = (start: string, end: string): number => {
  // Mock distance calculation based on city names
  if (start.includes('NY') && end.includes('CA')) return 2800;
  if (start.includes('CA') && end.includes('NY')) return 2800;
  if (start.includes('Chicago') && end.includes('NY')) return 740;
  if (start.includes('Miami') && end.includes('NY')) return 1280;
  if (start.includes('CA') && end.includes('WA')) return 800;
  if (start.includes('WA') && end.includes('CA')) return 800;
  return 800; // Default distance
};

const getAlternativeMode = (currentMode: string, distance: number): string | null => {
  const modeOptions = {
    'Truck': distance > 1000 ? 'Rail' : null,
    'Rail': distance < 500 ? 'Truck' : 'Air',
    'Air': distance < 300 ? 'Truck' : null,
    'Ship': distance < 100 ? 'Truck' : null
  };
  return modeOptions[currentMode as keyof typeof modeOptions] || null;
};

const generateAlternatePlan = (originalLeg: ShipmentLeg, newMode: string, distance: number, planNumber: number, baseId: string): AlternateRoutePlan => {
  const modeConfig = getModeConfig(newMode, distance);
  const newDuration = Math.round((distance / modeConfig.speed) * modeConfig.factor * 10) / 10;
  const newCost = Math.round(distance * modeConfig.costPerMile);
  
  const startTime = new Date(originalLeg.startTime);
  const eta = new Date(startTime.getTime() + (newDuration * 60 * 60 * 1000));
  
  const benefits = [];
  const tradeoffs = [];
  
  if (newCost < originalLeg.costEstimate) {
    benefits.push(`Save $${originalLeg.costEstimate - newCost} in costs`);
  }
  if (newDuration < originalLeg.duration) {
    benefits.push(`Faster by ${Math.round(originalLeg.duration - newDuration)} hours`);
  }
  if (newDuration > originalLeg.duration) {
    tradeoffs.push(`Slower by ${Math.round(newDuration - originalLeg.duration)} hours`);
  }
  if (newCost > originalLeg.costEstimate) {
    tradeoffs.push(`Additional cost of $${newCost - originalLeg.costEstimate}`);
  }
  
  return {
    id: `${baseId}-${planNumber}`,
    mode: newMode as 'Truck' | 'Rail' | 'Ship' | 'Air',
    startLocation: originalLeg.startLocation,
    endLocation: originalLeg.endLocation,
    startTime: startTime.toISOString().slice(0, 16),
    eta: eta.toISOString().slice(0, 16),
    duration: newDuration,
    costEstimate: newCost,
    description: `Switch to ${newMode} transport`,
    benefits,
    tradeoffs
  };
};

const generateOptimizedRoutePlan = (originalLeg: ShipmentLeg, distance: number, planNumber: number, baseId: string): AlternateRoutePlan => {
  // Simulate route optimization with intermediate stops
  const optimizedDistance = Math.round(distance * 0.9); // 10% shorter route
  const modeConfig = getModeConfig(originalLeg.mode, optimizedDistance);
  const newDuration = Math.round((optimizedDistance / modeConfig.speed) * modeConfig.factor * 10) / 10;
  const newCost = Math.round(optimizedDistance * modeConfig.costPerMile);
  
  const startTime = new Date(originalLeg.startTime);
  const eta = new Date(startTime.getTime() + (newDuration * 60 * 60 * 1000));
  
  return {
    id: `${baseId}-${planNumber}`,
    mode: originalLeg.mode,
    startLocation: originalLeg.startLocation,
    endLocation: originalLeg.endLocation,
    startTime: startTime.toISOString().slice(0, 16),
    eta: eta.toISOString().slice(0, 16),
    duration: newDuration,
    costEstimate: newCost,
    description: 'Optimized route with better highways',
    benefits: [
      `Save ${Math.round(originalLeg.duration - newDuration)} hours`,
      `Reduce cost by $${originalLeg.costEstimate - newCost}`
    ],
    tradeoffs: ['May include toll roads']
  };
};

const generateTimingOptimizedPlan = (originalLeg: ShipmentLeg, distance: number, planNumber: number, baseId: string): AlternateRoutePlan => {
  // Simulate timing optimization
  const startTime = new Date(originalLeg.startTime);
  startTime.setHours(startTime.getHours() + 2); // Start 2 hours later
  
  const modeConfig = getModeConfig(originalLeg.mode, distance);
  const newDuration = Math.round((distance / modeConfig.speed) * modeConfig.factor * 10) / 10;
  const newCost = Math.round(distance * modeConfig.costPerMile * 0.95); // 5% cost reduction for off-peak
  
  const eta = new Date(startTime.getTime() + (newDuration * 60 * 60 * 1000));
  
  return {
    id: `${baseId}-${planNumber}`,
    mode: originalLeg.mode,
    startLocation: originalLeg.startLocation,
    endLocation: originalLeg.endLocation,
    startTime: startTime.toISOString().slice(0, 16),
    eta: eta.toISOString().slice(0, 16),
    duration: newDuration,
    costEstimate: newCost,
    description: 'Off-peak timing optimization',
    benefits: [
      `Save $${originalLeg.costEstimate - newCost} with off-peak rates`,
      'Avoid traffic congestion'
    ],
    tradeoffs: ['Later departure time']
  };
};

// Generate split-leg alternatives
const generateSplitLegPlan = (originalLeg: ShipmentLeg, distance: number, planNumber: number, baseId: string): AlternateRoutePlan | null => {
  // Only suggest splits for long routes (>800 miles) or when it makes sense
  if (distance < 800) {
    return null;
  }
  
  // Get midpoint based on route
  let midpoint = '';
  if (originalLeg.startLocation.includes('CA') && originalLeg.endLocation.includes('WA')) {
    midpoint = 'Portland, OR';
  } else if (originalLeg.startLocation.includes('NY') || originalLeg.endLocation.includes('NY')) {
    midpoint = 'Chicago, IL';
  } else if (originalLeg.startLocation.includes('CA') || originalLeg.endLocation.includes('CA')) {
    midpoint = 'Denver, CO';
  } else if (originalLeg.startLocation.includes('TX') || originalLeg.endLocation.includes('TX')) {
    midpoint = 'Dallas, TX';
  } else {
    // Use a default midpoint for other long routes
    const midpoints = ['Chicago, IL', 'Denver, CO', 'Dallas, TX', 'Atlanta, GA', 'Portland, OR'];
    midpoint = midpoints[Math.floor(Math.random() * midpoints.length)];
  }
  
  if (!midpoint) {
    return null;
  }
  
  // Generate two connected legs with different transport modes
  const startTime = new Date(originalLeg.startTime);
  const leg1Distance = distance * 0.6; // Estimate first leg as 60% of total
  const leg2Distance = distance * 0.4; // Estimate second leg as 40% of total
  
  // Choose appropriate transport modes for each leg
  const leg1Mode = getOptimalModeForDistance(leg1Distance, originalLeg.mode);
  const leg2Mode = getOptimalModeForDistance(leg2Distance, originalLeg.mode);
  
  const leg1Config = getModeConfig(leg1Mode, leg1Distance);
  const leg2Config = getModeConfig(leg2Mode, leg2Distance);
  
  const leg1Duration = Math.round((leg1Distance / leg1Config.speed) * leg1Config.factor * 10) / 10;
  const leg1Cost = Math.round(leg1Distance * leg1Config.costPerMile);
  
  const leg1Eta = new Date(startTime.getTime() + (leg1Duration * 60 * 60 * 1000));
  const leg2Duration = Math.round((leg2Distance / leg2Config.speed) * leg2Config.factor * 10) / 10;
  const leg2Cost = Math.round(leg2Distance * leg2Config.costPerMile);
  
  const totalDuration = leg1Duration + leg2Duration;
  const totalCost = leg1Cost + leg2Cost;
  
  // Create the split legs
  const splitLegs: ShipmentLeg[] = [
    {
      id: `${baseId}-split-1`,
      mode: leg1Mode,
      startLocation: originalLeg.startLocation,
      endLocation: midpoint,
      startTime: startTime.toISOString().slice(0, 16),
      eta: leg1Eta.toISOString().slice(0, 16),
      duration: leg1Duration,
      costEstimate: leg1Cost
    },
    {
      id: `${baseId}-split-2`,
      mode: leg2Mode,
      startLocation: midpoint,
      endLocation: originalLeg.endLocation,
      startTime: leg1Eta.toISOString().slice(0, 16),
      eta: new Date(leg1Eta.getTime() + (leg2Duration * 60 * 60 * 1000)).toISOString().slice(0, 16),
      duration: leg2Duration,
      costEstimate: leg2Cost
    }
  ];
  
  const benefits = [];
  const tradeoffs = [];
  
  // Analyze benefits and tradeoffs
  if (totalCost < originalLeg.costEstimate) {
    benefits.push(`Save $${originalLeg.costEstimate - totalCost} in total costs`);
  }
  if (totalDuration < originalLeg.duration) {
    benefits.push(`Faster by ${Math.round(originalLeg.duration - totalDuration)} hours`);
  }
  if (totalDuration > originalLeg.duration) {
    tradeoffs.push(`Slower by ${Math.round(totalDuration - originalLeg.duration)} hours`);
  }
  if (totalCost > originalLeg.costEstimate) {
    tradeoffs.push(`Additional cost of $${totalCost - originalLeg.costEstimate}`);
  }
  
  // Add mode-specific benefits
  if (leg1Mode !== leg2Mode) {
    benefits.push(`Multi-modal route: ${leg1Mode} → ${leg2Mode}`);
  }
  if (leg1Mode === 'Rail' || leg2Mode === 'Rail') {
    benefits.push(`Rail transport reduces carbon footprint`);
  }
  if (leg1Mode === 'Air' || leg2Mode === 'Air') {
    benefits.push(`Air transport for time-critical segments`);
  }
  
  benefits.push(`Better route flexibility with intermediate stop`);
  benefits.push(`Reduced driver fatigue on long routes`);
  tradeoffs.push(`More complex coordination required`);
  
  // Create description based on modes
  let description = `Split into 2 legs via ${midpoint}`;
  if (leg1Mode !== leg2Mode) {
    description = `Multi-modal: ${leg1Mode} → ${leg2Mode} via ${midpoint}`;
  }
  
  return {
    id: `${baseId}-${planNumber}`,
    mode: leg1Mode, // Show the first leg's mode as the primary mode
    startLocation: originalLeg.startLocation,
    endLocation: originalLeg.endLocation,
    startTime: originalLeg.startTime,
    eta: new Date(leg1Eta.getTime() + (leg2Duration * 60 * 60 * 1000)).toISOString().slice(0, 16),
    duration: totalDuration,
    costEstimate: totalCost,
    description,
    benefits,
    tradeoffs,
    splitLegs
  };
};

// Helper function to choose optimal transport mode for a given distance
const getOptimalModeForDistance = (distance: number, originalMode: string): 'Truck' | 'Rail' | 'Ship' | 'Air' => {
  // For very short distances, prefer truck
  if (distance < 200) {
    return 'Truck';
  }
  
  // For medium distances, consider rail if available
  if (distance >= 200 && distance <= 800) {
    // 70% chance of truck, 30% chance of rail for medium distances
    return Math.random() < 0.7 ? 'Truck' : 'Rail';
  }
  
  // For long distances, prefer rail or air
  if (distance > 800) {
    const rand = Math.random();
    if (rand < 0.5) return 'Rail';
    if (rand < 0.8) return 'Truck';
    return 'Air';
  }
  
  // Default fallback
  return originalMode as 'Truck' | 'Rail' | 'Ship' | 'Air';
};

const getModeConfig = (mode: string, distance: number) => {
  const configs = {
    Truck: { speed: 45, costPerMile: 2.50, factor: 1.2 },
    Rail: { speed: 30, costPerMile: 1.20, factor: 1.1 },
    Air: { speed: 500, costPerMile: 6.00, factor: 1.05 },
    Ship: { speed: 20, costPerMile: 1.00, factor: 1.3 }
  };
  return configs[mode as keyof typeof configs];
};

// Legacy function for backward compatibility
export const getAISuggestionsForLeg = async (leg: ShipmentLeg): Promise<string[]> => {
  const plans = await getAlternateRoutePlansForLeg(leg);
  return plans.map(plan => plan.description);
};

// Legacy function for backward compatibility
export const getMockAISuggestionsForLeg = (leg: ShipmentLeg): string[] => {
  const plans = getMockAlternateRoutePlansForLeg(leg);
  return plans.map(plan => plan.description);
}; 