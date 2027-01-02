import React, { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';
import { cn } from '../../lib/cn';
import { useLenisLock } from '../../lib/lenis';

const SIZES = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
};

export function Modal({
    open,
    onClose,
    title,
    description,
    size = 'md',
    closeOnBackdrop = true,
    footer,
    className,
    children,
}) {
    const dialogRef = useRef(null);
    const titleId = useId();
    const descId = useId();

    useLenisLock(Boolean(open));

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) {
            return;
        }

        if (open) {
            if (!dialog.open) {
                dialog.showModal();
            }
        } else if (dialog.open) {
            dialog.close();
        }
    }, [open]);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) {
            return undefined;
        }

        const handleClose = () => {
            dialog.returnValue = '';
            onClose?.();
        };

        const handleCancel = (event) => {
            if (!closeOnBackdrop) {
                event.preventDefault();
            }
        };

        dialog.addEventListener('close', handleClose);
        dialog.addEventListener('cancel', handleCancel);

        /* Fallback light-dismiss for browsers without native closedby support (e.g. Safari) */
        const needsFallback = closeOnBackdrop && !('closedBy' in HTMLDialogElement.prototype);
        let pressedOutside = false;

        const isOutside = (event) => {
            const rect = dialog.getBoundingClientRect();
            return (
                event.clientX < rect.left ||
                event.clientX > rect.right ||
                event.clientY < rect.top ||
                event.clientY > rect.bottom
            );
        };

        const onPointerDown = (event) => {
            pressedOutside = isOutside(event);
        };

        const onPointerUp = (event) => {
            if (pressedOutside && isOutside(event) && dialog.open) {
                dialog.close();
            }
            pressedOutside = false;
        };

        if (needsFallback) {
            dialog.addEventListener('pointerdown', onPointerDown);
            dialog.addEventListener('pointerup', onPointerUp);
        }

        return () => {
            dialog.removeEventListener('close', handleClose);
            dialog.removeEventListener('cancel', handleCancel);
            if (needsFallback) {
                dialog.removeEventListener('pointerdown', onPointerDown);
                dialog.removeEventListener('pointerup', onPointerUp);
            }
        };
    }, [closeOnBackdrop, onClose]);

    const closedbyProp = closeOnBackdrop ? { closedby: 'any' } : { closedby: 'closerequest' };

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby={title ? titleId : undefined}
            aria-describedby={description ? descId : undefined}
            {...closedbyProp}
            className={cn(
                'm-auto w-[calc(100%-2rem)] rounded-panel border border-border bg-surface p-0 text-foreground shadow-overlay',
                SIZES[size] ?? SIZES.md,
                className,
            )}>
            <div className="flex max-h-[85dvh] flex-col">
                {(title || description) && (
                    <div className="flex items-start justify-between gap-4 border-b border-border px-6 py-5">
                        <div>
                            {title && (
                                <h1 id={titleId} className="font-display text-h3 text-foreground">
                                    {title}
                                </h1>
                            )}
                            {description && (
                                <p id={descId} className="mt-1 text-body-sm text-muted-foreground">
                                    {description}
                                </p>
                            )}
                        </div>
                        <button
                            type="button"
                            onClick={() => dialogRef.current?.close()}
                            aria-label="Close dialog"
                            className="grid size-9 shrink-0 place-items-center rounded-control text-muted-foreground transition hover:bg-surface-muted hover:text-foreground">
                            <X className="size-4" aria-hidden="true" />
                        </button>
                    </div>
                )}

                <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>

                {footer && (
                    <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-border bg-surface-muted/50 px-6 py-4">
                        {footer}
                    </div>
                )}
            </div>
        </dialog>
    );
}
