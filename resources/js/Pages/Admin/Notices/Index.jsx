import React, { useState } from 'react';
import { Link, useForm } from '@inertiajs/react';
import { Bell, Plus, Printer } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import { Badge, Button, DataTable, Field, Input, Modal, Select, inputBaseClass } from '../../../Components/ui';
import { cn } from '../../../lib/cn';

const NOTICE_TYPE_META = {
    billing_reminder: { label: 'Billing reminder', tone: 'info' },
    notice_of_delinquency: { label: 'Delinquency notice', tone: 'danger' },
    stall_inspection: { label: 'Stall inspection', tone: 'warning' },
    violation: { label: 'Violation', tone: 'danger' },
    announcement: { label: 'Announcement', tone: 'primary' },
};

function formatDate(value) {
    if (!value) {
        return '—';
    }
    return new Date(value).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function NoticesIndex({ notices, vendors = [], stalls = [] }) {
    const [createOpen, setCreateOpen] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        vendor_id: '',
        stall_id: '',
        type: 'billing_reminder',
        title: '',
        message: '',
        deadline_date: '',
    });

    const handleSubmit = (event) => {
        event.preventDefault();
        post('/admin/notices', {
            onSuccess: () => {
                reset();
                setCreateOpen(false);
            },
        });
    };

    const columns = [
        {
            key: 'notice_number',
            label: 'Notice #',
            sortable: true,
            render: (row) => <span className="font-mono text-caption font-bold text-foreground">{row.notice_number}</span>,
        },
        {
            key: 'type',
            label: 'Type',
            render: (row) => {
                const meta = NOTICE_TYPE_META[row.type] ?? { label: row.type, tone: 'neutral' };
                return <Badge tone={meta.tone} dot>{meta.label}</Badge>;
            },
        },
        {
            key: 'title',
            label: 'Subject & Vendor',
            render: (row) => (
                <div>
                    <div className="font-semibold text-foreground">{row.title}</div>
                    <div className="text-caption text-muted-foreground">
                        To: {row.vendor?.name ?? '—'} {row.stall ? `· Stall ${row.stall.stall_number}` : ''}
                    </div>
                </div>
            ),
        },
        {
            key: 'deadline_date',
            label: 'Deadline',
            align: 'center',
            render: (row) => <span className="text-caption text-muted-foreground">{formatDate(row.deadline_date)}</span>,
        },
        {
            key: 'status',
            label: 'Status',
            align: 'center',
            render: (row) => (
                <Badge tone={row.status === 'acknowledged' ? 'success' : 'warning'} dot>
                    {row.status === 'acknowledged' ? 'Acknowledged' : 'Issued'}
                </Badge>
            ),
        },
        {
            key: 'actions',
            label: 'Print',
            align: 'right',
            render: (row) => (
                <Button href={`/admin/notices/${row.id}/print`} variant="outline" size="xs" leftIcon={<Printer className="size-3.5" />}>
                    Print
                </Button>
            ),
        },
    ];

    return (
        <AdminLayout
            title="Notices & Violations"
            description="Issue official municipal notices, billing reminders, and ordinance compliance advisories."
            breadcrumbs={[{ label: 'Admin', href: '/admin/dashboard' }, { label: 'Notices & Violations' }]}
            headerActions={
                <Button variant="primary" size="sm" leftIcon={<Plus className="size-4" />} onClick={() => setCreateOpen(true)}>
                    Issue Official Notice
                </Button>
            }>
            <DataTable
                caption="Issued municipal notices"
                columns={columns}
                data={notices?.data ?? []}
                emptyTitle="No notices issued yet"
                emptyDescription="Use Issue Official Notice to send reminders or compliance notices to stallholders."
                emptyAction={
                    <Button variant="primary" size="sm" onClick={() => setCreateOpen(true)}>
                        Issue Official Notice
                    </Button>
                }
            />

            {notices?.links && notices.links.length > 3 && (
                <nav className="flex flex-wrap items-center justify-center gap-1.5" aria-label="Pagination">
                    {notices.links.map((link, index) => (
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
                open={createOpen}
                onClose={() => setCreateOpen(false)}
                title="Issue Official Notice"
                description="Send a formal MEEDO notice to a registered stallholder."
                footer={
                    <>
                        <Button variant="outline" onClick={() => setCreateOpen(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" form="issue-notice-form" variant="primary" loading={processing} leftIcon={<Bell className="size-4" />}>
                            Issue Notice
                        </Button>
                    </>
                }>
                <form id="issue-notice-form" onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid gap-3 sm:grid-cols-2">
                        <Select
                            label="Recipient Vendor"
                            required
                            value={data.vendor_id}
                            onChange={(e) => setData('vendor_id', e.target.value)}
                            placeholder="Select vendor"
                            error={errors.vendor_id}
                            options={vendors.map((v) => ({ value: String(v.id), label: `${v.name}${v.business_name ? ` (${v.business_name})` : ''}` }))}
                        />
                        <Select
                            label="Related Stall"
                            value={data.stall_id}
                            onChange={(e) => setData('stall_id', e.target.value)}
                            placeholder="Optional"
                            error={errors.stall_id}
                            options={stalls.map((s) => ({ value: String(s.id), label: `Stall ${s.stall_number}` }))}
                        />
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                        <Select
                            label="Notice Type"
                            required
                            value={data.type}
                            onChange={(e) => setData('type', e.target.value)}
                            error={errors.type}
                            options={[
                                { value: 'billing_reminder', label: 'Billing Reminder' },
                                { value: 'notice_of_delinquency', label: 'Notice of Delinquency' },
                                { value: 'stall_inspection', label: 'Stall Inspection' },
                                { value: 'violation', label: 'Ordinance Violation' },
                                { value: 'announcement', label: 'General Announcement' },
                            ]}
                        />
                        <Input
                            label="Compliance Deadline"
                            type="date"
                            value={data.deadline_date}
                            onChange={(e) => setData('deadline_date', e.target.value)}
                            error={errors.deadline_date}
                        />
                    </div>
                    <Input label="Subject / Title" required value={data.title} onChange={(e) => setData('title', e.target.value)} placeholder="e.g. Overdue Stall Rental Settlement" error={errors.title} />
                    <Field label="Notice Message" htmlFor="notice-message" required error={errors.message}>
                        <textarea id="notice-message" rows={4} required value={data.message} onChange={(e) => setData('message', e.target.value)} className={inputBaseClass} />
                    </Field>
                </form>
            </Modal>
        </AdminLayout>
    );
}
