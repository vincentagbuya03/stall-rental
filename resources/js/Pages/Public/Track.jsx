import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import PublicLayout from '../../Layouts/PublicLayout';
import { Alert, Badge, Button, Card, Container, inputClass } from '../../Components/ui';
import { applicationStatus, peso } from '../../lib/status';

function buildStages(status) {
    if (status === 'rejected') {
        return [
            { key: 'pending', label: 'Submitted', body: 'Application received by MEEDO.' },
            { key: 'under_review', label: 'Under review', body: 'Documents and business line evaluated.' },
            { key: 'rejected', label: 'Rejected', body: 'Application did not meet the lease requirements.' },
        ];
    }

    return [
        { key: 'pending', label: 'Submitted', body: 'Application received by MEEDO.' },
        { key: 'under_review', label: 'Under review', body: 'Documents and business line evaluated.' },
        { key: 'approved', label: 'Approved', body: 'Lease contract prepared for signing.' },
    ];
}

function formatDate(value) {
    if (!value) {
        return null;
    }

    return new Date(value).toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' });
}

function StatusTimeline({ application }) {
    const stages = buildStages(application.status);
    const currentIndex = Math.max(
        0,
        stages.findIndex((stage) => stage.key === application.status),
    );

    return (
        <nav aria-label="Application progress">
            <ol className="space-y-0">
                {stages.map((stage, index) => {
                    const isDone = index < currentIndex;
                    const isCurrent = index === currentIndex;
                    const isLast = index === stages.length - 1;

                    return (
                        <li key={stage.key} className="relative flex gap-4 pb-6 last:pb-0" aria-current={isCurrent ? 'step' : undefined}>
                            {!isLast && (
                                <span
                                    className={`absolute left-4 top-9 h-[calc(100%-1.5rem)] w-0.5 ${isDone ? 'bg-emerald-500' : 'bg-slate-200'}`}
                                    aria-hidden="true"></span>
                            )}
                            <span
                                className={`relative z-10 grid size-8 shrink-0 place-items-center rounded-full text-sm ${
                                    isDone
                                        ? 'bg-emerald-600 text-white'
                                        : isCurrent
                                          ? 'bg-slate-900 text-white ring-4 ring-slate-900/10'
                                          : 'bg-slate-100 text-slate-400'
                                }`}
                                aria-hidden="true">
                                {isDone ? <i className="fa-solid fa-check text-xs"></i> : index + 1}
                            </span>
                            <div className="pt-0.5">
                                <p className={`text-sm font-bold ${isCurrent || isDone ? 'text-slate-900' : 'text-slate-400'}`}>
                                    {stage.label}
                                    {isCurrent && <span className="ml-2 text-xs font-semibold text-emerald-700">Current stage</span>}
                                </p>
                                <p className="mt-0.5 text-sm leading-relaxed text-slate-500">{stage.body}</p>
                            </div>
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
}

export default function Track({ application, search }) {
    const [query, setQuery] = useState(search ?? '');
    const [searching, setSearching] = useState(false);

    const handleSubmit = (event) => {
        event.preventDefault();
        setSearching(true);
        router.get(
            '/track',
            { query },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
                onFinish: () => setSearching(false),
            },
        );
    };

    const meta = application ? applicationStatus(application.status) : null;
    const stallPreference = application
        ? application.preferred_stall
            ? `Stall ${application.preferred_stall.stall_number} — ${application.preferred_section?.name}`
            : `Any available stall in ${application.preferred_section?.name}`
        : null;

    return (
        <PublicLayout>
            <Head title="Track Stall Application - Basista Public Market" />

            <section className="border-b border-slate-800 bg-slate-950 py-12 text-white">
                <Container>
                    <div className="max-w-2xl">
                        <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-400">Application status</p>
                        <h1 className="mt-2 text-3xl font-bold tracking-tight text-balance sm:text-4xl">
                            Track your stall application
                        </h1>
                        <p className="mt-2 text-sm leading-relaxed text-slate-300 sm:text-base">
                            Enter the reference number from your submission receipt, or the email address you used to
                            apply.
                        </p>
                    </div>
                </Container>
            </section>

            <Container className="max-w-4xl py-10">
                <Card className="p-6 sm:p-8">
                    <form onSubmit={handleSubmit} role="search" className="flex flex-col gap-3 sm:flex-row sm:items-end">
                        <div className="flex-1">
                            <label htmlFor="query" className="block text-sm font-semibold text-slate-700">
                                Reference number or email
                            </label>
                            <input
                                type="search"
                                id="query"
                                name="query"
                                value={query}
                                onChange={(event) => setQuery(event.target.value)}
                                autoComplete="off"
                                placeholder="e.g. APP-2026-AB12C or you@example.com"
                                className={`${inputClass} mt-1.5`}
                            />
                        </div>
                        <Button type="submit" size="lg" disabled={searching || query.trim() === ''}>
                            <i className="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
                            {searching ? 'Checking…' : 'Check status'}
                        </Button>
                    </form>
                </Card>

                {search && !application && (
                    <div className="mt-6">
                        <Alert tone="warning" title="No application found">
                            We could not find an application matching <span className="font-semibold">{search}</span>. Check the
                            reference number or email address and try again.
                        </Alert>
                    </div>
                )}

                {application && (
                    <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.15fr]">
                        <Card className="p-6 sm:p-7">
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Reference</p>
                                    <p className="mt-1 select-all font-mono text-lg font-bold text-slate-900">
                                        {application.reference_no}
                                    </p>
                                </div>
                                <Badge tone={meta.tone} dot={meta.dot}>
                                    {meta.label}
                                </Badge>
                            </div>

                            <StatusTimeline application={application} />
                        </Card>

                        <Card className="p-6 sm:p-7">
                            <h2 className="text-base font-bold text-slate-900">Application details</h2>
                            <dl className="mt-4 space-y-3 text-sm">
                                <div className="flex justify-between gap-4 border-b border-slate-100 pb-3">
                                    <dt className="text-slate-500">Applicant</dt>
                                    <dd className="text-right font-medium text-slate-900">{application.applicant_name}</dd>
                                </div>
                                <div className="flex justify-between gap-4 border-b border-slate-100 pb-3">
                                    <dt className="text-slate-500">Business name</dt>
                                    <dd className="text-right font-medium text-slate-900">{application.business_name}</dd>
                                </div>
                                <div className="flex justify-between gap-4 border-b border-slate-100 pb-3">
                                    <dt className="text-slate-500">Line of business</dt>
                                    <dd className="text-right font-medium text-slate-900">{application.business_type}</dd>
                                </div>
                                <div className="flex justify-between gap-4 border-b border-slate-100 pb-3">
                                    <dt className="text-slate-500">Stall preference</dt>
                                    <dd className="text-right font-medium text-slate-900">{stallPreference}</dd>
                                </div>
                                {application.preferred_section && (
                                    <div className="flex justify-between gap-4 border-b border-slate-100 pb-3">
                                        <dt className="text-slate-500">Base monthly rate</dt>
                                        <dd className="text-right font-medium text-slate-900">
                                            {peso(application.preferred_section.default_monthly_rate)}
                                        </dd>
                                    </div>
                                )}
                                <div className="flex justify-between gap-4 border-b border-slate-100 pb-3">
                                    <dt className="text-slate-500">Date submitted</dt>
                                    <dd className="text-right font-medium text-slate-900">{formatDate(application.created_at)}</dd>
                                </div>
                                {application.reviewed_at && (
                                    <div className="flex justify-between gap-4">
                                        <dt className="text-slate-500">Last reviewed</dt>
                                        <dd className="text-right font-medium text-slate-900">{formatDate(application.reviewed_at)}</dd>
                                    </div>
                                )}
                            </dl>

                            <div className="mt-5 rounded-xl bg-slate-50 p-4 text-xs leading-relaxed text-slate-500">
                                Questions about your status? Contact the MEEDO office at{' '}
                                <a href="mailto:meedo@basista.gov.ph" className="font-semibold text-emerald-700 underline">
                                    meedo@basista.gov.ph
                                </a>{' '}
                                and quote your reference number.
                            </div>
                        </Card>
                    </div>
                )}

                {!search && (
                    <div className="mt-8 flex flex-col items-start gap-3 rounded-2xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-sm text-slate-600">Haven&apos;t applied yet? Browse available stalls and submit online.</p>
                        <Button href="/stalls" variant="outline">
                            View available stalls
                        </Button>
                    </div>
                )}
            </Container>
        </PublicLayout>
    );
}
