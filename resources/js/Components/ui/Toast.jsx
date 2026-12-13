import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { cn } from '../../lib/cn';
import { DURATION, EASE_OUT } from '../../lib/motion';

const ToastContext = createContext(null);

const TONE_STYLES = {
    success: {
        wrap: 'border-success/30 bg-surface text-foreground',
        accent: 'bg-success-soft text-success',
        Icon: CheckCircle2,
    },
    error: {
        wrap: 'border-danger/30 bg-surface text-foreground',
        accent: 'bg-danger-soft text-danger',
        Icon: AlertCircle,
    },
    warning: {
        wrap: 'border-warning/30 bg-surface text-foreground',
        accent: 'bg-warning-soft text-warning',
        Icon: AlertTriangle,
    },
    info: {
        wrap: 'border-info/30 bg-surface text-foreground',
        accent: 'bg-info-soft text-info',
        Icon: Info,
    },
};

function ToastItem({ toast, onDismiss }) {
    const [paused, setPaused] = useState(false);
    const tone = TONE_STYLES[toast.tone] ?? TONE_STYLES.info;
    const Icon = tone.Icon;

    useEffect(() => {
        if (!toast.duration || toast.duration <= 0 || paused) {
            return undefined;
        }
        const timer = window.setTimeout(() => onDismiss(toast.id), toast.duration);
        return () => window.clearTimeout(timer);
    }, [toast.id, toast.duration, paused, onDismiss]);

    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: DURATION.base, ease: EASE_OUT } }}
            exit={{ opacity: 0, y: 8, scale: 0.98, transition: { duration: DURATION.fast, ease: EASE_OUT } }}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
            className={cn(
                'pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-card border p-4 shadow-raised',
                tone.wrap,
            )}>
            <span className={cn('grid size-8 shrink-0 place-items-center rounded-control', tone.accent)} aria-hidden="true">
                <Icon className="size-4" />
            </span>
            <div className="min-w-0 flex-1 space-y-0.5">
                {toast.title && <p className="text-body-sm font-semibold text-foreground">{toast.title}</p>}
                {toast.description && <p className="text-caption text-muted-foreground">{toast.description}</p>}
            </div>
            <button
                type="button"
                onClick={() => onDismiss(toast.id)}
                aria-label="Dismiss notification"
                className="grid size-7 shrink-0 place-items-center rounded-lg text-muted-foreground transition hover:bg-surface-muted hover:text-foreground">
                <X className="size-4" aria-hidden="true" />
            </button>
        </motion.div>
    );
}

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);
    const [announcement, setAnnouncement] = useState('');
    const nextIdRef = useRef(1);

    const dismiss = useCallback((id) => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
    }, []);

    const notify = useCallback(({ title, description, tone = 'info', duration = 5000 }) => {
        const id = nextIdRef.current++;
        setToasts((prev) => [...prev, { id, title, description, tone, duration }]);

        const message = [title, description].filter(Boolean).join('. ');
        if (typeof document !== 'undefined' && typeof document.ariaNotify === 'function') {
            document.ariaNotify(message);
        } else {
            setAnnouncement('');
            window.requestAnimationFrame(() => setAnnouncement(message));
        }

        return id;
    }, []);

    return (
        <ToastContext.Provider value={{ toasts, notify, dismiss }}>
            {children}
            <ToastViewport toasts={toasts} onDismiss={dismiss} announcement={announcement} />
        </ToastContext.Provider>
    );
}

export function ToastViewport({ toasts = [], onDismiss, announcement = '' }) {
    return (
        <>
            <div className="sr-only" aria-live="polite" aria-atomic="true">
                {announcement}
            </div>
            <div
                role="region"
                aria-label="Notifications"
                className="pointer-events-none fixed right-4 bottom-4 left-4 z-50 flex flex-col items-end gap-2.5 sm:left-auto sm:w-full sm:max-w-sm">
                <AnimatePresence initial={false}>
                    {toasts.map((toast) => (
                        <ToastItem key={toast.id} toast={toast} onDismiss={onDismiss} />
                    ))}
                </AnimatePresence>
            </div>
        </>
    );
}

export function useToast() {
    const ctx = useContext(ToastContext);
    if (!ctx) {
        return {
            toasts: [],
            notify: () => null,
            dismiss: () => {},
        };
    }
    return ctx;
}
