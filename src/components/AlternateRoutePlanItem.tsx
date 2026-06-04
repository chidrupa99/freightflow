import React, { useState } from 'react';
import { AlternateRoutePlan } from '../utils/aiSuggestions';

interface AlternateRoutePlanItemProps {
  plan: AlternateRoutePlan;
  originalLeg: {
    mode: string;
    duration: number;
    costEstimate: number;
  };
  onReplace: (plan: AlternateRoutePlan) => void;
}

const AlternateRoutePlanItem: React.FC<AlternateRoutePlanItemProps> = ({
  plan,
  originalLeg,
  onReplace
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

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

  const getCostDifference = () => {
    const difference = plan.costEstimate - originalLeg.costEstimate;
    if (difference < 0) {
      return { text: `Save $${Math.abs(difference)}`, color: 'text-green-600' };
    } else if (difference > 0) {
      return { text: `+$${difference}`, color: 'text-red-600' };
    } else {
      return { text: 'No change', color: 'text-slate-500' };
    }
  };

  const getDurationDifference = () => {
    const difference = plan.duration - originalLeg.duration;
    if (difference < 0) {
      return { text: `Faster by ${Math.abs(Math.round(difference))}h`, color: 'text-green-600' };
    } else if (difference > 0) {
      return { text: `Slower by ${Math.round(difference)}h`, color: 'text-red-600' };
    } else {
      return { text: 'No change', color: 'text-slate-500' };
    }
  };

  const costDiff = getCostDifference();
  const durationDiff = getDurationDifference();

  return (
    <div className="bg-white rounded-lg border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
      {/* Header */}
      <div 
        className="p-4 cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div>
              <div className="font-medium text-slate-800">{plan.description}</div>
              <div className="text-sm text-slate-500">
                {plan.splitLegs && plan.splitLegs.length > 1 
                  ? `${plan.splitLegs[0].mode} → ${plan.splitLegs[1].mode}`
                  : `${plan.mode} transport`
                }
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <div className="text-right">
              <div className={`text-sm font-medium ${costDiff.color}`}>{costDiff.text}</div>
              <div className={`text-xs ${durationDiff.color}`}>{durationDiff.text}</div>
            </div>
            <button className="text-slate-400 hover:text-slate-600">
              {isExpanded ? '▼' : '▶'}
            </button>
          </div>
        </div>
      </div>

      {/* Expanded Content */}
      {isExpanded && (
        <div className="px-4 pb-4 border-t border-slate-100">
          {/* Route Details */}
          <div className="mt-3 mb-4">
            <div className="text-sm text-slate-600 mb-2">Route Details</div>
            <div className="bg-slate-50 rounded-lg p-3">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">{plan.startLocation}</span>
                <span className="text-slate-400">→</span>
                <span className="font-medium">{plan.endLocation}</span>
              </div>
            </div>
          </div>

          {/* Comparison */}
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <div className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">Duration</div>
              <div className="text-sm">
                <span className="font-medium">{formatDuration(plan.duration)}</span>
                <span className={`ml-2 text-xs ${durationDiff.color}`}>
                  ({durationDiff.text})
                </span>
              </div>
            </div>
            <div>
              <div className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">Cost</div>
              <div className="text-sm">
                <span className="font-medium">${plan.costEstimate.toLocaleString()}</span>
                <span className={`ml-2 text-xs ${costDiff.color}`}>
                  ({costDiff.text})
                </span>
              </div>
            </div>
          </div>

          {/* Benefits and Tradeoffs */}
          <div className="grid grid-cols-2 gap-4 mb-4">
            {plan.benefits.length > 0 && (
              <div>
                <div className="text-xs font-medium text-green-600 uppercase tracking-wide mb-2">Benefits</div>
                <ul className="space-y-1">
                  {plan.benefits.map((benefit: string, index: number) => (
                    <li key={index} className="text-xs text-green-700 flex items-start">
                      <span className="mr-1 mt-0.5">✓</span>
                      {benefit}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {plan.tradeoffs.length > 0 && (
              <div>
                <div className="text-xs font-medium text-orange-600 uppercase tracking-wide mb-2">Tradeoffs</div>
                <ul className="space-y-1">
                  {plan.tradeoffs.map((tradeoff: string, index: number) => (
                    <li key={index} className="text-xs text-orange-700 flex items-start">
                      <span className="mr-1 mt-0.5">⚠</span>
                      {tradeoff}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Replace Button */}
          <button
            onClick={() => onReplace(plan)}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-2 px-4 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 font-medium text-sm"
          >
            Replace Current Leg
          </button>
        </div>
      )}
    </div>
  );
};

export default AlternateRoutePlanItem; 