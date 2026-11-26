import React from 'react';
import { Head, Link } from '@inertiajs/react';
import PublicLayout from '../../Layouts/PublicLayout';
import { Badge, Button, Card, Container } from '../../Components/ui';
import { applicationStatus } from '../../lib/status';

const nextSteps = [
    {
        title: 'Document screening',
        body: 'MEEDO staff verify your submitted IDs, clearance, and business documents within 1–3 working days.',
    },
    {
        title: 'Evaluation & site inspection',
        body: 'The market administrator evaluates your line of business against the section zoning and inspects the stall.',
    },
    {
        title: 'Notice of award & contract signing',
        body: 'If approved, you will be notified to sign the lease contract and settle the advance and deposit.',
    },
];

export default function ApplySuccess({ application }) {
    const meta = applicationStatus(application.status);
    const submittedAt = new Date(application.created_at).toLocaleDateString('en-PH', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });

    const stallPreference = application.preferred_stall
        ? `Stall ${application.preferred_stall.stall_number}`
        : `Any available stall in ${application.preferred_section?.name ?? 'the selected section'}`;

    return (
        <PublicLayout>
            <Head title={`Application ${application.reference_no} - Basista Public Market`} />

            <Container className="max-w-3xl py-12 sm:py-16">
                <div className="text-center">
                    <span className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-100 text-2xl text-emerald-700" aria-hidden="true">
                        <i className="fa-solid fa-circle-check"></i>
                    </span>
                    <h1 className="mt-5 text-3xl font-bold tracking-tight text-slate-900 text-balance sm:text-4xl">
                        Application submitted successfully
                    </h1>
                    <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-600 text-pretty sm:text-base">
                        Salamat! Your stall rental application has been received by the MEEDO office. Save your reference
                        number below to track your application status.
                    </p>
                </div>

                <Card className="mt-8 p-6 sm:p-8">
                    <div className="flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/60 p-6 text-center">
                        <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">Application reference number</p>
                        <p className="select-all font-mono text-2xl font-bold tracking-wider text-emerald-900 sm:text-3xl">
                            {application.reference_no}
                        </p>
                        <Badge tone={meta.tone} dot={meta.dot}>
                            {meta.label}
                        </Badge>
                    </div>

                    <dl className="mt-6 grid gap-4 border-t border-slate-100 pt-6 text-sm sm:grid-cols-2">
                        <div>
                            <dt className="font-semibold text-slate-500">Applicant</dt>
                            <dd className="mt-0.5 font-medium text-slate-900">{application.applicant_name}</dd>
                        </div>
                        <div>
                            <dt className="font-semibold text-slate-500">Business name</dt>
                            <dd className="mt-0.5 font-medium text-slate-900">{application.business_name}</dd>
                        </div>
                        <div>
                            <dt className="font-semibold text-slate-500">Stall preference</dt>
                            <dd className="mt-0.5 font-medium text-slate-900">{stallPreference}</dd>
                        </div>
                        <div>
                            <dt className="font-semibold text-slate-500">Date submitted</dt>
                            <dd className="mt-0.5 font-medium text-slate-900">{submittedAt}</dd>
                        </div>
                    </dl>

                    <div className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-6 sm:flex-row">
                        <Button href={`/track?query=${encodeURIComponent(application.reference_no)}`} className="w-full sm:w-auto">
                            <i className="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
                            Track this application
                        </Button>
                        <Button href="/stalls" variant="outline" className="w-full sm:w-auto">
                            Browse other stalls
                        </Button>
                    </div>
                </Card>

                <section className="mt-10">
                    <h2 className="text-lg font-bold text-slate-900">What happens next?</h2>
                    <ol className="mt-4 space-y-4">
                        {nextSteps.map((step, index) => (
                            <li key={step.title} className="flex gap-4">
                                <span
                                    className="grid size-8 shrink-0 place-items-center rounded-full bg-slate-900 text-sm font-bold text-white"
                                    aria-hidden="true">
                                    {index + 1}
                                </span>
                                <div>
                                    <h3 className="text-sm font-bold text-slate-900">{step.title}</h3>
                                    <p className="mt-0.5 text-sm leading-relaxed text-slate-600">{step.body}</p>
                                </div>
                            </li>
                        ))}
                    </ol>
                    <p className="mt-6 text-sm text-slate-500">
                        Keep your reference number private. Need to update your details?{' '}
                        <Link href="/apply" className="font-semibold text-emerald-700 underline">
                            Submit a new application
                        </Link>{' '}
                        or contact the MEEDO office.
                    </p>
                </section>
            </Container>
        </PublicLayout>
    );
}
