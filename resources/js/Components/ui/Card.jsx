import React from 'react';
import { cn } from '../../lib/cn';

const PADDINGS = {
    none: '',
    sm: 'p-4',
    md: 'p-card',
    lg: 'p-6 sm:p-8',
};

export function Card({
    as: Tag = 'article',
    interactive = false,
    padding = 'none',
    className,
    children,
    ...props
}) {
    return (
        <Tag
            className={cn(
                'rounded-card border border-border bg-surface text-foreground shadow-card transition duration-200 ease-smooth',
                interactive && 'hover:-translate-y-0.5 hover:border-border-strong hover:shadow-card-hover',
                PADDINGS[padding] ?? '',
                className,
            )}
            {...props}>
            {children}
        </Tag>
    );
}

export function CardHeader({ className, children, ...props }) {
    return (
        <div className={cn('flex flex-col gap-1 p-card pb-0', className)} {...props}>
            {children}
        </div>
    );
}

export function CardTitle({ as: Tag = 'h3', className, children, ...props }) {
    return (
        <Tag className={cn('font-display text-h4 text-foreground', className)} {...props}>
            {children}
        </Tag>
    );
}

export function CardDescription({ className, children, ...props }) {
    return (
        <p className={cn('text-body-sm text-muted-foreground', className)} {...props}>
            {children}
        </p>
    );
}

export function CardContent({ className, children, ...props }) {
    return (
        <div className={cn('p-card', className)} {...props}>
            {children}
        </div>
    );
}

export function CardFooter({ className, children, ...props }) {
    return (
        <div className={cn('flex items-center justify-between gap-3 border-t border-border px-card py-4', className)} {...props}>
            {children}
        </div>
    );
}
