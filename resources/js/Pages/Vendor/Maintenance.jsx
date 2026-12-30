import React from 'react';
import { Link, useForm } from '@inertiajs/react';
import { Send, Wrench } from 'lucide-react';
import PortalLayout from '../../Layouts/PortalLayout';
import { Alert, Badge, Button, Card, Input, Select, inputBaseClass } from '../../Components/ui';
import { cn } from '../../lib/cn';

const STATUS_META = {
    completed: { label: 'Completed', tone: 'success' },
    in_progress: { label: 'In Progress', tone: 'info' },
    pending: { label: 'Pending', tone: 'warning' },
    rejected: { label: 'Closed', tone: 'danger' },
};

function formatDateTime(value) {
    if (!value) {
        return '—';
    }
    return new Date(value).toLocaleString('en-PH', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
    });
}

export default function VendorMaintenance({ requests, myStalls = [] }) {
    const items = requests?.data ?? [];

    const { data, setData, post, processing, errors, reset } = useForm({
        stall_id: myStalls[0]?.id ? String(myStalls[0].id) : '',
        category: 'Plumbing',
        urgency: 'medium',
        title: '',
        description: '',
    });

    const handleSubmit = (event) => {
        event.preventDefault();
        post('/vendor/maintenance', {
            preserveScroll: true,
            onSuccess: () => reset('title', 'description'),
        });
    };

    return (
        <PortalLayout
            title="Stall Maintenance & Repairs"
            description="Submit repair requests for water faucets, electrical fixtures, roofing leaks, or drainage."
            breadcrumbs={[
                { label: 'Vendor Portal', href: '/vendor/dashboard' },
                { label: 'Stall Maintenance' },
            ]}>
            <div className="grid gap-6 lg:grid-cols-3">
                <div className="lg:col-span-1">
                    <Card padding="lg">
                        <div className="mb-5 flex items-center gap-2 border-b border-border pb-3">
                            <Wrench className="size-5 text-primary" aria-hidden="true" />
                            <h2 className="font-display text-h4 text-foreground">New Repair Request</h2>
                        </div>

                        {myStalls.length === 0 ? (
                            <Alert tone="info" title="No Assigned Stall">
                                Maintenance tickets can be submitted once an active stall is leased to your account.
                            </Alert>
                        ) : (
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <Select
                                    label="Affected Stall"
                                    name="stall_id"
                                    value={data.stall_id}
                                    onChange={(e) => setData('stall_id', e.target.value)}
                                    error={errors.stall_id}
                                    required
                                    options={myStalls.map((st) => ({
                                        value: String(st.id),
                                        label: `Stall #${st.stall_number} (${st.section?.name ?? 'Market'})`,
                                    }))}
                                />

                                <Select
                                    label="Issue Category"
                                    name="category"
                                    value={data.category}
                                    onChange={(e) => setData('category', e.target.value)}
                                    error={errors.category}
                                    required
                                    options={[
                                        { value: 'Plumbing', label: 'Plumbing & Water Facility' },
                                        { value: 'Electrical', label: 'Electrical & Lighting' },
                                        { value: 'Roofing', label: 'Roofing & Leakage' },
                                        { value: 'Structure', label: 'Roller Shutter / Counter Structure' },
                                        { value: 'Sanitation', label: 'Drainage & Waste Trap' },
                                    ]}
                                />

                                <Select
                                    label="Urgency Level"
                                    name="urgency"
                                    value={data.urgency}
                                    onChange={(e) => setData('urgency', e.target.value)}
                                    error={errors.urgency}
                                    required
                                    options={[
                                        { value: 'low', label: 'Low (Minor upkeep)' },
                                        { value: 'medium', label: 'Medium (Standard repair)' },
                                        { value: 'high', label: 'High (Affecting daily business)' },
                                        { value: 'urgent', label: 'Urgent (Safety or flooding hazard)' },
                                    ]}
                                />

                                <Input
                                    label="Issue Title"
                                    name="title"
                                    value={data.title}
                                    onChange={(e) => setData('title', e.target.value)}
                                    error={errors.title}
                                    required
                                    placeholder="e.g. Faucet leaking underneath prep table"
                                />

                                <div>
                                    <label
                                        htmlFor="maintenance-description"
                                        className="mb-1.5 block text-body-sm font-semibold text-foreground">
                                        Detailed Description <span className="text-danger">*</span>
                                    </label>
                                    <textarea
                                        id="maintenance-description"
                                        name="description"
                                        rows={3}
                                        required
                                        value={data.description}
                                        onChange={(e) => setData('description', e.target.value)}
                                        placeholder="Describe what needs repair..."
                                        className={inputBaseClass}
                                    />
                                    {errors.description && (
                                        <p className="mt-1.5 text-caption font-medium text-danger" role="alert">
                                            {errors.description}
                                        </p>
                                    )}
                                </div>

                                <Button
                                    type="submit"
                                    variant="primary"
                                    loading={processing}
                                    leftIcon={<Send className="size-4" />}
                                    className="w-full">
                                    Submit Maintenance Ticket
                                </Button>
                            </form>
                        )}
                    </Card>
                </div>

                <div className="space-y-4 lg:col-span-2">
                    <Card padding="lg">
                        <div className="mb-4 border-b border-border pb-3">
                            <h2 className="font-display text-h4 text-foreground">Maintenance Request Tickets</h2>
                        </div>

                        {items.length > 0 ? (
                            <div className="space-y-3">
                                {items.map((req) => {
                                    const meta = STATUS_META[req.status] ?? { label: req.status, tone: 'warning' };
                                    return (
                                        <div
                                            key={req.id}
                                            className="space-y-2.5 rounded-card border border-border bg-surface-muted/45 p-4">
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <span className="font-mono text-caption font-bold text-foreground">
                                                    #{req.request_code}
                                                </span>
                                                <Badge tone={meta.tone} size="sm" dot>
                                                    {meta.label}
                                                </Badge>
                                            </div>

                                            <h3 className="font-display text-body font-bold text-foreground">
                                                [{req.category}] {req.title}
                                            </h3>
                                            <p className="text-body-sm text-muted-foreground">{req.description}</p>

                                            {req.admin_notes && (
                                                <Alert tone="success" title="Engineering Feedback">
                                                    {req.admin_notes}
                                                </Alert>
                                            )}

                                            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2 text-caption text-muted-foreground">
                                                <span>Stall #{req.stall?.stall_number ?? '—'}</span>
                                                <span>Filed: {formatDateTime(req.created_at)}</span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="py-12 text-center">
                                <Wrench className="mx-auto mb-2 size-9 text-muted-foreground/60" aria-hidden="true" />
                                <p className="text-body-sm font-semibold text-foreground">
                                    No maintenance tickets submitted
                                </p>
                                <p className="mt-0.5 text-caption text-muted-foreground">
                                    Submitted repair tickets and engineering updates will appear here.
                                </p>
                            </div>
                        )}
                    </Card>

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
                </div>
            </div>
        </PortalLayout>
    );
}
