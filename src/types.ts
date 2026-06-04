export interface ShipmentLeg {
  id: string;
  mode: 'Truck' | 'Rail' | 'Ship' | 'Air';
  startLocation: string;
  endLocation: string;
  startTime: string; // datetime when shipment will start
  eta: string; // datetime when shipment will arrive
  duration: number; // travel time in hours
  costEstimate: number;
} 