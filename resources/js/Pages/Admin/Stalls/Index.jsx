import React, { useState } from 'react';
import { Link, router } from '@inertiajs/react';
import { Map, Pencil, Plus, Search, Table2, Trash2 } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import MarketFloorPlan2D from '../../../Components/MarketFloorPlan2D';
import { Badge, Button, Card, DataTable, Input, Modal, Select } from '../../../Components/ui';
import { cn } from '../../../lib/cn';
import { peso, sectionCategory, stallStatus } from '../../../lib/status';

export default function AdminStallsIndex({ stalls, mapStalls = [], sections = [], sectionId = '', status = '', search = '' }) {
    const [viewMode, setViewMode] = useState('table');
    const [selectedMapStall, setSelectedMapStall] = useState(null);
    const [savingLayout, setSavingLayout] = useState(false);
    const [filters, setFilters] = useState({
        search: search || '',
        section_id: sectionId || '',
        status: status || '',
    });
    const [loading, setLoading] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const floorPlanStalls = mapStalls.length > 0 ? mapStalls : stalls?.data ?? [];
    const hasActiveFilter = Boolean(sectionId || status || search);
    const matchingIds = hasActiveFilter ? new Set((stalls?.data ?? []).map((s) => s.id)) : null;

    const handleSaveLayout = (positions, onSuccessCallback) => {
        setSavingLayout(true);
        router.patch(
            '/admin/stalls/layout',
            { positions },
            {
                preserveScroll: true,
                onSuccess: () => onSuccessCallback?.(),
                onFinish: () => setSavingLayout(false),
            },
        );
    };

    const handleFilter = (event) => {
        event.preventDefault();
        router.get('/admin/stalls', filters, {
            preserveState: true,
            replace: true,
            onStart: () => setLoading(true),
            onFinish: () => setLoading(false),
        });
    };

    const handleReset = () => {
        setFilters({ search: '', section_id: '', status: '' });
        router.get('/admin/stalls', {}, {
            preserveState: true,
            replace: true,
            onStart: () => setLoading(true),
            onFinish: () => setLoading(false),
        });
    };

    const confirmDelete = () => {
        if (!deleteTarget) {
            return;
        }
        setDeleting(true);
        router.delete(`/admin/stalls/${deleteTarget.id}`, {
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    const columns = [
        {
            key: 'stall_number',
            label: 'Stall #',
            sortable: true,
            render: (row) => <span className="font-mono text-body-sm font-bold text-foreground">{row.stall_number}</span>,
        },
        {
            key: 'section',
            label: 'Section',
            render: (row) => {
                const cat = sectionCategory(row.section);
                return (
                    <Badge tone={cat.tone} dot>
                        {row.section?.name ?? '—'}
                    </Badge>
                );
            },
        },
        {
            key: 'size_sqm',
            label: 'Area',
            align: 'center',
            sortable: true,
            render: (row) => <span className="tabular-nums">{row.size_sqm} m²</span>,
        },
        {
            key: 'monthly_rate',
            label: 'Monthly Rate',
            align: 'right',
            sortable: true,
            render: (row) => <span className="font-bold tabular-nums text-primary">{peso(row.monthly_rate)}</span>,
        },
        {
            key: 'current_vendor',
            label: 'Current Tenant',
            render: (row) =>
                row.current_vendor ? (
                    <div>
                        <div className="font-semibold text-foreground">{row.current_vendor.name}</div>
                        <div className="text-caption text-muted-foreground">{row.current_vendor.business_name}</div>
                    </div>
                ) : (
                    <span className="text-caption italic text-muted-foreground">Unassigned</span>
                ),
        },
        {
            key: 'status',
            label: 'Status',
            align: 'center',
            sortable: true,
            render: (row) => {
                const meta = stallStatus(row.status);
                return (
                    <Badge tone={meta.tone} dot={meta.dot}>
                        {meta.label}
                    </Badge>
                );
            },
        },
        {
            key: 'actions',
            label: 'Actions',
            align: 'right',
            render: (row) => (
                <div className="inline-flex items-center gap-1.5">
                    <Button href={`/admin/stalls/${row.id}/edit`} variant="outline" size="xs" leftIcon={<Pencil className="size-3.5" />}>
                        Edit
                    </Button>
                    <Button
                        type="button"
                        variant="ghost"
                        size="xs"
                        disabled={row.status === 'occupied'}
                        onClick={() => setDeleteTarget(row)}
                        className="text-danger hover:bg-danger-soft"
                        title={row.status === 'occupied' ? 'Terminate lease before deleting' : 'Delete stall'}>
                        <Trash2 className="size-3.5" aria-hidden="true" />
                    </Button>
                </div>
            ),
        },
    ];

    return (
        <AdminLayout
            title="Stall Inventory & Map"
            description="Add, update, and manage all registered market stalls across Basista Public Market."
            breadcrumbs={[{ label: 'Admin', href: '/admin/dashboard' }, { label: 'Stall Inventory' }]}
            headerActions={
                <div className="flex flex-wrap items-center gap-2">
                    <div
                        className="inline-flex rounded-control border border-border bg-surface-muted p-1"
                        role="tablist"
                        aria-label="Stall inventory view mode">
                        <button
                            type="button"
                            role="tab"
                            aria-selected={viewMode === 'table'}
                            onClick={() => setViewMode('table')}
                            className={cn(
                                'inline-flex items-center gap-1.5 rounded-[7px] px-3 py-1.5 text-caption font-semibold transition',
                                viewMode === 'table'
                                    ? 'bg-surface text-foreground shadow-soft'
                                    : 'text-muted-foreground hover:text-foreground',
                            )}>
                            <Table2 className="size-3.5" aria-hidden="true" />
                            Table
                        </button>
                        <button
                            type="button"
                            role="tab"
                            aria-selected={viewMode === 'map'}
                            onClick={() => setViewMode('map')}
                            className={cn(
                                'inline-flex items-center gap-1.5 rounded-[7px] px-3 py-1.5 text-caption font-semibold transition',
                                viewMode === 'map'
                                    ? 'bg-surface text-foreground shadow-soft'
                                    : 'text-muted-foreground hover:text-foreground',
                            )}>
                            <Map className="size-3.5" aria-hidden="true" />
                            2D Floor Plan
                        </button>
                    </div>
                    <Button href="/admin/stalls/create" variant="primary" size="sm" leftIcon={<Plus className="size-4" />}>
                        Add New Stall
                    </Button>
                </div>
            }>
            <Card padding="md">
                <form onSubmit={handleFilter} className="grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <Input
                        label="Search stall"
                        type="search"
                        value={filters.search}
                        onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                        placeholder="e.g. WET-M01"
                        leftIcon={<Search className="size-4" />}
                    />
                    <Select
                        label="Market section"
                        value={filters.section_id}
                        onChange={(e) => setFilters({ ...filters, section_id: e.target.value })}
                        placeholder="All sections"
                        options={sections.map((s) => ({ value: String(s.id), label: `${s.name} (${s.code})` }))}
                    />
                    <Select
                        label="Status"
                        value={filters.status}
                        onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                        placeholder="All statuses"
                        options={[
                            { value: 'available', label: 'Available' },
                            { value: 'occupied', label: 'Occupied' },
                            { value: 'under_maintenance', label: 'Under maintenance' },
                            { value: 'reserved', label: 'Reserved' },
                        ]}
                    />
                    <div className="flex gap-2">
                        <Button type="submit" variant="primary" className="flex-1">
                            Filter
                        </Button>
                        <Button type="button" variant="outline" onClick={handleReset}>
                            Reset
                        </Button>
                    </div>
                </form>
            </Card>

            {viewMode === 'map' ? (
                <MarketFloorPlan2D
                    stalls={floorPlanStalls}
                    matchingIds={matchingIds}
                    selectedStallId={selectedMapStall?.id ?? null}
                    onSelectStall={setSelectedMapStall}
                    editable
                    savingLayout={savingLayout}
                    onSaveLayout={handleSaveLayout}
                />
            ) : (
                <>
                    <DataTable
                        caption="Registered Basista market stalls"
                        columns={columns}
                        data={stalls?.data ?? []}
                        loading={loading}
                        skeletonRows={6}
                        emptyTitle="No stalls found"
                        emptyDescription="Try adjusting your search or filters, or add a new stall."
                        emptyAction={
                            <Button href="/admin/stalls/create" variant="primary" size="sm">
                                Add New Stall
                            </Button>
                        }
                    />

                    {stalls?.links && stalls.links.length > 3 && (
                        <nav className="flex flex-wrap items-center justify-center gap-1.5" aria-label="Pagination">
                            {stalls.links.map((link, index) => (
                                <Link
                                    key={index}
                                    href={link.url || '#'}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                    aria-current={link.active ? 'page' : undefined}
                                    className={cn(
                                        'rounded-control border px-3.5 py-2 text-body-sm font-semibold transition',
                                        link.active
                                            ? 'border-primary-700 bg-primary-700 text-white shadow-soft'
                                            : !link.url
                                              ? 'pointer-events-none border-border opacity-40'
                                              : 'border-border bg-surface text-foreground hover:bg-surface-muted',
                                    )}
                                />
                            ))}
                        </nav>
                    )}
                </>
            )}

            <Modal
                open={Boolean(selectedMapStall)}
                onClose={() => setSelectedMapStall(null)}
                title={selectedMapStall ? `Stall ${selectedMapStall.stall_number}` : ''}
                description={selectedMapStall?.section?.name ?? ''}
                footer={
                    selectedMapStall && (
                        <>
                            <Button variant="outline" onClick={() => setSelectedMapStall(null)}>
                                Close
                            </Button>
                            <Button
                                href={`/admin/stalls/${selectedMapStall.id}/edit`}
                                variant="primary"
                                leftIcon={<Pencil className="size-3.5" />}>
                                Edit Stall
                            </Button>
                        </>
                    )
                }>
                {selectedMapStall && (
                    <div className="space-y-3 text-body-sm">
                        <div className="flex items-center justify-between rounded-control bg-surface-muted px-3.5 py-2.5">
                            <span className="text-muted-foreground">Status</span>
                            <Badge tone={stallStatus(selectedMapStall.status).tone} dot>
                                {stallStatus(selectedMapStall.status).label}
                            </Badge>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="rounded-control border border-border p-3">
                                <p className="text-caption text-muted-foreground">Monthly Rate</p>
                                <p className="mt-0.5 font-bold text-primary">{peso(selectedMapStall.monthly_rate)}</p>
                            </div>
                            <div className="rounded-control border border-border p-3">
                                <p className="text-caption text-muted-foreground">Floor Area</p>
                                <p className="mt-0.5 font-bold text-foreground">{selectedMapStall.size_sqm} m²</p>
                            </div>
                        </div>
                        <div className="rounded-control border border-border p-3">
                            <p className="text-caption text-muted-foreground">Current Tenant</p>
                            <p className="mt-0.5 font-semibold text-foreground">
                                {selectedMapStall.current_vendor
                                    ? `${selectedMapStall.current_vendor.name}${selectedMapStall.current_vendor.business_name ? ` (${selectedMapStall.current_vendor.business_name})` : ''}`
                                    : 'Unassigned'}
                            </p>
                        </div>
                        {selectedMapStall.location_notes && (
                            <p className="text-caption italic text-muted-foreground">{selectedMapStall.location_notes}</p>
                        )}
                    </div>
                )}
            </Modal>

            <Modal
                open={Boolean(deleteTarget)}
                onClose={() => setDeleteTarget(null)}
                title="Delete Market Stall"
                description={deleteTarget ? `Stall ${deleteTarget.stall_number} · ${deleteTarget.section?.name}` : ''}
                footer={
                    <>
                        <Button variant="outline" onClick={() => setDeleteTarget(null)}>
                            Cancel
                        </Button>
                        <Button variant="danger" loading={deleting} onClick={confirmDelete}>
                            Delete Stall
                        </Button>
                    </>
                }>
                <p className="text-body-sm text-muted-foreground">
                    Are you sure you want to permanently remove <strong className="text-foreground">Stall {deleteTarget?.stall_number}</strong> from the market directory?
                </p>
            </Modal>
        </AdminLayout>
    );
}
