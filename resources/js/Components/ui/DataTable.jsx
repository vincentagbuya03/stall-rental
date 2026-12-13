import React, { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown, Inbox } from 'lucide-react';
import { cn } from '../../lib/cn';

export function DataTable({
    columns = [],
    data = [],
    keyField = 'id',
    caption,
    loading = false,
    skeletonRows = 5,
    emptyTitle = 'No records found',
    emptyDescription = 'There are no items to display yet.',
    emptyAction,
    onRowClick,
    className,
}) {
    const [sort, setSort] = useState({ key: null, direction: 'asc' });

    const toggleSort = (key) => {
        setSort((prev) => {
            if (prev.key !== key) {
                return { key, direction: 'asc' };
            }
            if (prev.direction === 'asc') {
                return { key, direction: 'desc' };
            }
            return { key: null, direction: 'asc' };
        });
    };

    const sortedData = useMemo(() => {
        if (!sort.key) {
            return data;
        }
        const col = columns.find((c) => c.key === sort.key);
        const factor = sort.direction === 'asc' ? 1 : -1;

        return [...data].sort((a, b) => {
            const valA = col?.sortValue ? col.sortValue(a) : a?.[sort.key];
            const valB = col?.sortValue ? col.sortValue(b) : b?.[sort.key];

            if (valA == null && valB == null) {
                return 0;
            }
            if (valA == null) {
                return 1;
            }
            if (valB == null) {
                return -1;
            }
            if (typeof valA === 'number' && typeof valB === 'number') {
                return (valA - valB) * factor;
            }
            return String(valA).localeCompare(String(valB), undefined, { numeric: true }) * factor;
        });
    }, [data, columns, sort]);

    if (!loading && data.length === 0) {
        return (
            <div
                className={cn(
                    'flex flex-col items-center justify-center rounded-card border border-dashed border-border-strong bg-surface px-6 py-12 text-center',
                    className,
                )}>
                <span className="grid size-12 place-items-center rounded-card bg-surface-muted text-muted-foreground" aria-hidden="true">
                    <Inbox className="size-6" />
                </span>
                <h3 className="mt-4 font-display text-h4 text-foreground">{emptyTitle}</h3>
                <p className="mt-1 max-w-sm text-body-sm text-muted-foreground">{emptyDescription}</p>
                {emptyAction && <div className="mt-5">{emptyAction}</div>}
            </div>
        );
    }

    return (
        <div
            tabIndex={0}
            role="region"
            aria-label={caption || 'Data table'}
            className={cn(
                'overflow-x-auto rounded-card border border-border bg-surface shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                className,
            )}>
            <table className="w-full border-collapse text-left text-body-sm">
                {caption && <caption className="sr-only">{caption}</caption>}
                <thead className="sticky top-0 z-10 border-b border-border bg-surface-muted/85 backdrop-blur-sm">
                    <tr>
                        {columns.map((col) => {
                            const isSorted = sort.key === col.key;
                            const ariaSort = col.sortable
                                ? isSorted
                                    ? sort.direction === 'asc'
                                        ? 'ascending'
                                        : 'descending'
                                    : 'none'
                                : undefined;

                            return (
                                <th
                                    key={col.key}
                                    scope="col"
                                    aria-sort={ariaSort}
                                    className={cn(
                                        'px-4 py-3.5 text-caption font-semibold uppercase tracking-wider text-muted-foreground whitespace-nowrap',
                                        col.align === 'right' && 'text-right',
                                        col.align === 'center' && 'text-center',
                                        col.headerClassName,
                                    )}>
                                    {col.sortable ? (
                                        <button
                                            type="button"
                                            onClick={() => toggleSort(col.key)}
                                            className="inline-flex items-center gap-1.5 rounded hover:text-foreground">
                                            <span>{col.label}</span>
                                            {isSorted ? (
                                                sort.direction === 'asc' ? (
                                                    <ArrowUp className="size-3.5 text-primary" aria-hidden="true" />
                                                ) : (
                                                    <ArrowDown className="size-3.5 text-primary" aria-hidden="true" />
                                                )
                                            ) : (
                                                <ArrowUpDown className="size-3.5 opacity-45" aria-hidden="true" />
                                            )}
                                        </button>
                                    ) : (
                                        col.label
                                    )}
                                </th>
                            );
                        })}
                    </tr>
                </thead>
                <tbody className="divide-y divide-border">
                    {loading
                        ? Array.from({ length: skeletonRows }, (_, rowIndex) => (
                              <tr key={`skeleton-${rowIndex}`} aria-hidden="true">
                                  {columns.map((col) => (
                                      <td key={col.key} className="px-4 py-3.5">
                                          <div className="skeleton h-4 w-full max-w-[10rem]" />
                                      </td>
                                  ))}
                              </tr>
                          ))
                        : sortedData.map((row, rowIndex) => (
                              <tr
                                  key={row?.[keyField] ?? rowIndex}
                                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                                  className={cn(
                                      'transition-colors duration-150 hover:bg-surface-muted/55',
                                      onRowClick && 'cursor-pointer',
                                  )}>
                                  {columns.map((col, colIndex) => {
                                      const cellContent = col.render ? col.render(row) : row?.[col.key];
                                      const CellTag = colIndex === 0 ? 'th' : 'td';

                                      return (
                                          <CellTag
                                              key={col.key}
                                              scope={colIndex === 0 ? 'row' : undefined}
                                              className={cn(
                                                  'px-4 py-3.5 align-middle font-normal text-foreground',
                                                  colIndex === 0 && 'font-semibold',
                                                  col.align === 'right' && 'text-right',
                                                  col.align === 'center' && 'text-center',
                                                  col.cellClassName,
                                              )}>
                                              {cellContent}
                                          </CellTag>
                                      );
                                  })}
                              </tr>
                          ))}
                </tbody>
            </table>
        </div>
    );
}
