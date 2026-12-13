import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { motion } from 'motion/react';
import { ArrowLeft, CheckCircle2, FilePenLine, Headset, Info, ListChecks, Lock } from 'lucide-react';
import PublicLayout from '../../Layouts/PublicLayout';
import { Badge, Button, Card, Container, SectionHeading } from '../../Components/ui';
import { fadeUp, staggerContainer } from '../../lib/motion';
import { peso, sectionCategory, stallStatus } from '../../lib/status';

const REQUIREMENTS = [
    "Valid government-issued ID (PhilID, driver's license, voter's ID, or passport).",
    'Barangay business clearance from Basista, Pangasinan.',
    '2x2 colored ID picture with white background.',
    "DTI business name registration (or Mayor's Permit application slip).",
    'Initial security deposit (2 months) and 1 month advance rental upon contract approval.',
];

export default function StallDetail({ stall, relatedStalls = [] }) {
    const meta = stallStatus(stall.status);
    const cat = sectionCategory(stall.section);
    const dailyRate = stall.daily_rate ?? stall.monthly_rate / 30;

    return (
        <PublicLayout>
            <Head title={`Stall #${stall.stall_number} - Basista Public Market`} />

            <section className="border-b border-border bg-surface py-10 sm:py-12">
                <Container>
                    <Link
                        href="/stalls"
                        className="inline-flex items-center gap-1.5 text-body-sm font-semibold text-primary transition hover:text-primary-800">
                        <ArrowLeft className="size-4" aria-hidden="true" />
                        Back to stall directory
                    </Link>

                    <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <Badge tone={cat.tone} dot>
                                    {stall.section?.code} section
                                </Badge>
                                <Badge tone={meta.tone} dot={meta.dot}>
                                    {meta.label}
                                </Badge>
                            </div>
                            <h1 className="mt-3 font-display text-h1 text-foreground">
                                Market Stall #{stall.stall_number}
                            </h1>
                            <p className="mt-1 text-body text-muted-foreground">
                                {stall.section?.name} &middot; {stall.section?.floor}
                            </p>
                        </div>

                        {stall.status === 'available' && (
                            <Button href={`/apply?stall_id=${stall.id}`} variant="accent" size="lg" leftIcon={<FilePenLine className="size-4" />}>
                                Apply for this stall
                            </Button>
                        )}
                    </div>
                </Container>
            </section>

            <Container className="py-8 sm:py-10">
                <div className="grid gap-6 lg:grid-cols-3">
                    <div className="space-y-6 lg:col-span-2">
                        <Card className="overflow-hidden">
                            <div className={`awning-stripe awning-${cat.tone}`} aria-hidden="true" />
                            <div className="p-6 pt-7 sm:p-8">
                            <h2 className="flex items-center gap-2 border-b border-border pb-4 font-display text-h3 text-foreground">
                                <Info className="size-5 text-primary" aria-hidden="true" />
                                Stall specifications &amp; amenities
                            </h2>

                            <dl className="mt-5 grid gap-4 sm:grid-cols-2">
                                <div className="rounded-control border border-border bg-surface-muted/60 p-4">
                                    <dt className="text-caption font-semibold uppercase tracking-wide text-muted-foreground">
                                        Floor area
                                    </dt>
                                    <dd className="mt-1 font-display text-h3 text-foreground">
                                        {stall.size_sqm} <span className="text-body-sm font-normal text-muted-foreground">sq. meters</span>
                                    </dd>
                                </div>
                                <div className="rounded-control border border-border bg-surface-muted/60 p-4">
                                    <dt className="text-caption font-semibold uppercase tracking-wide text-muted-foreground">
                                        Monthly rental fee
                                    </dt>
                                    <dd className="mt-1 font-display text-h3 text-primary">{peso(stall.monthly_rate)}</dd>
                                </div>
                                <div className="rounded-control border border-border bg-surface-muted/60 p-4">
                                    <dt className="text-caption font-semibold uppercase tracking-wide text-muted-foreground">
                                        Daily rate option
                                    </dt>
                                    <dd className="mt-1 font-display text-h4 text-foreground">{peso(dailyRate)} / day</dd>
                                </div>
                                <div className="rounded-control border border-border bg-surface-muted/60 p-4">
                                    <dt className="text-caption font-semibold uppercase tracking-wide text-muted-foreground">
                                        Building floor / wing
                                    </dt>
                                    <dd className="mt-1 font-display text-h4 text-foreground">{stall.section?.floor}</dd>
                                </div>
                            </dl>

                            <div className="mt-6 space-y-4">
                                <div>
                                    <h3 className="text-caption font-bold uppercase tracking-wide text-muted-foreground">
                                        Location notes
                                    </h3>
                                    <p className="mt-1.5 rounded-control border border-border bg-surface-muted/40 p-4 text-body-sm text-foreground">
                                        {stall.location_notes ||
                                            'Centrally located within the Basista Public Market aisle with standard pedestrian foot traffic.'}
                                    </p>
                                </div>
                                {stall.section?.description && (
                                    <div>
                                        <h3 className="text-caption font-bold uppercase tracking-wide text-muted-foreground">
                                            Section description
                                        </h3>
                                        <p className="mt-1.5 text-body-sm text-muted-foreground">{stall.section.description}</p>
                                    </div>
                                )}
                            </div>
                            </div>
                        </Card>

                        <Card padding="lg">
                            <h2 className="flex items-center gap-2 border-b border-border pb-4 font-display text-h3 text-foreground">
                                <ListChecks className="size-5 text-primary" aria-hidden="true" />
                                Municipal lease requirements
                            </h2>
                            <ul className="mt-5 space-y-3 text-body-sm text-muted-foreground">
                                {REQUIREMENTS.map((requirement) => (
                                    <li key={requirement} className="flex items-start gap-2.5">
                                        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                                        <span>{requirement}</span>
                                    </li>
                                ))}
                            </ul>
                        </Card>
                    </div>

                    <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
                        <Card padding="md">
                            <h2 className="font-display text-h4 text-foreground">Lease this stall</h2>
                            <p className="mt-1.5 text-body-sm text-muted-foreground">
                                Stalls are awarded on a first-come, first-evaluated basis following Basista Municipal Market
                                Code standards.
                            </p>

                            {stall.status === 'available' ? (
                                <div className="mt-5 space-y-3">
                                    <Button href={`/apply?stall_id=${stall.id}`} size="lg" className="w-full" leftIcon={<FilePenLine className="size-4" />}>
                                        Submit rental application
                                    </Button>
                                    <p className="text-center text-caption text-muted-foreground">
                                        Takes less than 3 minutes to apply online.
                                    </p>
                                </div>
                            ) : (
                                <div className="mt-5 space-y-4">
                                    <div className="rounded-control border border-border bg-surface-muted/60 p-4 text-center">
                                        <Lock className="mx-auto size-5 text-muted-foreground" aria-hidden="true" />
                                        <p className="mt-2 text-body-sm font-bold text-foreground">Currently not available</p>
                                        <p className="mt-1 text-caption text-muted-foreground">
                                            This stall is currently {meta.label.toLowerCase()}.
                                        </p>
                                    </div>
                                    <Button href="/stalls" variant="outline" className="w-full">
                                        Browse other available stalls
                                    </Button>
                                </div>
                            )}
                        </Card>

                        <Card as="section" padding="md" className="border-primary-800 bg-primary-900 text-primary-50">
                            <h2 className="flex items-center gap-2 font-display text-body font-bold text-white">
                                <Headset className="size-4 text-accent-400" aria-hidden="true" />
                                Market administrator office
                            </h2>
                            <p className="mt-2 text-body-sm text-primary-100/85">
                                Questions about lease guidelines or municipal fees? Visit the MEEDO office at the Basista
                                Municipal Hall.
                            </p>
                            <dl className="mt-4 space-y-1.5 border-t border-white/15 pt-4 text-body-sm text-primary-100/90">
                                <div className="flex gap-2">
                                    <dt className="font-semibold text-white">Email:</dt>
                                    <dd>meedo@basista.gov.ph</dd>
                                </div>
                                <div className="flex gap-2">
                                    <dt className="font-semibold text-white">Office:</dt>
                                    <dd>MEEDO, 2nd Floor, Municipal Hall</dd>
                                </div>
                            </dl>
                        </Card>
                    </aside>
                </div>

                {relatedStalls.length > 0 && (
                    <section className="mt-14">
                        <SectionHeading
                            eyebrow="Same section"
                            title="More stalls nearby"
                            description={`Other stalls in the ${stall.section?.name} section.`}
                        />
                        <motion.div
                            variants={staggerContainer(0.08)}
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, amount: 0.2 }}
                            className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {relatedStalls.map((related) => {
                                const relatedMeta = stallStatus(related.status);
                                return (
                                    <motion.div key={related.id} variants={fadeUp}>
                                    <Card interactive padding="md" className="flex h-full flex-col">
                                        <div className="flex items-center justify-between gap-3">
                                            <Badge tone={relatedMeta.tone} dot={relatedMeta.dot}>
                                                {relatedMeta.label}
                                            </Badge>
                                            <span className="text-caption font-medium text-muted-foreground">
                                                {related.size_sqm} m²
                                            </span>
                                        </div>
                                        <h3 className="mt-3 font-display text-h4 text-foreground">
                                            Stall {related.stall_number}
                                        </h3>
                                        <p className="text-body-sm font-semibold text-primary">
                                            {peso(related.monthly_rate)} / month
                                        </p>
                                        <Button href={`/stalls/${related.id}`} variant="outline" size="sm" className="mt-4 w-full">
                                            View details
                                        </Button>
                                    </Card>
                                    </motion.div>
                                );
                            })}
                        </motion.div>
                    </section>
                )}
            </Container>
        </PublicLayout>
    );
}
