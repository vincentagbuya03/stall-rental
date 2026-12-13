import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { motion } from 'motion/react';
import { Check, Clock, Mail, Search, XCircle } from 'lucide-react';
import PublicLayout from '../../Layouts/PublicLayout';
import { Alert, Badge, Button, Card, Container, Input } from '../../Components/ui';
import { cn } from '../../lib/cn';
import { fadeUp, staggerContainer } from '../../lib/motion';
import { applicationStatus, peso } from '../../lib/status';

function buildStages(status) {
    if (status === 'rejected') {
        return [
            { key: 'pending', label: 'Application submitted', body: 'Received by the Basista MEEDO office.' },
            { key: 'under_review', label: 'Under review', body: 'Documents and business line evaluated against zoning.' },
            { key: 'rejected', label: 'Application declined', body: 'Did not meet the municipal lease requirements.' },
        ];
    }

    return [
        { key: 'pending', label: 'Application submitted', body: 'Received by the Basista MEEDO office.' },
        { key: 'under_review', label: 'Under review', body: 'Documents and business line evaluated against zoning.' },
        { key: 'approved', label: 'Approved & ready', body: 'Lease contract prepared for signing and stall turnover.' },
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
        <nav aria-label="Application progress" className="mt-6">
            <motion.ol
                variants={staggerContainer(0.08)}
                initial="hidden"
                animate="visible"
                className="space-y-0">
                {stages.map((stage, index) => {
                    const isDone = index < currentIndex;
                    const isCurrent = index === currentIndex;
                    const isRejected = stage.key === 'rejected';
                    const isLast = index === stages.length - 1;

                    return (
                        <motion.li
                            key={stage.key}
                            variants={fadeUp}
                            className="relative flex gap-4 pb-7 last:pb-0"
                            aria-current={isCurrent ? 'step' : undefined}>
                            {!isLast && (
                                <span
                                    className={cn(
                                        'absolute top-9 left-4 h-[calc(100%-1.5rem)] w-0.5',
                                        isDone ? 'bg-primary' : 'bg-border-strong',
                                    )}
                                    aria-hidden="true"
                                />
                            )}
                            <span
                                className={cn(
                                    'relative z-10 grid size-8 shrink-0 place-items-center rounded-full text-caption font-bold',
                                    isDone
                                        ? 'bg-primary text-primary-foreground'
                                        : isCurrent && isRejected
                                          ? 'bg-danger text-white ring-4 ring-danger/20'
                                          : isCurrent
                                            ? 'bg-accent text-accent-foreground ring-4 ring-accent/20'
                                            : 'border border-border-strong bg-surface-muted text-muted-foreground',
                                )}
                                aria-hidden="true">
                                {isDone ? (
                                    <Check className="size-4" />
                                ) : isCurrent && isRejected ? (
                                    <XCircle className="size-4" />
                                ) : isCurrent ? (
                                    <Clock className="size-4" />
                                ) : (
                                    index + 1
                                )}
                            </span>
                            <div className="pt-0.5">
                                <p
                                    className={cn(
                                        'flex flex-wrap items-center gap-2 text-body-sm font-bold',
                                        isCurrent || isDone ? 'text-foreground' : 'text-muted-foreground',
                                    )}>
                                    <span>{stage.label}</span>
                                    {isCurrent && (
                                        <Badge tone={isRejected ? 'danger' : 'accent'} size="sm">
                                            Current stage
                                        </Badge>
                                    )}
                                </p>
                                <p className="mt-1 text-body-sm text-muted-foreground">{stage.body}</p>
                            </div>
                        </motion.li>
                    );
                })}
            </motion.ol>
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

            {/* Palengke Photo Header Banner matching Home */}
            <section className="relative overflow-hidden bg-primary-950 text-white">
                <div className="pointer-events-none absolute inset-0" aria-hidden="true">
                    <img src="/images/hero.jpg" alt="" className="size-full object-cover object-center" />
                    <div
                        className="absolute inset-0"
                        style={{
                            background: 'linear-gradient(90deg, rgba(10, 40, 25, 0.78) 0%, rgba(10, 40, 25, 0.45) 45%, transparent 65%)',
                        }}
                    />
                </div>
                <Container className="relative z-10 py-12 sm:py-16">
                    <div className="max-w-2xl">
                        <p className="text-caption font-extrabold uppercase tracking-[0.16em] text-palengke-yellow">
                            Application Status · MEEDO
                        </p>
                        <h1 className="mt-2 font-display text-h1 text-white drop-shadow-sm">
                            Subaybayan ang Iyong Aplikasyon
                        </h1>
                        <p className="mt-2 text-body text-white/90">
                            Enter the reference number from your submission receipt or the email address you used to apply.
                        </p>
                    </div>
                </Container>
                <div className="awning-stripe awning-green relative z-10" aria-hidden="true" />
            </section>

            <Container className="max-w-4xl py-8 sm:py-10">
                <Card className="overflow-hidden">
                    <div className="awning-stripe awning-green" aria-hidden="true" />
                    <div className="p-6 pt-7 sm:p-8">
                    <form onSubmit={handleSubmit} role="search" className="flex flex-col gap-3 sm:flex-row sm:items-end">
                        <Input
                            label="Reference number or email"
                            type="search"
                            name="query"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            autoComplete="off"
                            placeholder="e.g. APP-2026-AB12C or you@example.com"
                            leftIcon={<Search className="size-4" />}
                            wrapperClassName="flex-1"
                        />
                        <Button
                            type="submit"
                            variant="primary"
                            size="md"
                            loading={searching}
                            disabled={query.trim() === ''}
                            leftIcon={<Search className="size-4" />}>
                            {searching ? 'Checking…' : 'Check status'}
                        </Button>
                    </form>
                    </div>
                </Card>

                {search && !application && (
                    <div className="mt-6">
                        <Alert tone="warning" title="No application found">
                            We could not find an application matching <span className="font-semibold">{search}</span>. Double-check
                            your reference number or email address and try again.
                        </Alert>
                    </div>
                )}

                {application && (
                    <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.15fr]">
                        <Card padding="lg">
                            <div className="flex items-start justify-between gap-3 border-b border-border pb-4">
                                <div>
                                    <p className="text-caption font-bold uppercase tracking-wider text-muted-foreground">
                                        Reference
                                    </p>
                                    <p className="mt-1 select-all font-mono text-h4 font-bold text-foreground">
                                        {application.reference_no}
                                    </p>
                                </div>
                                <Badge tone={meta.tone} dot={meta.dot}>
                                    {meta.label}
                                </Badge>
                            </div>

                            <StatusTimeline application={application} />
                        </Card>

                        <Card padding="lg">
                            <h2 className="font-display text-h4 text-foreground">Application details</h2>
                            <dl className="mt-4 space-y-3 text-body-sm">
                                <div className="flex justify-between gap-4 border-b border-border pb-3">
                                    <dt className="text-muted-foreground">Applicant</dt>
                                    <dd className="text-right font-semibold text-foreground">{application.applicant_name}</dd>
                                </div>
                                <div className="flex justify-between gap-4 border-b border-border pb-3">
                                    <dt className="text-muted-foreground">Business name</dt>
                                    <dd className="text-right font-semibold text-foreground">{application.business_name}</dd>
                                </div>
                                <div className="flex justify-between gap-4 border-b border-border pb-3">
                                    <dt className="text-muted-foreground">Line of business</dt>
                                    <dd className="text-right font-medium text-foreground">{application.business_type}</dd>
                                </div>
                                <div className="flex justify-between gap-4 border-b border-border pb-3">
                                    <dt className="text-muted-foreground">Stall preference</dt>
                                    <dd className="text-right font-medium text-foreground">{stallPreference}</dd>
                                </div>
                                {application.preferred_section && (
                                    <div className="flex justify-between gap-4 border-b border-border pb-3">
                                        <dt className="text-muted-foreground">Base monthly rate</dt>
                                        <dd className="text-right font-bold text-primary">
                                            {peso(application.preferred_section.default_monthly_rate)}
                                        </dd>
                                    </div>
                                )}
                                <div className="flex justify-between gap-4 border-b border-border pb-3">
                                    <dt className="text-muted-foreground">Date submitted</dt>
                                    <dd className="text-right font-medium text-foreground">{formatDate(application.created_at)}</dd>
                                </div>
                                {application.reviewed_at && (
                                    <div className="flex justify-between gap-4">
                                        <dt className="text-muted-foreground">Last reviewed</dt>
                                        <dd className="text-right font-medium text-foreground">{formatDate(application.reviewed_at)}</dd>
                                    </div>
                                )}
                            </dl>

                            <div className="mt-5 flex items-start gap-2.5 rounded-control border border-border bg-surface-muted/60 p-4 text-caption text-muted-foreground">
                                <Mail className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                                <p>
                                    Questions about your status? Email the MEEDO office at{' '}
                                    <a href="mailto:meedo@basista.gov.ph" className="font-semibold text-primary underline">
                                        meedo@basista.gov.ph
                                    </a>{' '}
                                    and include your reference number.
                                </p>
                            </div>
                        </Card>
                    </div>
                )}

                {!search && (
                    <Card padding="md" className="mt-6 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
                        <p className="text-body-sm text-muted-foreground">
                            Haven&apos;t applied yet? Browse available stalls and submit your application online.
                        </p>
                        <Button href="/stalls" variant="outline" size="sm">
                            View available stalls
                        </Button>
                    </Card>
                )}
            </Container>
        </PublicLayout>
    );
}
