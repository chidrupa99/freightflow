import React from 'react';

interface DeleteConfirmationModalProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  currentLeg: {
    startLocation: string;
    endLocation: string;
  };
  previousLeg: {
    endLocation: string;
  };
  nextLeg: {
    endLocation: string;
  };
}

const DeleteConfirmationModal: React.FC<DeleteConfirmationModalProps> = ({
  isOpen,
  onConfirm,
  onCancel,
  currentLeg,
  previousLeg,
  nextLeg
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full mx-4 p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center">
            <span className="text-red-600 text-lg">⚠️</span>
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-800">Delete Leg</h3>
            <p className="text-sm text-slate-500">This will affect your route connection</p>
          </div>
        </div>

        <div className="mb-6">
          <p className="text-slate-700 mb-4">
            You're about to delete the leg from <strong>{currentLeg.startLocation}</strong> to <strong>{currentLeg.endLocation}</strong>.
          </p>
          
          <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
            <div className="text-sm text-slate-600 mb-2">This will automatically connect:</div>
            <div className="flex items-center space-x-2 text-sm">
              <span className="font-medium text-slate-800">{previousLeg.endLocation}</span>
              <span className="text-slate-400">→</span>
              <span className="font-medium text-slate-800">{nextLeg.endLocation}</span>
            </div>
          </div>
        </div>

        <div className="flex space-x-3">
          <button
            onClick={onCancel}
            className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors font-medium"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
          >
            Delete & Connect
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteConfirmationModal; 