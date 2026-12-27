import { useLayoutEffect, useRef, type ReactNode } from 'react';

interface ModalDialogProps {
  children: ReactNode;
  className: string;
  labelledBy: string;
  closeOnBackdrop?: boolean;
  onClose: () => void;
}

export function ModalDialog({ children, className, labelledBy, closeOnBackdrop, onClose }: ModalDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={labelledBy}
      className={className}
      onCancel={event => {
        event.preventDefault();
        onClose();
      }}
      onClick={event => {
        if (!closeOnBackdrop || event.target !== event.currentTarget) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right ||
            event.clientY < bounds.top || event.clientY > bounds.bottom) onClose();
      }}
    >
      {children}
    </dialog>
  );
}
