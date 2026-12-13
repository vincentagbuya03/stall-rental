import React, { useEffect, useId, useRef, useState } from 'react';
import { cn } from '../../lib/cn';

export function Tabs({
    tabs = [],
    value,
    defaultValue,
    onChange,
    ariaLabel = 'Sections',
    className,
    listClassName,
    panelClassName,
}) {
    const baseId = useId();
    const isControlled = value !== undefined;
    const [internalValue, setInternalValue] = useState(defaultValue ?? tabs[0]?.value ?? '');
    const activeValue = isControlled ? value : internalValue;

    const tabRefs = useRef([]);
    const panelRefs = useRef([]);

    const selectTab = (nextValue, { focus = false } = {}) => {
        if (!isControlled) {
            setInternalValue(nextValue);
        }
        onChange?.(nextValue);

        const idx = tabs.findIndex((t) => t.value === nextValue);
        const tabEl = tabRefs.current[idx];
        if (tabEl) {
            tabEl.scrollIntoView({ block: 'nearest', inline: 'nearest' });
            if (focus) {
                tabEl.focus();
            }
        }
    };

    useEffect(() => {
        const cleanups = panelRefs.current.map((panel, index) => {
            if (!panel) {
                return null;
            }
            const handler = () => {
                const target = tabs[index];
                if (target) {
                    selectTab(target.value);
                }
            };
            panel.addEventListener('beforematch', handler);
            return () => panel.removeEventListener('beforematch', handler);
        });

        return () => cleanups.forEach((fn) => fn?.());
    }, [tabs]);

    const handleKeyDown = (event, index) => {
        const count = tabs.length;
        if (count === 0) {
            return;
        }

        let nextIndex = null;
        if (event.key === 'ArrowRight') {
            nextIndex = (index + 1) % count;
        } else if (event.key === 'ArrowLeft') {
            nextIndex = (index - 1 + count) % count;
        } else if (event.key === 'Home') {
            nextIndex = 0;
        } else if (event.key === 'End') {
            nextIndex = count - 1;
        }

        if (nextIndex !== null) {
            event.preventDefault();
            selectTab(tabs[nextIndex].value, { focus: true });
        }
    };

    return (
        <div className={cn('w-full', className)}>
            <div
                role="tablist"
                aria-label={ariaLabel}
                className={cn(
                    'flex items-center gap-1 overflow-x-auto border-b border-border',
                    listClassName,
                )}>
                {tabs.map((tab, index) => {
                    const isSelected = tab.value === activeValue;
                    const tabId = `${baseId}-tab-${tab.value}`;

                    return (
                        <button
                            key={tab.value}
                            ref={(el) => {
                                tabRefs.current[index] = el;
                            }}
                            id={tabId}
                            type="button"
                            role="tab"
                            aria-selected={isSelected}
                            tabIndex={isSelected ? 0 : -1}
                            onClick={() => selectTab(tab.value)}
                            onKeyDown={(event) => handleKeyDown(event, index)}
                            className={cn(
                                'relative flex shrink-0 items-center gap-2 whitespace-nowrap px-4 py-3 text-body-sm font-semibold transition duration-150 ease-smooth',
                                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring',
                                isSelected
                                    ? 'text-primary after:absolute after:inset-x-0 after:bottom-0 after:border-b-[3px] after:border-primary after:content-[""]'
                                    : 'text-muted-foreground hover:text-foreground',
                            )}>
                            {tab.icon && <span className="inline-flex shrink-0" aria-hidden="true">{tab.icon}</span>}
                            <span>{tab.label}</span>
                            {tab.badge !== undefined && (
                                <span className="rounded-full bg-surface-muted px-2 py-0.5 text-caption text-muted-foreground">
                                    {tab.badge}
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>

            <div className="mt-4">
                {tabs.map((tab, index) => {
                    const isSelected = tab.value === activeValue;
                    const tabId = `${baseId}-tab-${tab.value}`;

                    return (
                        <div
                            key={tab.value}
                            ref={(el) => {
                                panelRefs.current[index] = el;
                            }}
                            role="tabpanel"
                            aria-labelledby={tabId}
                            tabIndex={isSelected ? 0 : undefined}
                            hidden={isSelected ? undefined : 'until-found'}>
                            <div className={cn(panelClassName)}>{tab.content}</div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
