import React, { useId } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../../lib/cn';
import { inputBaseClass } from './Input';

export const Select = React.forwardRef(function Select(
    {
        id,
        label,
        hint,
        error,
        required = false,
        placeholder,
        options = [],
        className,
        wrapperClassName,
        children,
        ...props
    },
    ref,
) {
    const generatedId = useId();
    const selectId = id ?? generatedId;
    const hintId = hint ? `${selectId}-hint` : undefined;
    const errorId = error ? `${selectId}-error` : undefined;
    const describedBy = [errorId, !error ? hintId : null].filter(Boolean).join(' ') || undefined;

    return (
        <div className={cn('w-full', wrapperClassName)}>
            {label && (
                <label htmlFor={selectId} className="mb-1.5 block text-body-sm font-semibold text-foreground">
                    {label}
                    {required && (
                        <span className="ml-0.5 text-danger" aria-hidden="true">
                            *
                        </span>
                    )}
                </label>
            )}
            <div className="relative">
                <select
                    ref={ref}
                    id={selectId}
                    required={required}
                    aria-invalid={error ? 'true' : undefined}
                    aria-describedby={describedBy}
                    className={cn(inputBaseClass, 'appearance-none pr-10', className)}
                    {...props}>
                    {placeholder && (
                        <option value="" disabled={required}>
                            {placeholder}
                        </option>
                    )}
                    {options.length > 0
                        ? options.map((opt) => (
                              <option key={opt.value} value={opt.value} disabled={opt.disabled}>
                                  {opt.label}
                              </option>
                          ))
                        : children}
                </select>
                <ChevronDown
                    className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden="true"
                />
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
