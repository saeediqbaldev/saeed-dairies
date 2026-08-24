'use client';

import { useEffect, useRef } from 'react';

interface UseModalDismissProps {
  isOpen: boolean;
  onClose: () => void;
  disableClickOutside?: boolean;
}

export function useModalDismiss({ isOpen, onClose, disableClickOutside = false }: UseModalDismissProps) {
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    // Handle ESC key press
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.keyCode === 27) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (disableClickOutside) return;
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return { modalRef, handleBackdropClick };
}
