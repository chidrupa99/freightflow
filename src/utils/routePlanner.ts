import { ShipmentLeg } from '../types';

interface CityDistance {
  [key: string]: number;
}

// Mock distance data between major cities (in miles)
const cityDistances: { [key: string]: CityDistance } = {
  'New York, NY': {
    'Chicago, IL': 740,
    'Los Angeles, CA': 2789,
    'Miami, FL': 1280,
    'Seattle, WA': 2404,
    'Denver, CO': 1624,
    'Atlanta, GA': 748,
    'Dallas, TX': 1374,
    'Phoenix, AZ': 2145,
    'Las Vegas, NV': 2245,
    'San Francisco, CA': 2574
  },
  'Los Angeles, CA': {
    'Chicago, IL': 1744,
    'New York, NY': 2789,
    'Miami, FL': 2734,
    'Seattle, WA': 959,
    'Denver, CO': 831,
    'Atlanta, GA': 1947,
    'Dallas, TX': 1247,
    'Phoenix, AZ': 372,
    'Las Vegas, NV': 270,
    'San Francisco, CA': 347
  },
  'Chicago, IL': {
    'New York, NY': 740,
    'Los Angeles, CA': 1744,
    'Miami, FL': 1388,
    'Seattle, WA': 1734,
    'Denver, CO': 920,
    'Atlanta, GA': 586,
    'Dallas, TX': 802,
    'Phoenix, AZ': 1444,
    'Las Vegas, NV': 1544,
    'San Francisco, CA': 1854
  },
  'Miami, FL': {
    'New York, NY': 1280,
    'Los Angeles, CA': 2734,
    'Chicago, IL': 1388,
    'Seattle, WA': 3124,
    'Denver, CO': 2308,
    'Atlanta, GA': 662,
    'Dallas, TX': 1108,
    'Phoenix, AZ': 2080,
    'Las Vegas, NV': 2180,
    'San Francisco, CA': 2490
  }
};

// Transport mode configurations
const transportModes = {
  Truck: { speed: 45, costPerMile: 2.50, factor: 1.2 },
  Rail: { speed: 30, costPerMile: 1.20, factor: 1.1 },
  Air: { speed: 500, costPerMile: 6.00, factor: 1.05 },
  Ship: { speed: 20, costPerMile: 1.00, factor: 1.3 }
};

// Get distance between two cities
const getDistance = (from: string, to: string): number => {
  // Check direct distance
  if (cityDistances[from] && cityDistances[from][to]) {
    return cityDistances[from][to];
  }
  if (cityDistances[to] && cityDistances[to][from]) {
    return cityDistances[to][from];
  }
  
  // Fallback: estimate based on city names
  const fromState = from.split(', ')[1];
  const toState = to.split(', ')[1];
  
  if (fromState === toState) {
    return 200; // Same state
  }
  
  // Cross-country estimate
  if ((fromState === 'NY' || fromState === 'CA') && (toState === 'CA' || toState === 'NY')) {
    return 2500;
  }
  
  return 800; // Default distance
};

// Get midpoint for long routes
const getMidpoint = (from: string, to: string): string => {
  const distance = getDistance(from, to);
  
  if (distance < 500) {
    return ''; // No midpoint needed for short routes
  }
  
  // Common midpoints for long routes
  const midpoints = ['Chicago, IL', 'Denver, CO', 'Dallas, TX', 'Atlanta, GA'];
  
  // Choose midpoint based on route
  if (from.includes('NY') || to.includes('NY')) {
    return 'Chicago, IL';
  }
  if (from.includes('CA') || to.includes('CA')) {
    return 'Denver, CO';
  }
  
  return midpoints[Math.floor(Math.random() * midpoints.length)];
};

// Calculate leg details
const calculateLegDetails = (from: string, to: string, mode: string, startTime: string): {
  duration: number;
  costEstimate: number;
  eta: string;
} => {
  const distance = getDistance(from, to);
  const config = transportModes[mode as keyof typeof transportModes];
  
  const baseHours = distance / config.speed;
  const duration = Math.round(baseHours * config.factor * 10) / 10;
  const costEstimate = Math.round(distance * config.costPerMile);
  
  // Calculate ETA
  const start = new Date(startTime);
  const eta = new Date(start.getTime() + (duration * 60 * 60 * 1000));
  
  return {
    duration,
    costEstimate,
    eta: eta.toISOString().slice(0, 16)
  };
};

// Generate shipment plan
export const generateShipmentPlan = (startLocation: string, endLocation: string): ShipmentLeg[] => {
  const legs: ShipmentLeg[] = [];
  const distance = getDistance(startLocation, endLocation);
  const midpoint = getMidpoint(startLocation, endLocation);
  
  let currentStartTime = new Date();
  currentStartTime.setHours(currentStartTime.getHours() + 1); // Start 1 hour from now
  
  if (distance < 500 || !midpoint) {
    // Two-leg route: Truck → Truck
    const leg1Details = calculateLegDetails(startLocation, endLocation, 'Truck', currentStartTime.toISOString().slice(0, 16));
    
    legs.push({
      id: `leg-${Date.now()}-1`,
      mode: 'Truck',
      startLocation,
      endLocation,
      startTime: currentStartTime.toISOString().slice(0, 16),
      eta: leg1Details.eta,
      duration: leg1Details.duration,
      costEstimate: leg1Details.costEstimate
    });
  } else {
    // Three-leg route: Truck → Rail/Air → Truck
    const useAir = distance > 1500;
    const middleMode = useAir ? 'Air' : 'Rail';
    
    // First leg: Truck to midpoint
    const leg1Details = calculateLegDetails(startLocation, midpoint, 'Truck', currentStartTime.toISOString().slice(0, 16));
    legs.push({
      id: `leg-${Date.now()}-1`,
      mode: 'Truck',
      startLocation,
      endLocation: midpoint,
      startTime: currentStartTime.toISOString().slice(0, 16),
      eta: leg1Details.eta,
      duration: leg1Details.duration,
      costEstimate: leg1Details.costEstimate
    });
    
    // Second leg: Rail/Air from midpoint to destination
    const leg2StartTime = new Date(leg1Details.eta);
    const leg2Details = calculateLegDetails(midpoint, endLocation, middleMode, leg2StartTime.toISOString().slice(0, 16));
    legs.push({
      id: `leg-${Date.now()}-2`,
      mode: middleMode as 'Truck' | 'Rail' | 'Ship' | 'Air',
      startLocation: midpoint,
      endLocation,
      startTime: leg2StartTime.toISOString().slice(0, 16),
      eta: leg2Details.eta,
      duration: leg2Details.duration,
      costEstimate: leg2Details.costEstimate
    });
  }
  
  return legs;
}; 