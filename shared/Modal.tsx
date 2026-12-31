import { useEffect, useId, useRef, type ReactNode } from 'react';
import { Icon } from './Icon';
import { t, useLanguage } from './i18n';

interface ModalProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  /** Leaves out the "Got it" button, for content with buttons of its own. */
  bare?: boolean;
}

export function Modal({ open, title, onClose, children, bare }: ModalProps) {
  useLanguage();
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      onClose();
    };
    dialog.addEventListener('close', handleClose);

    // Fallback light-dismiss for browsers without native closedby="any" (e.g. Safari)
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const isOutside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      const onDown = (e: PointerEvent) => {
        pressedOutside = isOutside(e);
      };
      const onUp = (e: PointerEvent) => {
        if (pressedOutside && isOutside(e)) dialog.close();
      };
      dialog.addEventListener('pointerdown', onDown);
      dialog.addEventListener('pointerup', onUp);
      return () => {
        dialog.removeEventListener('close', handleClose);
        dialog.removeEventListener('pointerdown', onDown);
        dialog.removeEventListener('pointerup', onUp);
      };
    }

    return () => dialog.removeEventListener('close', handleClose);
  }, [onClose]);

  return (
    <dialog
      ref={ref}
      className="game-dialog"
      aria-labelledby={titleId}
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <div className="game-dialog-inner">
        <div className="game-dialog-header">
          <h1 id={titleId}>{title}</h1>
          <form method="dialog">
            <button type="submit" className="icon-btn" aria-label={t('modal.close')}>
              <Icon name="close" size={16} />
            </button>
          </form>
        </div>
        <div className="game-dialog-body">{children}</div>
        {!bare && (
          <div className="game-dialog-footer">
            <form method="dialog">
              <button type="submit" className="btn-primary" autoFocus>
                {t('modal.gotIt')}
              </button>
            </form>
          </div>
        )}
      </div>
    </dialog>
  );
}
