import React from 'react';
import { Head, Link } from '@inertiajs/react';
import PublicLayout from '../../Layouts/PublicLayout';
import { Badge, Button, Card, Container, SectionHeading } from '../../Components/ui';
import { peso, stallStatus } from '../../lib/status';

const requirements = [
    "Valid government-issued ID (PhilID, driver's license, voter's ID, or passport).",
    'Barangay business clearance from Basista, Pangasinan.',
    '2x2 colored ID picture with white background.',
    "DTI business name registration (or Mayor's Permit application slip).",
    'Initial security deposit (2 months) and 1 month advance rental upon contract approval.',
];

export default function StallDetail({ stall, relatedStalls }) {
    const meta = stallStatus(stall.status);
    const dailyRate = stall.daily_rate ?? stall.monthly_rate / 30;

    return (
        <PublicLayout>
            <Head title={`Stall #${stall.stall_number} - Basista Public Market`} />

            <section className="border-b border-slate-800 bg-slate-950 py-12 text-white">
                <Container>
                    <Link href="/stalls" className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-400 hover:text-emerald-300">
                        <i className="fa-solid fa-arrow-left text-xs" aria-hidden="true"></i>
                        Back to stall directory
                    </Link>
                    <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">
                                {stall.section?.code} section
                            </p>
                            <h1 className="mt-2 text-3xl font-bold tracking-tight text-balance sm:text-4xl">
                                Market Stall #{stall.stall_number}
                            </h1>
                            <p className="mt-2 text-sm text-slate-300 sm:text-base">
                                {stall.section?.name} &middot; {stall.section?.floor}
                            </p>
                        </div>
                        <Badge tone={meta.tone} dot={meta.dot} className="w-fit px-3 py-1.5 text-sm">
                            {meta.label}
                        </Badge>
                    </div>
                </Container>
            </section>

            <Container className="py-10">
                <div className="grid gap-6 lg:grid-cols-3">
                    <div className="space-y-6 lg:col-span-2">
                        <Card className="p-6 sm:p-8">
                            <h2 className="flex items-center gap-2 border-b border-slate-100 pb-4 text-lg font-bold text-slate-900">
                                <i className="fa-solid fa-circle-info text-emerald-600" aria-hidden="true"></i>
                                Stall specifications &amp; amenities
                            </h2>

                            <dl className="mt-5 grid gap-4 sm:grid-cols-2">
                                <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                                    <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Floor area</dt>
                                    <dd className="mt-1 text-2xl font-bold text-slate-900">
                                        {stall.size_sqm} <span className="text-sm font-normal text-slate-500">sq. meters</span>
                                    </dd>
                                </div>
                                <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                                    <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Monthly rental fee</dt>
                                    <dd className="mt-1 text-2xl font-bold text-emerald-700">{peso(stall.monthly_rate)}</dd>
                                </div>
                                <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                                    <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Daily rate option</dt>
                                    <dd className="mt-1 text-lg font-bold text-slate-800">{peso(dailyRate)} / day</dd>
                                </div>
                                <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                                    <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Building floor / wing</dt>
                                    <dd className="mt-1 text-lg font-bold text-slate-800">{stall.section?.floor}</dd>
                                </div>
                            </dl>

                            <div className="mt-6 space-y-4">
                                <div>
                                    <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">Location notes</h3>
                                    <p className="mt-1.5 rounded-xl border border-slate-100 bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
                                        {stall.location_notes ||
                                            'Centrally located within the Basista Public Market aisle with standard pedestrian foot traffic.'}
                                    </p>
                                </div>
                                <div>
                                    <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">Section description</h3>
                                    <p className="mt-1.5 text-sm leading-relaxed text-slate-700 text-pretty">{stall.section?.description}</p>
                                </div>
                            </div>
                        </Card>

                        <Card className="p-6 sm:p-8">
                            <h2 className="flex items-center gap-2 border-b border-slate-100 pb-4 text-lg font-bold text-slate-900">
                                <i className="fa-solid fa-list-check text-emerald-600" aria-hidden="true"></i>
                                Municipal lease requirements
                            </h2>
                            <ul className="mt-5 space-y-3 text-sm text-slate-600">
                                {requirements.map((requirement) => (
                                    <li key={requirement} className="flex items-start gap-3">
                                        <i className="fa-solid fa-circle-check mt-0.5 text-emerald-600" aria-hidden="true"></i>
                                        <span className="leading-relaxed">{requirement}</span>
                                    </li>
                                ))}
                            </ul>
                        </Card>
                    </div>

                    <div className="space-y-6">
                        <Card className="p-6 lg:sticky lg:top-24">
                            <h2 className="text-lg font-bold text-slate-900">Lease this stall</h2>
                            <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
                                Stalls are awarded on a first-come, first-evaluated basis following Municipal Market Code
                                standards.
                            </p>

                            {stall.status === 'available' ? (
                                <div className="mt-5 space-y-3">
                                    <Button href={`/apply?stall_id=${stall.id}`} size="lg" className="w-full">
                                        <i className="fa-solid fa-file-pen" aria-hidden="true"></i>
                                        Submit rental application
                                    </Button>
                                    <p className="text-center text-xs text-slate-500">Takes less than 3 minutes to apply online.</p>
                                </div>
                            ) : (
                                <div className="mt-5 space-y-4">
                                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-center">
                                        <i className="fa-solid fa-lock text-xl text-slate-400" aria-hidden="true"></i>
                                        <p className="mt-2 text-sm font-bold text-slate-700">Currently not available</p>
                                        <p className="mt-1 text-xs text-slate-500">This stall is currently {meta.label.toLowerCase()}.</p>
                                    </div>
                                    <Button href="/stalls" variant="outline" className="w-full">
                                        Browse other available stalls
                                    </Button>
                                </div>
                            )}
                        </Card>

                        <Card as="section" className="bg-slate-900 p-6 text-white">
                            <h2 className="flex items-center gap-2 text-sm font-bold">
                                <i className="fa-solid fa-headset text-emerald-400" aria-hidden="true"></i>
                                Market administrator office
                            </h2>
                            <p className="mt-2 text-sm leading-relaxed text-slate-300">
                                Questions about lease guidelines or municipal fees? Visit the MEEDO office at the Basista
                                Municipal Hall.
                            </p>
                            <dl className="mt-4 space-y-1.5 border-t border-white/10 pt-4 text-sm text-slate-300">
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
                    </div>
                </div>

                {relatedStalls && relatedStalls.length > 0 && (
                    <section className="mt-14">
                        <SectionHeading
                            eyebrow="Same section"
                            title="More stalls nearby"
                            description={`Other stalls in the ${stall.section?.name} section.`}
                        />
                        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {relatedStalls.map((related) => {
                                const relatedMeta = stallStatus(related.status);
                                return (
                                    <Card key={related.id} className="flex flex-col p-5">
                                        <div className="flex items-center justify-between gap-3">
                                            <Badge tone={relatedMeta.tone} dot={relatedMeta.dot}>
                                                {relatedMeta.label}
                                            </Badge>
                                            <span className="text-sm font-medium text-slate-500">{related.size_sqm} m²</span>
                                        </div>
                                        <h3 className="mt-3 text-xl font-bold text-slate-900">Stall {related.stall_number}</h3>
                                        <p className="text-sm text-slate-500">{peso(related.monthly_rate)} / month</p>
                                        <Button href={`/stalls/${related.id}`} variant="outline" size="sm" className="mt-4 w-full">
                                            View details
                                        </Button>
                                    </Card>
                                );
                            })}
                        </div>
                    </section>
                )}
            </Container>
        </PublicLayout>
    );
}
