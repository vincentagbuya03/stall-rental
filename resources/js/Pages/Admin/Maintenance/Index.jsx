import React, { useState } from 'react';
import { Link, useForm } from '@inertiajs/react';
import { Wrench } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import { Badge, Button, DataTable, Field, Modal, Select, inputBaseClass } from '../../../Components/ui';
import { cn } from '../../../lib/cn';

const STATUS_META = {
    pending: { label: 'Pending', tone: 'warning', dot: 'bg-warning' },
    in_progress: { label: 'In progress', tone: 'info', dot: 'bg-info' },
    completed: { label: 'Completed', tone: 'success', dot: 'bg-success' },
    rejected: { label: 'Rejected', tone: 'danger', dot: 'bg-danger' },
};

function formatDate(value) {
    if (!value) {
        return '—';
    }
    return new Date(value).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function MaintenanceIndex({ requests }) {
    const [activeRequest, setActiveRequest] = useState(null);
    const { data, setData, post, processing } = useForm({
        status: 'in_progress',
        admin_notes: '',
    });

    const openUpdate = (row) => {
        setActiveRequest(row);
        setData({
            status: row.status ?? 'in_progress',
            admin_notes: row.admin_notes ?? '',
        });
    };

    const handleUpdate = (event) => {
        event.preventDefault();
        if (!activeRequest) {
            return;
        }
        post(`/admin/maintenance/${activeRequest.id}/update`, {
            preserveScroll: true,
            onSuccess: () => setActiveRequest(null),
        });
    };

    const columns = [
        {
            key: 'request_code',
            label: 'Ticket #',
            sortable: true,
            render: (row) => <span className="font-mono text-caption font-bold text-foreground">{row.request_code}</span>,
        },
        {
            key: 'stall',
            label: 'Stall & Vendor',
            render: (row) => (
                <div>
                    <div className="font-semibold text-primary">Stall #{row.stall?.stall_number ?? '—'}</div>
                    <div className="text-caption text-muted-foreground">{row.vendor?.name ?? '—'}</div>
                </div>
            ),
        },
        {
            key: 'issue_title',
            label: 'Reported Issue',
            render: (row) => (
                <div className="max-w-xs">
                    <div className="font-semibold text-foreground">{row.issue_title ?? row.category ?? 'Maintenance'}</div>
                    <div className="line-clamp-2 text-caption text-muted-foreground">{row.description}</div>
                </div>
            ),
        },
        {
            key: 'status',
            label: 'Status',
            align: 'center',
            sortable: true,
            render: (row) => {
                const meta = STATUS_META[row.status] ?? { label: row.status, tone: 'neutral', dot: 'bg-muted-foreground' };
                return <Badge tone={meta.tone} dot={meta.dot}>{meta.label}</Badge>;
            },
        },
        {
            key: 'created_at',
            label: 'Filed',
            align: 'center',
            render: (row) => <span className="text-caption text-muted-foreground">{formatDate(row.created_at)}</span>,
        },
        {
            key: 'actions',
            label: 'Action',
            align: 'right',
            render: (row) => (
                <Button type="button" variant="primary" size="xs" leftIcon={<Wrench className="size-3.5" />} onClick={() => openUpdate(row)}>
                    Update
                </Button>
            ),
        },
    ];

    return (
        <AdminLayout
            title="Stall Maintenance"
            description="Track and resolve electrical, plumbing, drainage, and structural repair tickets reported by vendors."
            breadcrumbs={[{ label: 'Admin', href: '/admin/dashboard' }, { label: 'Stall Maintenance' }]}>
            <DataTable
                caption="Vendor stall maintenance requests"
                columns={columns}
                data={requests?.data ?? []}
                emptyTitle="No maintenance requests"
                emptyDescription="All market stalls are currently in good operating condition."
            />

            {requests?.links && requests.links.length > 3 && (
                <nav className="flex flex-wrap items-center justify-center gap-1.5" aria-label="Pagination">
                    {requests.links.map((link, index) => (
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

            <Modal
                open={Boolean(activeRequest)}
                onClose={() => setActiveRequest(null)}
                title={`Update ${activeRequest?.request_code ?? 'Ticket'}`}
                description={activeRequest ? `Stall #${activeRequest.stall?.stall_number} · ${activeRequest.vendor?.name}` : ''}
                footer={
                    <>
                        <Button variant="outline" onClick={() => setActiveRequest(null)}>
                            Cancel
                        </Button>
                        <Button type="submit" form="maintenance-update-form" variant="primary" loading={processing}>
                            Save Update
                        </Button>
                    </>
                }>
                <form id="maintenance-update-form" onSubmit={handleUpdate} className="space-y-4">
                    <Select
                        label="Repair Status"
                        required
                        value={data.status}
                        onChange={(e) => setData('status', e.target.value)}
                        options={[
                            { value: 'pending', label: 'Pending' },
                            { value: 'in_progress', label: 'In Progress' },
                            { value: 'completed', label: 'Completed' },
                            { value: 'rejected', label: 'Rejected' },
                        ]}
                    />
                    <Field label="MEEDO Technician / Admin Notes" htmlFor="admin_notes">
                        <textarea
                            id="admin_notes"
                            rows={3}
                            value={data.admin_notes}
                            onChange={(e) => setData('admin_notes', e.target.value)}
                            placeholder="e.g. Drainage line cleared and inspected."
                            className={inputBaseClass}
                        />
                    </Field>
                </form>
            </Modal>
        </AdminLayout>
    );
}
