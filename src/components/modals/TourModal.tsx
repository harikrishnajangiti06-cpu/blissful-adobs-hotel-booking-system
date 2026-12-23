import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { SuiteThemeId, TourMode } from '../../types';
import { RoomViewport3D } from '../three/RoomViewport3D';

interface TourModalProps {
  open: boolean;
  onClose: () => void;
  suiteName: string;
  hotelName: string;
  theme: SuiteThemeId;
  mode: TourMode;
  onBookClick?: () => void;
}

export const TourModal: React.FC<TourModalProps> = ({
  open,
  onClose,
  suiteName,
  hotelName,
  theme,
  mode,
  onBookClick,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#0D1B2A] p-4 sm:p-6">
      <div className="flex items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div className="min-w-0">
          <p className="text-xs text-[#C5A265]">{hotelName}</p>
          <h2 className="font-display text-2xl sm:text-3xl text-[#F8F6F1] truncate">{suiteName}</h2>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          {onBookClick && (
            <button
              onClick={() => {
                onClose();
                onBookClick();
              }}
              className="px-4 py-2 rounded-lg bg-[#C5A265] hover:bg-[#9F7D41] text-[#0D1B2A] hover:text-[#F8F6F1] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              Reserve Suite
            </button>
          )}
          <button
            onClick={onClose}
            aria-label="Close 3D viewer"
            className="p-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-[#F8F6F1] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="flex-1 min-h-0 mt-4">
        <RoomViewport3D
          initialTheme={theme}
          initialMode={mode}
          suiteLabel={suiteName}
          heightClass="h-full min-h-[420px]"
        />
      </div>
    </div>
  );
};
