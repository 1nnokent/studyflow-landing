import { useEffect, useId, useRef, type ReactNode } from 'react';

import { Icon } from './Icon';

interface DialogProps {
  title: string;
  children: ReactNode;
  onClose: () => void;
  open?: boolean;
  className?: string;
}

export function Dialog({ title, children, onClose, open = true, className = '' }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    if (open && !ref.current?.open) {
      ref.current?.showModal();
    } else if (!open) {
      ref.current?.close();
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={`dialog ${className}`}
      aria-labelledby={id}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="dialog-content">
        <div className="dialog-header">
          <h2 id={id}>{title}</h2>
          <button className="icon-button" aria-label="Закрыть окно" onClick={onClose} type="button">
            <Icon name="close" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
