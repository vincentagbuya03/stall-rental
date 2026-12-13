import React from 'react';
import { Link, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    CheckCheck,
    Eye,
    FolderOpen,
    KeyRound,
    Stamp,
    UserCheck,
} from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import { Alert, Badge, Button, Card, Field, Input, Select, inputBaseClass } from '../../../Components/ui';
import { applicationStatus, peso } from '../../../lib/status';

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

function defaultStartDate() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    return `${y}-${m}-01`;
}

function defaultEndDate() {
    const next = new Date();
    next.setFullYear(next.getFullYear() + 1);
    return next.toISOString().slice(0, 10);
}

export default function ApplicationsShow({ application, availableStalls = [] }) {
    const meta = applicationStatus(application.status);

    const preferredAvailable =
        application.preferred_stall && application.preferred_stall.status === 'available'
            ? application.preferred_stall
            : null;

    const initialStallId = preferredAvailable
        ? String(preferredAvailable.id)
        : availableStalls[0]
          ? String(availableStalls[0].id)
          : '';

    const { data, setData, post, processing, errors } = useForm({
        action: application.status === 'rejected' ? 'rejected' : 'approved',
        assigned_stall_id: initialStallId,
        start_date: defaultStartDate(),
        end_date: defaultEndDate(),
        remarks: application.remarks ?? '',
    });

    const handleSubmit = (event) => {
        event.preventDefault();
        post(`/admin/applications/${application.id}/review`);
    };

    const documents = [
        {
            title: '1. Government Valid ID',
            subtitle: "PhilID, Driver's License, or Passport",
            path: application.valid_id_path,
            empty: 'No document file attached',
        },
        {
            title: '2. Barangay Business Clearance',
            subtitle: 'Basista LGU barangay clearance',
            path: application.barangay_clearance_path,
            empty: 'No document file attached',
        },
        {
            title: '3. 2x2 ID Photo',
            subtitle: 'Stallholder official picture',
            path: application.id_photo_path,
            empty: 'No photo attached',
        },
        {
            title: "4. DTI / Mayor's Permit",
            subtitle: 'Business name registry',
            path: application.dti_permit_path,
            empty: 'No certificate attached',
        },
    ];

    const stallOptions = [
        ...(preferredAvailable
            ? [
                  {
                      value: String(preferredAvailable.id),
                      label: `${preferredAvailable.stall_number} (Preferred) — ${peso(preferredAvailable.monthly_rate)}/mo`,
                  },
              ]
            : []),
        ...availableStalls
            .filter((s) => !preferredAvailable || s.id !== preferredAvailable.id)
            .map((s) => ({
                value: String(s.id),
                label: `${s.stall_number} (${s.section?.name ?? 'Market'}) — ${peso(s.monthly_rate)}/mo`,
            })),
    ];

    return (
        <AdminLayout
            title={`Review ${application.reference_no}`}
            description="Inspect applicant credentials, verify uploaded documents, and record your official MEEDO decision."
            breadcrumbs={[
                { label: 'Admin', href: '/admin/dashboard' },
                { label: 'Rental Applications', href: '/admin/applications' },
                { label: application.reference_no },
            ]}
            headerActions={
                <div className="flex items-center gap-2.5">
                    <Badge tone={meta.tone} size="lg" dot={meta.dot}>
                        {meta.label}
                    </Badge>
                    <Button href="/admin/applications" variant="outline" size="sm" leftIcon={<ArrowLeft className="size-4" />}>
                        Back to list
                    </Button>
                </div>
            }>
            <div className="grid gap-6 lg:grid-cols-3">
                {/* Left 2 Columns: Applicant Profile & Documents */}
                <div className="space-y-6 lg:col-span-2">
                    <Card className="overflow-hidden">
                        <div className="awning-stripe awning-green" aria-hidden="true" />
                        <div className="p-6 pt-7 sm:p-8">
                            <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
                                <div>
                                    <p className="text-caption font-bold uppercase tracking-wider text-muted-foreground">
                                        Reference Code
                                    </p>
                                    <h2 className="font-mono text-h3 font-bold text-foreground">
                                        {application.reference_no}
                                    </h2>
                                </div>
                                <p className="text-caption text-muted-foreground">
                                    Date Filed: <strong className="text-foreground">{formatDateTime(application.created_at)}</strong>
                                </p>
                            </div>

                            <dl className="grid gap-4 sm:grid-cols-2 text-body-sm">
                                <div className="rounded-control border border-border bg-surface-muted/60 p-4">
                                    <dt className="text-caption font-semibold uppercase tracking-wide text-muted-foreground">
                                        Applicant Full Name
                                    </dt>
                                    <dd className="mt-1 font-display text-body font-bold text-foreground">
                                        {application.applicant_name}
                                    </dd>
                                </div>

                                <div className="rounded-control border border-border bg-surface-muted/60 p-4">
                                    <dt className="text-caption font-semibold uppercase tracking-wide text-muted-foreground">
                                        Contact Information
                                    </dt>
                                    <dd className="mt-1 font-bold text-foreground">{application.phone}</dd>
                                    <dd className="text-caption text-muted-foreground">{application.email}</dd>
                                </div>

                                <div className="rounded-control border border-border bg-surface-muted/60 p-4 sm:col-span-2">
                                    <dt className="text-caption font-semibold uppercase tracking-wide text-muted-foreground">
                                        Barangay Residence
                                    </dt>
                                    <dd className="mt-1 font-semibold text-foreground">{application.address}</dd>
                                </div>

                                <div className="rounded-control border border-border bg-surface-muted/60 p-4">
                                    <dt className="text-caption font-semibold uppercase tracking-wide text-muted-foreground">
                                        Business Trade Name
                                    </dt>
                                    <dd className="mt-1 font-bold text-primary">{application.business_name}</dd>
                                </div>

                                <div className="rounded-control border border-border bg-surface-muted/60 p-4">
                                    <dt className="text-caption font-semibold uppercase tracking-wide text-muted-foreground">
                                        Nature of Business
                                    </dt>
                                    <dd className="mt-1 font-semibold text-foreground">{application.business_type}</dd>
                                </div>

                                <div className="rounded-control border border-border bg-surface-muted/60 p-4">
                                    <dt className="text-caption font-semibold uppercase tracking-wide text-muted-foreground">
                                        Requested Section
                                    </dt>
                                    <dd className="mt-1 font-semibold text-foreground">
                                        {application.preferred_section?.name ?? 'Any section'}
                                    </dd>
                                </div>

                                <div className="rounded-control border border-border bg-surface-muted/60 p-4">
                                    <dt className="text-caption font-semibold uppercase tracking-wide text-muted-foreground">
                                        Requested Stall Code
                                    </dt>
                                    <dd className="mt-1 font-mono font-bold text-foreground">
                                        {application.preferred_stall?.stall_number ?? 'Auto-Assign Available'}
                                    </dd>
                                </div>
                            </dl>
                        </div>
                    </Card>

                    <Card padding="lg">
                        <h3 className="mb-4 flex items-center gap-2 border-b border-border pb-3 font-display text-h4 text-foreground">
                            <FolderOpen className="size-5 text-primary" aria-hidden="true" />
                            Submitted Verification Documents
                        </h3>

                        <div className="grid gap-4 sm:grid-cols-2">
                            {documents.map((doc) => (
                                <div
                                    key={doc.title}
                                    className="flex flex-col justify-between rounded-control border border-border bg-surface-muted/50 p-4">
                                    <div>
                                        <p className="text-body-sm font-bold text-foreground">{doc.title}</p>
                                        <p className="mt-0.5 text-caption text-muted-foreground">{doc.subtitle}</p>
                                    </div>
                                    <div className="pt-4">
                                        {doc.path ? (
                                            <a
                                                href={/^https?:\/\//i.test(doc.path) ? doc.path : `/storage/${doc.path}`}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="btn-primary inline-flex min-h-9 items-center gap-1.5 rounded-control px-3.5 text-xs font-semibold">
                                                <Eye className="size-3.5" aria-hidden="true" />
                                                View document
                                            </a>
                                        ) : (
                                            <span className="text-caption italic text-muted-foreground">{doc.empty}</span>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </Card>
                </div>

                {/* Right Column: Official Evaluation Form */}
                <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
                    <Card padding="md">
                        <h3 className="mb-4 flex items-center gap-2 border-b border-border pb-3 font-display text-h4 text-foreground">
                            <Stamp className="size-5 text-primary" aria-hidden="true" />
                            Official Evaluation Decision
                        </h3>

                        {Object.keys(errors).length > 0 && (
                            <div className="mb-4">
                                <Alert tone="error" title="Validation error">
                                    <ul className="list-disc space-y-1 pl-4">
                                        {Object.values(errors).map((err, i) => (
                                            <li key={i}>{err}</li>
                                        ))}
                                    </ul>
                                </Alert>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <Select
                                label="Evaluation Action"
                                required
                                value={data.action}
                                onChange={(e) => setData('action', e.target.value)}
                                error={errors.action}
                                options={[
                                    { value: 'approved', label: 'Approve & Execute Lease Contract' },
                                    { value: 'under_review', label: 'Mark Under Review (Require Inspection)' },
                                    { value: 'rejected', label: 'Reject Application' },
                                ]}
                            />

                            {data.action === 'approved' && (
                                <div className="space-y-3 rounded-card border border-primary/25 bg-primary-soft/55 p-4">
                                    <p className="flex items-center gap-1.5 text-caption font-bold uppercase tracking-wider text-primary-soft-foreground">
                                        <KeyRound className="size-3.5" aria-hidden="true" />
                                        Stall Assignment &amp; Contract Terms
                                    </p>

                                    <Select
                                        label="Assign Stall"
                                        required
                                        value={data.assigned_stall_id}
                                        onChange={(e) => setData('assigned_stall_id', e.target.value)}
                                        placeholder="Select an available stall"
                                        error={errors.assigned_stall_id}
                                        options={stallOptions}
                                    />

                                    <Input
                                        label="Lease Start Date"
                                        type="date"
                                        required
                                        value={data.start_date}
                                        onChange={(e) => setData('start_date', e.target.value)}
                                        error={errors.start_date}
                                    />

                                    <Input
                                        label="Lease End Date (1 Year standard)"
                                        type="date"
                                        required
                                        value={data.end_date}
                                        onChange={(e) => setData('end_date', e.target.value)}
                                        error={errors.end_date}
                                    />
                                </div>
                            )}

                            <Field
                                label="Evaluation Remarks / Feedback"
                                htmlFor="remarks"
                                required
                                error={errors.remarks}>
                                <textarea
                                    id="remarks"
                                    rows={3}
                                    required
                                    value={data.remarks}
                                    onChange={(e) => setData('remarks', e.target.value)}
                                    placeholder="e.g. Approved. Requirements verified and stall assigned."
                                    className={inputBaseClass}
                                />
                            </Field>

                            <Button
                                type="submit"
                                variant="primary"
                                size="lg"
                                loading={processing}
                                leftIcon={<CheckCheck className="size-4" />}
                                className="w-full">
                                {processing ? 'Saving…' : 'Save Evaluation & Process'}
                            </Button>
                        </form>
                    </Card>

                    {application.reviewer && (
                        <Card padding="sm" className="bg-surface-muted/60">
                            <p className="flex items-center gap-1.5 text-caption font-bold uppercase tracking-wider text-muted-foreground">
                                <UserCheck className="size-3.5 text-primary" aria-hidden="true" />
                                Last Reviewed By
                            </p>
                            <p className="mt-1 font-semibold text-foreground">{application.reviewer.name}</p>
                            <p className="text-caption text-muted-foreground">{formatDateTime(application.reviewed_at)}</p>
                        </Card>
                    )}
                </aside>
            </div>
        </AdminLayout>
    );
}
