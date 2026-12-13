import React, { useId } from 'react';
import { cn } from '../../lib/cn';

export const inputBaseClass = cn(
    'block min-h-11 w-full rounded-control border border-border-strong bg-surface px-3.5 py-2.5 text-body-sm text-foreground',
    'placeholder:text-muted-foreground/75 transition duration-150 ease-smooth',
    'hover:border-foreground/30 focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/25',
    'disabled:cursor-not-allowed disabled:bg-surface-muted disabled:opacity-65',
    'aria-[invalid=true]:border-danger aria-[invalid=true]:focus:ring-danger/25',
);

export const Input = React.forwardRef(function Input(
    {
        id,
        label,
        hint,
        error,
        required = false,
        leftIcon,
        rightIcon,
        className,
        wrapperClassName,
        ...props
    },
    ref,
) {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const hintId = hint ? `${inputId}-hint` : undefined;
    const errorId = error ? `${inputId}-error` : undefined;
    const describedBy = [errorId, !error ? hintId : null].filter(Boolean).join(' ') || undefined;

    return (
        <div className={cn('w-full', wrapperClassName)}>
            {label && (
                <label htmlFor={inputId} className="mb-1.5 block text-body-sm font-semibold text-foreground">
                    {label}
                    {required && (
                        <span className="ml-0.5 text-danger" aria-hidden="true">
                            *
                        </span>
                    )}
                </label>
            )}
            <div className="relative">
                {leftIcon && (
                    <span
                        className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-muted-foreground"
                        aria-hidden="true">
                        {leftIcon}
                    </span>
                )}
                <input
                    ref={ref}
                    id={inputId}
                    required={required}
                    aria-invalid={error ? 'true' : undefined}
                    aria-describedby={describedBy}
                    className={cn(
                        inputBaseClass,
                        leftIcon && 'pl-10',
                        rightIcon && 'pr-10',
                        className,
                    )}
                    {...props}
                />
                {rightIcon && (
                    <span className="absolute inset-y-0 right-0 flex items-center pr-3 text-muted-foreground">
                        {rightIcon}
                    </span>
                )}
            </div>
            {hint && !error && (
                <p id={hintId} className="mt-1.5 text-caption text-muted-foreground">
                    {hint}
                </p>
            )}
            {error && (
                <p id={errorId} className="mt-1.5 text-caption font-medium text-danger" role="alert">
                    {error}
                </p>
            )}
        </div>
    );
});
