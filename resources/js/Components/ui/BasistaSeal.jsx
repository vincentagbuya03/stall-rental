import React from 'react';
import { cn } from '../../lib/cn';

const SIZES = {
    xs: 'size-7',
    sm: 'size-9',
    md: 'size-11',
    lg: 'size-14',
    xl: 'size-24',
};

export function BasistaSeal({
    size = 'md',
    className,
    alt = 'Official Seal of the Municipality of Basista, Pangasinan',
}) {
    return (
        <span
            className={cn(
                'inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-white p-0.5 ring-2 ring-palengke-yellow/80 shadow-soft',
                SIZES[size] ?? SIZES.md,
                className,
            )}>
            <img
                src="/images/basista-seal.png"
                alt={alt}
                className="size-full object-contain"
            />
        </span>
    );
}
