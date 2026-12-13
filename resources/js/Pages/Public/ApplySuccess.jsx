import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { motion } from 'motion/react';
import { CheckCircle2, Search } from 'lucide-react';
import PublicLayout from '../../Layouts/PublicLayout';
import { Badge, Button, Card, Container } from '../../Components/ui';
import { fadeUp, staggerContainer } from '../../lib/motion';
import { applicationStatus } from '../../lib/status';

const NEXT_STEPS = [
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
                    <span
                        className="mx-auto grid size-16 place-items-center rounded-full bg-success-soft text-success"
                        aria-hidden="true">
                        <CheckCircle2 className="size-8" />
                    </span>
                    <h1 className="mt-5 font-display text-h1 text-foreground">
                        Application submitted successfully
                    </h1>
                    <p className="mx-auto mt-3 max-w-xl text-body text-muted-foreground">
                        Salamat! Your stall rental application has been received by the MEEDO office. Save your reference
                        number below to track your application status.
                    </p>
                </div>

                <Card padding="lg" className="mt-8">
                    <div className="flex flex-col items-center gap-3 rounded-card border-2 border-dashed border-primary/35 bg-primary-soft/60 p-6 text-center">
                        <p className="text-caption font-bold uppercase tracking-[0.18em] text-primary">
                            Application reference number
                        </p>
                        <p className="select-all font-mono text-h2 font-bold tracking-wider text-primary-soft-foreground">
                            {application.reference_no}
                        </p>
                        <Badge tone={meta.tone} dot={meta.dot}>
                            {meta.label}
                        </Badge>
                    </div>

                    <dl className="mt-6 grid gap-4 border-t border-border pt-6 text-body-sm sm:grid-cols-2">
                        <div>
                            <dt className="font-semibold text-muted-foreground">Applicant</dt>
                            <dd className="mt-0.5 font-semibold text-foreground">{application.applicant_name}</dd>
                        </div>
                        <div>
                            <dt className="font-semibold text-muted-foreground">Business name</dt>
                            <dd className="mt-0.5 font-semibold text-foreground">{application.business_name}</dd>
                        </div>
                        <div>
                            <dt className="font-semibold text-muted-foreground">Stall preference</dt>
                            <dd className="mt-0.5 font-medium text-foreground">{stallPreference}</dd>
                        </div>
                        <div>
                            <dt className="font-semibold text-muted-foreground">Date submitted</dt>
                            <dd className="mt-0.5 font-medium text-foreground">{submittedAt}</dd>
                        </div>
                    </dl>

                    <div className="mt-6 flex flex-col gap-3 border-t border-border pt-6 sm:flex-row">
                        <Button
                            href={`/track?query=${encodeURIComponent(application.reference_no)}`}
                            leftIcon={<Search className="size-4" />}
                            className="w-full sm:w-auto">
                            Track this application
                        </Button>
                        <Button href="/stalls" variant="outline" className="w-full sm:w-auto">
                            Browse other stalls
                        </Button>
                    </div>
                </Card>

                <section className="mt-10">
                    <h2 className="font-display text-h3 text-foreground">What happens next?</h2>
                    <motion.ol
                        variants={staggerContainer(0.08)}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.2 }}
                        className="mt-4 space-y-4">
                        {NEXT_STEPS.map((step, index) => (
                            <motion.li key={step.title} variants={fadeUp} className="flex gap-4">
                                <span
                                    className="grid size-8 shrink-0 place-items-center rounded-full bg-primary-700 text-body-sm font-bold text-white"
                                    aria-hidden="true">
                                    {index + 1}
                                </span>
                                <div>
                                    <h3 className="text-body-sm font-bold text-foreground">{step.title}</h3>
                                    <p className="mt-0.5 text-body-sm text-muted-foreground">{step.body}</p>
                                </div>
                            </motion.li>
                        ))}
                    </motion.ol>
                    <p className="mt-6 text-body-sm text-muted-foreground">
                        Keep your reference number private. Need to update your details?{' '}
                        <Link href="/apply" className="font-semibold text-primary underline">
                            Submit a new application
                        </Link>{' '}
                        or contact the MEEDO office.
                    </p>
                </section>
            </Container>
        </PublicLayout>
    );
}
