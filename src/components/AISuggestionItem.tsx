import React, { useState, useEffect } from 'react';
import { ShipmentLeg } from '../types';
import { getAlternateRoutePlansForLeg, AlternateRoutePlan } from '../utils/aiSuggestions';
import AlternateRoutePlanItem from './AlternateRoutePlanItem';

interface AISuggestionItemProps {
  leg: ShipmentLeg;
  index: number;
  onReplaceLeg: (legId: string, newPlan: AlternateRoutePlan) => void;
}

const AISuggestionItem: React.FC<AISuggestionItemProps> = ({ leg, index, onReplaceLeg }) => {
  const [alternatePlans, setAlternatePlans] = useState<AlternateRoutePlan[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadAlternatePlans = async () => {
      setIsLoading(true);
      try {
        const plans = await getAlternateRoutePlansForLeg(leg);
        setAlternatePlans(plans);
      } catch (error) {
        console.error('Failed to load alternate plans:', error);
        setAlternatePlans([]);
      } finally {
        setIsLoading(false);
      }
    };

    loadAlternatePlans();
  }, [leg]);

  const handleReplace = (plan: AlternateRoutePlan) => {
    onReplaceLeg(leg.id, plan);
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg border border-slate-200 p-4 mb-3">
        <div className="flex items-center space-x-3">
          <div className="w-6 h-6 bg-slate-200 rounded-full animate-pulse"></div>
          <div className="flex-1">
            <div className="h-4 bg-slate-200 rounded animate-pulse mb-2"></div>
            <div className="h-3 bg-slate-200 rounded animate-pulse w-2/3"></div>
          </div>
        </div>
      </div>
    );
  }

  if (alternatePlans.length === 0) {
    return (
      <div className="text-center py-6 text-slate-500">
        <div className="text-2xl mb-2">✅</div>
        <div className="text-sm font-medium">No alternate plans needed</div>
        <div className="text-xs">This leg is already optimized</div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {alternatePlans.map((plan) => (
        <AlternateRoutePlanItem
          key={plan.id}
          plan={plan}
          originalLeg={{
            mode: leg.mode,
            duration: leg.duration,
            costEstimate: leg.costEstimate
          }}
          onReplace={handleReplace}
        />
      ))}
    </div>
  );
};

export default AISuggestionItem; 