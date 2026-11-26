import React from 'react';
import { Head, Link } from '@inertiajs/react';
import PublicLayout from '../../Layouts/PublicLayout';
import { Badge, Button, Card, Container, SectionHeading, StatCard } from '../../Components/ui';
import { peso } from '../../lib/status';

export default function Home({ sections, totalStalls, availableStalls, occupiedStalls, occupancyRate, featuredStalls }) {
    return (
        <PublicLayout>
            <Head title="Home - Basista Public Market Stall Rental & Monitoring" />

            <section className="relative overflow-hidden bg-slate-950 text-white">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.22),transparent_55%)]" aria-hidden="true" />
                <div className="absolute inset-0 opacity-[0.06] [background-image:linear-gradient(to_right,#fff_1px,transparent_1px),linear-gradient(to_bottom,#fff_1px,transparent_1px)] [background-size:56px_56px]" aria-hidden="true" />
                <Container className="relative py-16 sm:py-24">
                    <div className="grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
                        <div>
                            <Badge tone="white" dot="bg-emerald-400">
                                Official municipal market portal
                            </Badge>
                            <h1 className="mt-5 text-4xl font-bold leading-[1.05] tracking-tight text-balance sm:text-5xl lg:text-6xl">
                                Basista Public Market
                                <span className="mt-1 block text-emerald-400">Stall Rental &amp; Payment System</span>
                            </h1>
                            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 text-pretty sm:text-lg">
                                Browse available stalls, review official lease rates, submit tenancy applications, and track
                                payments — all in one place.
                            </p>

                            <div className="mt-8 flex flex-wrap gap-3">
                                <Button href="/stalls" size="lg">
                                    <i className="fa-solid fa-map-location-dot" aria-hidden="true"></i>
                                    Browse stalls
                                </Button>
                                <Button
                                    href="/apply"
                                    size="lg"
                                    variant="outline"
                                    className="border-white/20 bg-white/10 text-white hover:bg-white/20">
                                    <i className="fa-solid fa-file-pen" aria-hidden="true"></i>
                                    Apply for a stall
                                </Button>
                            </div>

                            <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-white/10 pt-6 text-sm">
                                <div>
                                    <dt className="text-slate-400">Market days</dt>
                                    <dd className="mt-1 font-semibold">Daily</dd>
                                </div>
                                <div>
                                    <dt className="text-slate-400">Operations</dt>
                                    <dd className="mt-1 font-semibold">4 AM – 7 PM</dd>
                                </div>
                                <div>
                                    <dt className="text-slate-400">Payments</dt>
                                    <dd className="mt-1 font-semibold">Cash &amp; GCash</dd>
                                </div>
                            </dl>
                        </div>

                        <div className="rounded-card border border-white/10 bg-white/5 p-6 backdrop-blur">
                            <div className="flex items-start justify-between gap-4">
                                <div>
                                    <p className="text-sm font-semibold text-slate-300">Live occupancy</p>
                                    <p className="mt-1 text-4xl font-bold tracking-tight">{occupancyRate}%</p>
                                </div>
                                <span className="grid size-12 place-items-center rounded-2xl bg-emerald-500/15 text-emerald-300">
                                    <i className="fa-solid fa-store text-xl" aria-hidden="true"></i>
                                </span>
                            </div>

                            <label htmlFor="occupancy" className="sr-only">
                                Occupancy rate
                            </label>
                            <progress id="occupancy" className="occupancy-progress mt-5" max="100" value={occupancyRate}>
                                {occupancyRate}%
                            </progress>

                            <dl className="mt-5 grid grid-cols-3 gap-3 text-center">
                                <div className="rounded-xl bg-white/5 p-3">
                                    <dt className="text-[11px] uppercase tracking-wide text-slate-400">Total</dt>
                                    <dd className="mt-1 text-lg font-bold">{totalStalls}</dd>
                                </div>
                                <div className="rounded-xl bg-white/5 p-3">
                                    <dt className="text-[11px] uppercase tracking-wide text-slate-400">Vacant</dt>
                                    <dd className="mt-1 text-lg font-bold text-emerald-300">{availableStalls}</dd>
                                </div>
                                <div className="rounded-xl bg-white/5 p-3">
                                    <dt className="text-[11px] uppercase tracking-wide text-slate-400">Occupied</dt>
                                    <dd className="mt-1 text-lg font-bold text-blue-300">{occupiedStalls}</dd>
                                </div>
                            </dl>

                            <Link
                                href="/stalls?status=available"
                                className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-300 hover:text-emerald-200">
                                View available stalls
                                <i className="fa-solid fa-arrow-right text-xs" aria-hidden="true"></i>
                            </Link>
                        </div>
                    </div>
                </Container>
            </section>

            <Container className="relative z-10 -mt-10">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <StatCard
                        icon="fa-solid fa-store"
                        label="Total stalls"
                        value={totalStalls}
                        hint={`Across ${sections.length} sections`}
                    />
                    <StatCard
                        icon="fa-solid fa-door-open"
                        label="Available for rent"
                        value={availableStalls}
                        hint="Open for applications"
                        tone="emerald"
                    />
                    <StatCard
                        icon="fa-solid fa-users"
                        label="Occupied stalls"
                        value={occupiedStalls}
                        hint={`${occupancyRate}% occupancy rate`}
                        tone="blue"
                    />
                    <StatCard
                        icon="fa-solid fa-receipt"
                        label="Treasury cashier"
                        value="Ready"
                        hint="Cash & GCash accepted"
                        tone="amber"
                    />
                </div>
            </Container>

            <section className="py-16 sm:py-20">
                <Container>
                    <SectionHeading
                        eyebrow="Market zoning"
                        title="Designated market sections"
                        description="Explore sections organized according to municipal sanitation and zoning ordinances."
                        action={
                            <Button href="/stalls" variant="outline" size="sm">
                                View all stalls
                                <i className="fa-solid fa-arrow-right text-xs" aria-hidden="true"></i>
                            </Button>
                        }
                    />

                    <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {sections.map((section) => (
                            <Card
                                key={section.id}
                                className="flex flex-col p-6 transition hover:-translate-y-0.5 hover:shadow-card-hover">
                                <div className="flex items-center justify-between gap-3">
                                    <Badge tone="emerald">{section.code}</Badge>
                                    <span className="text-sm font-medium text-slate-500">{section.stalls_count} stalls</span>
                                </div>
                                <h3 className="mt-4 text-lg font-bold text-slate-900">{section.name}</h3>
                                <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-600">
                                    {section.description || 'Designated market trade section.'}
                                </p>
                                <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-100 pt-5">
                                    <div>
                                        <p className="text-xs text-slate-500">Available</p>
                                        <p className="text-sm font-bold text-emerald-700">{section.available_stalls_count ?? 0} vacant</p>
                                    </div>
                                    <Button href={`/stalls?section_id=${section.id}`} variant="soft" size="sm">
                                        View stalls
                                    </Button>
                                </div>
                            </Card>
                        ))}
                    </div>
                </Container>
            </section>

            {featuredStalls && featuredStalls.length > 0 && (
                <section className="border-y border-slate-200 bg-slate-100/60 py-16 sm:py-20">
                    <Container>
                        <SectionHeading
                            eyebrow="Ready for occupancy"
                            title="Available stalls for lease"
                            description="Freshly vacated and turnover-ready stalls from across the market."
                            action={
                                <Button href="/stalls?status=available" variant="outline" size="sm">
                                    See all available
                                    <i className="fa-solid fa-arrow-right text-xs" aria-hidden="true"></i>
                                </Button>
                            }
                        />

                        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {featuredStalls.map((stall) => (
                                <Card
                                    key={stall.id}
                                    className="flex flex-col p-6 transition hover:-translate-y-0.5 hover:shadow-card-hover">
                                    <div className="flex items-center justify-between gap-3">
                                        <Badge tone="emerald" dot="bg-emerald-500">
                                            Available
                                        </Badge>
                                        <span className="text-sm font-medium text-slate-500">{stall.section?.code}</span>
                                    </div>
                                    <h3 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
                                        Stall {stall.stall_number}
                                    </h3>
                                    <p className="text-sm text-slate-500">{stall.section?.name}</p>

                                    <dl className="mt-4 space-y-2 rounded-xl bg-slate-50 p-4 text-sm">
                                        <div className="flex justify-between gap-4">
                                            <dt className="text-slate-500">Floor area</dt>
                                            <dd className="font-semibold text-slate-800">{stall.size_sqm} m²</dd>
                                        </div>
                                        <div className="flex justify-between gap-4">
                                            <dt className="text-slate-500">Monthly lease</dt>
                                            <dd className="font-bold text-emerald-700">{peso(stall.monthly_rate)}</dd>
                                        </div>
                                    </dl>

                                    <div className="mt-auto grid grid-cols-2 gap-2 pt-5">
                                        <Button href={`/stalls/${stall.id}`} variant="outline" size="sm">
                                            Details
                                        </Button>
                                        <Button href={`/apply?stall_id=${stall.id}`} size="sm">
                                            Apply now
                                        </Button>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    </Container>
                </section>
            )}

            <section className="py-16 sm:py-20">
                <Container>
                    <div className="rounded-card bg-slate-900 px-6 py-10 text-white sm:px-10 sm:py-12">
                        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                            <div className="max-w-2xl">
                                <h2 className="text-2xl font-bold tracking-tight text-balance sm:text-3xl">
                                    Ready to start selling at the public market?
                                </h2>
                                <p className="mt-2 text-sm leading-relaxed text-slate-300 text-pretty">
                                    Submit your application online, then track its status anytime with your reference number.
                                </p>
                            </div>
                            <div className="flex flex-wrap gap-3">
                                <Button href="/apply" size="lg">
                                    Apply for a stall
                                </Button>
                                <Button
                                    href="/track"
                                    size="lg"
                                    variant="outline"
                                    className="border-white/20 bg-white/10 text-white hover:bg-white/20">
                                    Track application
                                </Button>
                            </div>
                        </div>
                    </div>
                </Container>
            </section>
        </PublicLayout>
    );
}
