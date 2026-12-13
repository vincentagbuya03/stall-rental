import React, { useEffect, useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import { animate, motion } from 'motion/react';
import {
    ArrowRight,
    ArrowUpRight,
    Beef,
    Clock,
    DoorOpen,
    ExternalLink,
    FilePenLine,
    Fish,
    Leaf,
    MapPin,
    Pause,
    Phone,
    Play,
    Receipt,
    ShieldCheck,
    ShoppingBag,
    Store,
    Users,
} from 'lucide-react';
import PublicLayout from '../../Layouts/PublicLayout';
import { Badge, BasistaSeal, Button, Card, Container, StatCard } from '../../Components/ui';
import { cn } from '../../lib/cn';
import { DURATION, EASE_OUT, fadeUp, staggerContainer, useReducedMotion } from '../../lib/motion';
import { peso, sectionCategory } from '../../lib/status';

const MARQUEE_ITEMS = [
    'OPEN DAILY 04:00 – 19:00',
    'DIRECT MUNICIPAL STALL LEASING',
    'INTERACTIVE 2D FLOOR PLAN',
    'OFFICIAL REVENUE CODE RATES',
    'POBLACION, BASISTA, PANGASINAN',
    'REAL-TIME APPLICATION TRACKING',
];

const CATEGORY_CARDS = [
    {
        index: '01',
        key: 'wet',
        title: 'Wet Market',
        subtitle: 'Fresh bangus, tilapia, shrimp & daily catch',
        image: '/images/section-wet.jpg',
        tone: 'wet',
        accent: 'bg-cat-wet',
        Icon: Fish,
        match: /wet|fish|seafood|isda/i,
    },
    {
        index: '02',
        key: 'vegetables',
        title: 'Fresh Produce',
        subtitle: 'Farm vegetables, tropical fruits & herbs',
        image: '/images/section-produce.jpg',
        tone: 'vegetables',
        accent: 'bg-cat-vegetables',
        Icon: Leaf,
        match: /veg|produce|fruit|gulay|farm/i,
    },
    {
        index: '03',
        key: 'meat',
        title: 'Meat & Poultry',
        subtitle: 'Inspected pork, beef & dressed poultry',
        image: '/images/section-meat.jpg',
        tone: 'meat',
        accent: 'bg-cat-meat',
        Icon: Beef,
        match: /meat|pork|beef|poultry|butcher/i,
    },
    {
        index: '04',
        key: 'dry',
        title: 'Dry Goods & Rice',
        subtitle: 'Grains, woven bayong, spices & apparel',
        image: '/images/section-dry.jpg',
        tone: 'dry',
        accent: 'bg-cat-dry',
        Icon: ShoppingBag,
        match: /dry|rice|apparel|grocery|commercial|general/i,
    },
];

const HOW_TO_APPLY_STEPS = [
    {
        number: '01',
        tag: 'DISCOVER',
        title: 'Explore the 2D Floor Map & Pick a Stall',
        body: 'Inspect every wing of Basista Public Market on our live interactive floor plan. Compare stall dimensions, exact trade zones, and official monthly rates under the Municipal Revenue Code.',
    },
    {
        number: '02',
        tag: 'SUBMIT',
        title: 'Apply Online with Digital Requirements',
        body: 'Complete the 4-step municipal tenancy application in minutes. Upload your Valid ID, Barangay Clearance, 2×2 Photo, and DTI Permit directly—and receive an instant tracking reference code.',
    },
    {
        number: '03',
        tag: 'OPERATE',
        title: 'MEEDO Approval, Lease & Digital Receipts',
        body: 'Track MEEDO review in real time. Once approved, sign your lease contract, access your Vendor Portal for monthly SOA billing, settle via Treasury OTC or GCash/Maya, and archive Official Receipts.',
    },
];

function CountUpNumber({ value, suffix = '' }) {
    const prefersReducedMotion = useReducedMotion();
    const [display, setDisplay] = useState(prefersReducedMotion ? value : 0);

    useEffect(() => {
        if (prefersReducedMotion || typeof value !== 'number') {
            setDisplay(value);
            return undefined;
        }
        const controls = animate(0, value, {
            duration: 0.75,
            ease: EASE_OUT,
            onUpdate: (latest) => setDisplay(Math.round(latest * 10) / 10),
        });
        return () => controls.stop();
    }, [value, prefersReducedMotion]);

    const formatted = Number.isInteger(value) ? Math.round(display) : Number(display).toFixed(1);
    return (
        <>
            {formatted}
            {suffix}
        </>
    );
}

export default function Home({
    sections = [],
    totalStalls = 0,
    availableStalls = 0,
    occupiedStalls = 0,
    occupancyRate = 0,
    featuredStalls = [],
}) {
    const prefersReducedMotion = useReducedMotion();
    const [marqueePaused, setMarqueePaused] = useState(false);

    return (
        <PublicLayout>
            <Head title="Home - Basista Public Market Stall Rental & Monitoring" />

            {/* 1. Full-Viewport Lenis-Inspired Editorial Hero */}
            <section className="editorial-parallax-wrap editorial-grid-bg relative flex min-h-[88svh] flex-col justify-between bg-[#090c0a] text-white">
                {/* Compositor-only CSS Scroll-Driven Parallax Background */}
                <div className="pointer-events-none absolute inset-0" aria-hidden="true">
                    <img
                        src="/images/hero.jpg"
                        alt=""
                        className="editorial-parallax-media size-full object-cover object-center opacity-35"
                    />
                    <div
                        className="absolute inset-0"
                        style={{
                            background:
                                'radial-gradient(circle at 80% 25%, rgba(16, 185, 129, 0.22) 0%, transparent 50%), linear-gradient(180deg, rgba(9, 12, 10, 0.78) 0%, rgba(9, 12, 10, 0.62) 55%, rgba(9, 12, 10, 0.98) 100%)',
                        }}
                    />
                </div>

                {/* Top Editorial Metadata Rail */}
                <Container className="relative z-10 pt-8 sm:pt-10">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-5 font-mono text-[11px] uppercase tracking-[0.16em] text-white/65">
                        <span className="inline-flex items-center gap-2 text-emerald-400">
                            <span className="size-2 rounded-full bg-emerald-400" aria-hidden="true" />
                            00 // Official Stall Leasing Portal
                        </span>
                        <span className="hidden sm:inline">Basista, Pangasinan &middot; 15.85° N, 120.40° E</span>
                        <span className="text-palengke-yellow">{availableStalls} Vacant Stalls Live</span>
                    </div>
                </Container>

                {/* Center Monumental Typography */}
                <Container className="relative z-10 my-auto py-14 sm:py-20">
                    <motion.div
                        variants={staggerContainer(0.08)}
                        initial="hidden"
                        animate="visible"
                        className="max-w-5xl space-y-8">
                        <motion.h1
                            variants={fadeUp}
                            className="font-display text-[clamp(3rem,7.2vw,6.5rem)] font-extrabold leading-[0.94] tracking-[-0.04em] text-white">
                            ANG MASIGLANG
                            <br />
                            PALENGKE NG{' '}
                            <span className="bg-gradient-to-r from-emerald-400 via-palengke-yellow to-amber-300 bg-clip-text text-transparent">
                                BASISTA.
                            </span>
                        </motion.h1>

                        <div className="grid items-end gap-8 pt-2 lg:grid-cols-[1.2fr_auto]">
                            <motion.p
                                variants={fadeUp}
                                className="max-w-xl text-body-lg leading-relaxed text-white/75">
                                Explore Basista&apos;s interactive 2D market floor plan, inspect official municipal lease
                                rates, submit your stall application online, and manage monthly payments in one unified
                                platform.
                            </motion.p>

                            <motion.div variants={fadeUp} className="flex flex-wrap gap-3">
                                <Link
                                    href="/stalls"
                                    className="group inline-flex min-h-12 items-center gap-2.5 rounded-full bg-emerald-400 px-6 py-3 font-display text-body-sm font-bold text-[#090c0a] transition-all duration-200 hover:bg-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#090c0a]">
                                    <MapPin className="size-4" aria-hidden="true" />
                                    Explore 2D Floor Map
                                    <ArrowUpRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                                </Link>
                                <Link
                                    href="/apply"
                                    className="group inline-flex min-h-12 items-center gap-2.5 rounded-full border border-white/20 bg-white/5 px-6 py-3 font-display text-body-sm font-bold text-white backdrop-blur-md transition-all duration-200 hover:border-palengke-yellow/60 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-palengke-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-[#090c0a]">
                                    <FilePenLine className="size-4 text-palengke-yellow" aria-hidden="true" />
                                    Apply for a Stall
                                </Link>
                            </motion.div>
                        </div>
                    </motion.div>
                </Container>

                {/* Bottom Anchored Live Occupancy Telemetry Strip (1px Architectural Grid) */}
                <div className="relative z-10 border-t border-white/10 bg-[#090c0a]/85 backdrop-blur-md">
                    <Container>
                        <div className="grid divide-y divide-white/10 sm:grid-cols-2 sm:divide-y-0 sm:divide-x lg:grid-cols-4">
                            <div className="py-5 sm:pr-6">
                                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/50">
                                    Live Occupancy
                                </p>
                                <div className="mt-1 flex items-baseline gap-2.5">
                                    <p className="font-display text-h1 font-extrabold tabular-nums text-white">
                                        <CountUpNumber value={Number(occupancyRate)} suffix="%" />
                                    </p>
                                    <span className="font-mono text-[11px] text-emerald-400">ACTIVE</span>
                                </div>
                                <div
                                    role="progressbar"
                                    aria-label="Market occupancy rate"
                                    aria-valuenow={occupancyRate}
                                    aria-valuemin={0}
                                    aria-valuemax={100}
                                    className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                                    <motion.div
                                        initial={{ width: prefersReducedMotion ? `${Math.min(100, Math.max(0, occupancyRate))}%` : 0 }}
                                        animate={{ width: `${Math.min(100, Math.max(0, occupancyRate))}%` }}
                                        transition={{ duration: 0.8, ease: EASE_OUT }}
                                        className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-palengke-yellow"
                                    />
                                </div>
                            </div>

                            <div className="py-5 sm:px-6">
                                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/50">
                                    Registered Stalls
                                </p>
                                <p className="mt-1 font-display text-h1 font-extrabold tabular-nums text-white">
                                    <CountUpNumber value={totalStalls} />
                                </p>
                                <p className="mt-1 font-mono text-[11px] text-white/55">
                                    Across {sections.length} trade wings
                                </p>
                            </div>

                            <div className="py-5 sm:px-6">
                                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/50">
                                    Open for Lease
                                </p>
                                <p className="mt-1 font-display text-h1 font-extrabold tabular-nums text-emerald-400">
                                    <CountUpNumber value={availableStalls} />
                                </p>
                                <p className="mt-1 font-mono text-[11px] text-white/55">
                                    Ready for immediate turnover
                                </p>
                            </div>

                            <div className="flex flex-col justify-center gap-2 py-5 sm:pl-6">
                                <Link
                                    href="/stalls?status=available"
                                    className="inline-flex items-center justify-between rounded-control border border-white/15 bg-white/5 px-4 py-2.5 text-caption font-bold text-white transition hover:border-emerald-400/60 hover:bg-emerald-400/10">
                                    <span>View Vacant Stalls</span>
                                    <ArrowRight className="size-3.5 text-emerald-400" aria-hidden="true" />
                                </Link>
                                <Link
                                    href="/track"
                                    className="inline-flex items-center justify-between rounded-control border border-white/10 px-4 py-2 text-caption font-semibold text-white/75 transition hover:border-white/25 hover:text-white">
                                    <span>Track Application</span>
                                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                                </Link>
                            </div>
                        </div>
                    </Container>
                </div>
            </section>

            {/* 2. High-Contrast Editorial Ticker Strip (WCAG 2.2.2 Pause Control) */}
            <div
                className={cn(
                    'palengke-marquee relative flex items-center border-b border-white/10 bg-[#090c0a] py-3.5 text-white/85',
                    marqueePaused && 'is-paused',
                )}>
                <div className="editorial-marquee-mask flex-1">
                    <div className="palengke-marquee-track font-mono text-[11px] font-semibold uppercase tracking-[0.2em]">
                        {[0, 1].map((copy) => (
                            <div key={copy} aria-hidden={copy === 1 ? 'true' : undefined} className="flex shrink-0 items-center">
                                {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
                                    <span key={`${copy}-${idx}`} className="inline-flex shrink-0 items-center gap-7 pr-7 whitespace-nowrap">
                                        <span>{item}</span>
                                        <span className="size-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                                    </span>
                                ))}
                            </div>
                        ))}
                    </div>
                </div>
                <button
                    type="button"
                    onClick={() => setMarqueePaused((p) => !p)}
                    aria-label={marqueePaused ? 'Resume market ticker' : 'Pause market ticker'}
                    className="mr-4 inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-white/80 transition hover:border-white/30 hover:text-white">
                    {marqueePaused ? <Play className="size-3" aria-hidden="true" /> : <Pause className="size-3" aria-hidden="true" />}
                    <span className="hidden sm:inline">{marqueePaused ? 'Play' : 'Pause'}</span>
                </button>
            </div>

            {/* 3. Editorial Trade Zones Grid (01–04) */}
            <section className="py-20 sm:py-28">
                <Container>
                    <motion.div
                        variants={fadeUp}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.25 }}
                        className="flex flex-col gap-6 border-b border-border pb-10 lg:flex-row lg:items-end lg:justify-between">
                        <div className="max-w-2xl">
                            <p className="font-mono text-caption font-bold uppercase tracking-[0.18em] text-primary">
                                01 // Trade Zones
                            </p>
                            <h2 className="mt-3 font-display text-[clamp(2rem,4vw,3.25rem)] font-extrabold leading-[1.05] tracking-[-0.03em] text-foreground">
                                Organized wings built for daily commerce.
                            </h2>
                        </div>
                        <div className="flex flex-col items-start gap-4 lg:items-end">
                            <p className="max-w-sm text-body-sm text-muted-foreground lg:text-right">
                                Step inside Basista&apos;s four dedicated market sections—designed for sanitation, foot
                                traffic, and transparent municipal leasing.
                            </p>
                            <Button href="/stalls" variant="outline" size="sm" rightIcon={<ArrowRight className="size-4" />}>
                                View all sections
                            </Button>
                        </div>
                    </motion.div>

                    <motion.div
                        variants={staggerContainer(0.07)}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.15 }}
                        className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                        {CATEGORY_CARDS.map((card) => {
                            const matchedSections = sections.filter((s) => card.match.test(`${s.name} ${s.code}`));
                            const vacantCount = matchedSections.reduce(
                                (sum, s) => sum + Number(s.available_stalls_count ?? 0),
                                0,
                            );
                            const targetHref =
                                matchedSections.length > 0
                                    ? `/stalls?section_id=${matchedSections[0].id}`
                                    : '/stalls';
                            const Icon = card.Icon;

                            return (
                                <motion.div key={card.key} variants={fadeUp}>
                                    <Link
                                        href={targetHref}
                                        className="group relative flex aspect-[4/5] flex-col justify-between overflow-hidden rounded-panel border border-border bg-[#090c0a] transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-primary/50 hover:shadow-[0_24px_48px_rgba(9,12,10,0.18)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                                        <img
                                            src={card.image}
                                            alt={card.title}
                                            loading="lazy"
                                            className="absolute inset-0 size-full object-cover opacity-80 transition-transform duration-500 ease-out group-hover:scale-105"
                                        />
                                        <div
                                            className="absolute inset-0 bg-gradient-to-t from-[#090c0a] via-[#090c0a]/45 to-[#090c0a]/20"
                                            aria-hidden="true"
                                        />

                                        <div className="relative z-10 flex items-center justify-between p-5">
                                            <span className="font-mono text-caption font-bold tracking-[0.16em] text-white/80">
                                                {card.index}
                                            </span>
                                            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#090c0a]/75 px-3 py-1 font-mono text-[11px] font-semibold text-emerald-300 backdrop-blur-md">
                                                <Icon className="size-3.5" aria-hidden="true" />
                                                {vacantCount} vacant
                                            </span>
                                        </div>

                                        <div className="relative z-10 p-5 text-white">
                                            <h3 className="font-display text-h3 font-bold tracking-tight text-white">
                                                {card.title}
                                            </h3>
                                            <p className="mt-1.5 text-body-sm text-white/75">{card.subtitle}</p>
                                            <span className="mt-4 inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-palengke-yellow">
                                                Explore wing
                                                <ArrowUpRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                                            </span>
                                        </div>
                                    </Link>
                                </motion.div>
                            );
                        })}
                    </motion.div>
                </Container>
            </section>

            {/* 4. Turnover-Ready Available Stalls (Swiss Hairline Grid) */}
            {featuredStalls && featuredStalls.length > 0 && (
                <section className="border-y border-border bg-surface-muted/50 py-20 sm:py-28">
                    <Container>
                        <motion.div
                            variants={fadeUp}
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, amount: 0.25 }}
                            className="flex flex-col gap-6 pb-10 lg:flex-row lg:items-end lg:justify-between">
                            <div className="max-w-2xl">
                                <p className="font-mono text-caption font-bold uppercase tracking-[0.18em] text-primary">
                                    02 // Available Inventory
                                </p>
                                <h2 className="mt-3 font-display text-[clamp(2rem,4vw,3.25rem)] font-extrabold leading-[1.05] tracking-[-0.03em] text-foreground">
                                    Turnover-ready stalls for lease.
                                </h2>
                            </div>
                            <Button
                                href="/stalls?status=available"
                                variant="primary"
                                size="sm"
                                rightIcon={<ArrowRight className="size-4" />}>
                                See all available stalls
                            </Button>
                        </motion.div>

                        <motion.div
                            variants={staggerContainer(0.06)}
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, amount: 0.15 }}
                            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {featuredStalls.map((stall) => {
                                const cat = sectionCategory(stall.section);

                                return (
                                    <motion.div key={stall.id} variants={fadeUp} className="h-full">
                                        <Card className="group flex h-full flex-col overflow-hidden border-border transition-all duration-300 ease-out hover:-translate-y-1 hover:border-primary/45 hover:shadow-[0_18px_38px_rgba(9,12,10,0.08)]">
                                            <div className="flex flex-1 flex-col p-6">
                                                <div className="flex items-center justify-between gap-2">
                                                    <Badge tone="success" dot>
                                                        Vacant
                                                    </Badge>
                                                    <Badge tone={cat.tone} size="sm">
                                                        {stall.section?.name}
                                                    </Badge>
                                                </div>

                                                <div className="mt-5">
                                                    <h3 className="font-display text-h3 font-extrabold tracking-tight text-foreground">
                                                        Stall {stall.stall_number}
                                                    </h3>
                                                    <p className="mt-1 font-mono text-caption text-muted-foreground">
                                                        {stall.size_sqm} m² &middot; {stall.location_notes || 'Main aisle'}
                                                    </p>
                                                </div>

                                                <div className="mt-6 border-y border-border py-4">
                                                    <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                                                        Official Monthly Lease
                                                    </p>
                                                    <p className="mt-1 font-display text-h2 font-extrabold tabular-nums text-foreground">
                                                        {peso(stall.monthly_rate)}
                                                        <span className="text-caption font-medium text-muted-foreground"> / mo</span>
                                                    </p>
                                                </div>

                                                <div className="mt-auto grid grid-cols-2 gap-2.5 pt-5">
                                                    <Button href={`/stalls/${stall.id}`} variant="outline" size="sm">
                                                        Inspect
                                                    </Button>
                                                    <Button href={`/apply?stall_id=${stall.id}`} variant="primary" size="sm">
                                                        Apply now
                                                    </Button>
                                                </div>
                                            </div>
                                        </Card>
                                    </motion.div>
                                );
                            })}
                        </motion.div>
                    </Container>
                </section>
            )}

            {/* 5. Sticky Pinned Scrollytelling — How to Lease in 3 Steps */}
            <section className="editorial-grid-bg relative border-b border-white/10 bg-[#090c0a] py-24 text-white sm:py-32">
                <Container>
                    <div className="grid gap-14 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
                        {/* Sticky Left Editorial Column */}
                        <div className="space-y-6 lg:sticky lg:top-28">
                            <p className="font-mono text-caption font-bold uppercase tracking-[0.18em] text-emerald-400">
                                03 // Leasing Workflow
                            </p>
                            <h2 className="font-display text-[clamp(2.25rem,4.5vw,3.75rem)] font-extrabold leading-[1.0] tracking-[-0.035em] text-white">
                                From vacant stall to active lease in{' '}
                                <span className="text-palengke-yellow">three steps.</span>
                            </h2>
                            <p className="max-w-md text-body text-white/70">
                                No guesswork, no middlemen. Every application is reviewed directly by the Basista MEEDO
                                office with transparent status updates from submission to Official Receipt.
                            </p>
                            <div className="flex flex-wrap gap-3 pt-2">
                                <Link
                                    href="/apply"
                                    className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-palengke-yellow px-6 py-3 font-display text-body-sm font-bold text-[#090c0a] transition hover:bg-amber-300">
                                    Start Application
                                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                                </Link>
                                <Link
                                    href="/track"
                                    className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/20 px-6 py-3 font-display text-body-sm font-bold text-white transition hover:border-white/40 hover:bg-white/5">
                                    Track Status
                                </Link>
                            </div>
                        </div>

                        {/* Scrolling Right Oversized Numbered Cards */}
                        <ol className="space-y-6">
                            {HOW_TO_APPLY_STEPS.map((step) => (
                                <motion.li
                                    key={step.number}
                                    variants={fadeUp}
                                    initial="hidden"
                                    whileInView="visible"
                                    viewport={{ once: true, amount: 0.35 }}
                                    className="group relative overflow-hidden rounded-panel border border-white/12 bg-white/[0.03] p-7 backdrop-blur-sm transition-colors duration-300 hover:border-emerald-400/40 hover:bg-white/[0.05] sm:p-9">
                                    <div className="flex items-center justify-between gap-4">
                                        <span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-400">
                                            STEP {step.number} // {step.tag}
                                        </span>
                                        <span
                                            aria-hidden="true"
                                            className="font-display text-5xl font-extrabold leading-none tracking-tighter text-white/10 transition-colors duration-300 group-hover:text-emerald-400/30">
                                            {step.number}
                                        </span>
                                    </div>
                                    <h3 className="mt-4 font-display text-h2 font-bold tracking-tight text-white">
                                        {step.title}
                                    </h3>
                                    <p className="mt-3 text-body-sm leading-relaxed text-white/70">{step.body}</p>
                                </motion.li>
                            ))}
                        </ol>
                    </div>
                </Container>
            </section>

            {/* 6. Municipal KPI Strip & Heritage MEEDO Support Card */}
            <Container className="space-y-12 py-16 sm:py-20">
                <motion.div
                    variants={staggerContainer(0.05)}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.2 }}
                    className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <motion.div variants={fadeUp}>
                        <StatCard
                            icon={<Store className="size-5" />}
                            label="Registered stalls"
                            value={totalStalls}
                            hint={`Across ${sections.length} trade zones`}
                            tone="primary"
                        />
                    </motion.div>
                    <motion.div variants={fadeUp}>
                        <StatCard
                            icon={<DoorOpen className="size-5" />}
                            label="Open for lease"
                            value={availableStalls}
                            hint="Ready for turnover"
                            tone="success"
                        />
                    </motion.div>
                    <motion.div variants={fadeUp}>
                        <StatCard
                            icon={<Users className="size-5" />}
                            label="Active stallholders"
                            value={occupiedStalls}
                            hint={`${occupancyRate}% market occupancy`}
                            tone="info"
                        />
                    </motion.div>
                    <motion.div variants={fadeUp}>
                        <StatCard
                            icon={<Receipt className="size-5" />}
                            label="Treasury cashier"
                            value="Ready"
                            hint="Cash & GCash/Maya accepted"
                            tone="accent"
                        />
                    </motion.div>
                </motion.div>

                <motion.div
                    variants={fadeUp}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.2 }}>
                    <Card className="overflow-hidden border-border">
                        <div className="grid items-center gap-8 p-6 sm:p-10 lg:grid-cols-[1.2fr_0.8fr]">
                            <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                                <div className="mx-auto flex shrink-0 items-center gap-2 sm:mx-0 sm:flex-col">
                                    <BasistaSeal size="xl" />
                                    <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-muted px-2.5 py-1 text-[11px] font-semibold text-muted-foreground">
                                        <img
                                            src="/images/pangasinan-seal.png"
                                            alt="Province of Pangasinan Seal"
                                            className="size-4 object-contain"
                                        />
                                        <span>2nd District &middot; 13 Brgys</span>
                                    </div>
                                </div>
                                <div className="space-y-3 text-center sm:text-left">
                                    <Badge tone="primary" dot>
                                        Bayan ng Basista &middot; Lalawigan ng Pangasinan
                                    </Badge>
                                    <h2 className="font-display text-h2 font-extrabold tracking-tight text-foreground">
                                        Official Municipal Public Market
                                    </h2>
                                    <p className="text-body-sm text-muted-foreground">
                                        Serving Basista&apos;s 13 barangays in the 2nd Congressional District of Pangasinan.
                                        Operated by the Municipal Economic Enterprise Development Office (MEEDO) under Republic
                                        Act 7160 and the Basista Municipal Revenue Code.
                                    </p>
                                    <div className="flex flex-wrap justify-center gap-4 pt-1 text-caption font-semibold text-foreground sm:justify-start">
                                        <span className="inline-flex items-center gap-1.5">
                                            <ShieldCheck className="size-4 text-primary" aria-hidden="true" />
                                            Official Municipal Tariffs
                                        </span>
                                        <span className="inline-flex items-center gap-1.5">
                                            <Receipt className="size-4 text-palengke-terracotta" aria-hidden="true" />
                                            Verified Official Receipts
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-3 rounded-card border border-border bg-surface-muted/65 p-6 text-body-sm">
                                <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-primary">
                                    Visit or Contact MEEDO
                                </p>
                                <div className="space-y-2.5 text-foreground">
                                    <p className="flex items-start gap-2.5">
                                        <MapPin className="mt-0.5 size-4 shrink-0 text-palengke-terracotta" aria-hidden="true" />
                                        <span>Poblacion, Basista, 2422 Pangasinan (29 km from Lingayen)</span>
                                    </p>
                                    <p className="flex items-start gap-2.5">
                                        <Clock className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                                        <span>Market Hours: Daily, 4:00 AM – 7:00 PM (MEEDO Office: Mon–Fri, 8 AM – 5 PM)</span>
                                    </p>
                                    <p className="flex items-start gap-2.5">
                                        <Phone className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                                        <span>(075) 522-0000 &middot; meedo@basista.gov.ph</span>
                                    </p>
                                </div>
                                <div className="flex flex-wrap items-center gap-4 pt-2">
                                    <a
                                        href="https://www.google.com/maps/search/?api=1&query=Basista+Public+Market+Pangasinan"
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-1.5 text-caption font-bold text-primary hover:underline">
                                        Google Maps
                                        <ExternalLink className="size-3.5" aria-hidden="true" />
                                    </a>
                                    <a
                                        href="https://www.pangasinan.gov.ph/city-municipalities/basista/"
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-1.5 text-caption font-bold text-muted-foreground hover:text-foreground hover:underline">
                                        Province of Pangasinan Profile
                                        <ExternalLink className="size-3.5" aria-hidden="true" />
                                    </a>
                                </div>
                            </div>
                        </div>
                    </Card>
                </motion.div>
            </Container>
        </PublicLayout>
    );
}
