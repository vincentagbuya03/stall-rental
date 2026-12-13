import React, { useEffect, useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import { animate, motion } from 'motion/react';
import {
    ArrowRight,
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
    Sparkles,
    Store,
    Users,
} from 'lucide-react';
import PublicLayout from '../../Layouts/PublicLayout';
import { Badge, BasistaSeal, Button, Card, Container, SectionHeading, StatCard } from '../../Components/ui';
import { cn } from '../../lib/cn';
import { DURATION, EASE_OUT, fadeUp, staggerContainer, useReducedMotion } from '../../lib/motion';
import { peso, sectionCategory } from '../../lib/status';

const MARQUEE_ITEMS = [
    'OPEN DAILY 4:00 AM – 7:00 PM',
    'PRESKONG BILIHIN SA BASISTA',
    'OFFICIAL MUNICIPAL LEASE RATES',
    'DIRECT MUNICIPAL STALL LEASING',
    'POBLACION, BASISTA, PANGASINAN',
    'ONLINE APPLICATION & TRACKING',
];

const CATEGORY_CARDS = [
    {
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
        title: 'Pick a vacant stall',
        body: 'Open our interactive Basista Market floor map, compare trade zones, and inspect official monthly rates.',
    },
    {
        number: '02',
        title: 'Apply online in minutes',
        body: 'Fill out the 4-step tenancy form with your barangay clearance, valid ID, and business details.',
    },
    {
        number: '03',
        title: 'Get approved & move in',
        body: 'Track MEEDO review in real time, sign your municipal lease contract, and start selling at the palengke.',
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
            duration: 0.7,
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

            {/* 1. Full-Bleed Palengke Photo Hero (zero scroll-jacking, crisp entrance) */}
            <section className="relative overflow-hidden bg-primary-950 text-white">
                <div className="pointer-events-none absolute inset-0" aria-hidden="true">
                    <img
                        src="/images/hero.jpg"
                        alt=""
                        className="size-full object-cover object-center"
                    />
                    <div
                        className="absolute inset-0"
                        style={{
                            background: 'linear-gradient(90deg, rgba(8, 35, 22, 0.78) 0%, rgba(8, 35, 22, 0.45) 45%, transparent 70%)',
                        }}
                    />
                </div>

                <Container className="relative z-10 pt-16 pb-28 sm:pt-24 sm:pb-36 lg:pt-28 lg:pb-40">
                    <motion.div
                        variants={staggerContainer(0.07)}
                        initial="hidden"
                        animate="visible"
                        className="max-w-3xl space-y-6">
                        <motion.div variants={fadeUp} className="flex flex-wrap items-center gap-2.5">
                            <span className="inline-flex items-center gap-2 rounded-full bg-palengke-yellow px-3.5 py-1.5 text-caption font-extrabold uppercase tracking-wider text-[#1c1a16] shadow-soft">
                                <Sparkles className="size-3.5" aria-hidden="true" />
                                Official Stall Rental Portal
                            </span>
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-black/45 px-3 py-1.5 text-caption font-semibold text-white ring-1 ring-white/25 backdrop-blur-sm">
                                <Clock className="size-3.5 text-palengke-yellow" aria-hidden="true" />
                                Open Daily 4 AM – 7 PM
                            </span>
                        </motion.div>

                        <motion.h1
                            variants={fadeUp}
                            style={{ textShadow: '0 2px 12px rgba(0, 0, 0, 0.45)' }}
                            className="font-display text-display leading-[1.02] text-white">
                            Ang Masiglang Palengke ng{' '}
                            <span className="text-palengke-yellow">Basista</span>
                        </motion.h1>

                        <motion.p
                            variants={fadeUp}
                            style={{ textShadow: '0 2px 12px rgba(0, 0, 0, 0.45)' }}
                            className="max-w-2xl text-body-lg font-medium text-white">
                            Find your market stall, view official municipal lease rates, apply online, and track monthly
                            payments—built for Basista&apos;s hardworking vendors and community.
                        </motion.p>

                        <motion.div variants={fadeUp} className="flex flex-wrap gap-3 pt-2">
                            <Button
                                href="/stalls"
                                variant="sun"
                                size="lg"
                                leftIcon={<MapPin className="size-4" />}>
                                Explore Floor Map
                            </Button>
                            <Button
                                href="/apply"
                                variant="accent"
                                size="lg"
                                leftIcon={<FilePenLine className="size-4" />}>
                                Apply for a Stall
                            </Button>
                        </motion.div>
                    </motion.div>
                </Container>
            </section>

            {/* Overlapping Live Occupancy Card */}
            <Container className="relative z-20 -mt-16 sm:-mt-20">
                <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0, transition: { duration: DURATION.slow, ease: EASE_OUT } }}>
                    <Card className="overflow-hidden border-border-strong/80 shadow-raised">
                        <div className="awning-stripe awning-green" aria-hidden="true" />
                        <div className="grid items-center gap-6 p-6 sm:p-8 lg:grid-cols-[1.2fr_1.5fr_auto]">
                            <div>
                                <p className="text-caption font-bold uppercase tracking-[0.16em] text-primary">
                                    Live Market Occupancy
                                </p>
                                <div className="mt-1 flex items-baseline gap-3">
                                    <p className="font-display text-h1 tabular-nums text-foreground">
                                        <CountUpNumber value={Number(occupancyRate)} suffix="%" />
                                    </p>
                                    <Badge tone="success" dot>
                                        {availableStalls} stalls open
                                    </Badge>
                                </div>
                                <div
                                    role="progressbar"
                                    aria-label="Market occupancy rate"
                                    aria-valuenow={occupancyRate}
                                    aria-valuemin={0}
                                    aria-valuemax={100}
                                    className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-surface-sunken">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${Math.min(100, Math.max(0, occupancyRate))}%` }}
                                        transition={{ duration: 0.7, ease: EASE_OUT }}
                                        className="h-full rounded-full bg-primary-700"
                                    />
                                </div>
                            </div>

                            <dl className="grid grid-cols-3 gap-3 text-center">
                                <div className="rounded-control border border-border bg-surface-muted/70 px-3 py-3.5">
                                    <dt className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                                        Total Stalls
                                    </dt>
                                    <dd className="mt-1 font-display text-h2 tabular-nums text-foreground">
                                        <CountUpNumber value={totalStalls} />
                                    </dd>
                                </div>
                                <div className="rounded-control border border-success/30 bg-success-soft/80 px-3 py-3.5">
                                    <dt className="text-[11px] font-bold uppercase tracking-wider text-success-soft-foreground">
                                        Vacant
                                    </dt>
                                    <dd className="mt-1 font-display text-h2 tabular-nums text-success-soft-foreground">
                                        <CountUpNumber value={availableStalls} />
                                    </dd>
                                </div>
                                <div className="rounded-control border border-info/25 bg-info-soft/75 px-3 py-3.5">
                                    <dt className="text-[11px] font-bold uppercase tracking-wider text-info-soft-foreground">
                                        Occupied
                                    </dt>
                                    <dd className="mt-1 font-display text-h2 tabular-nums text-info-soft-foreground">
                                        <CountUpNumber value={occupiedStalls} />
                                    </dd>
                                </div>
                            </dl>

                            <div className="flex flex-col gap-2 sm:flex-row lg:flex-col">
                                <Button
                                    href="/stalls?status=available"
                                    variant="primary"
                                    size="md"
                                    rightIcon={<ArrowRight className="size-4" />}>
                                    View Vacant Stalls
                                </Button>
                                <Button href="/track" variant="outline" size="sm">
                                    Track Application
                                </Button>
                            </div>
                        </div>
                    </Card>
                </motion.div>
            </Container>

            {/* 2. Scrolling Palengke Marquee Strip (seamless leftward loop, pauses on hover or button) */}
            <div
                className={cn(
                    'palengke-marquee relative mt-10 flex items-center border-y border-palengke-yellow/40 bg-palengke-yellow py-3 text-[#1c1a16]',
                    marqueePaused && 'is-paused',
                )}>
                <div className="palengke-marquee-mask flex-1">
                    <div className="palengke-marquee-track font-display text-caption font-extrabold uppercase tracking-[0.16em]">
                        {[0, 1].map((copy) => (
                            <div key={copy} aria-hidden={copy === 1 ? 'true' : undefined} className="flex shrink-0 items-center">
                                {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
                                    <span key={`${copy}-${idx}`} className="inline-flex shrink-0 items-center gap-6 pr-6 whitespace-nowrap">
                                        <span>{item}</span>
                                        <span className="size-2 rounded-full bg-palengke-terracotta" aria-hidden="true" />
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
                    className="mr-3 inline-flex shrink-0 items-center gap-1 rounded-full bg-[#1c1a16]/10 px-2.5 py-1 text-[11px] font-bold text-[#1c1a16] transition hover:bg-[#1c1a16]/20">
                    {marqueePaused ? <Play className="size-3" aria-hidden="true" /> : <Pause className="size-3" aria-hidden="true" />}
                    <span className="hidden sm:inline">{marqueePaused ? 'Play' : 'Pause'}</span>
                </button>
            </div>

            {/* 3. Browse by Section — Large Palengke Photo Cards with Hover Zoom */}
            <section className="py-16 sm:py-20">
                <Container>
                    <motion.div
                        variants={fadeUp}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.3 }}>
                        <SectionHeading
                            eyebrow="Explore Trade Zones"
                            title="Browse by market section"
                            description="Step inside Basista's four lively market wings—each organized for cleanliness, easy foot traffic, and fair trade."
                            action={
                                <Button href="/stalls" variant="outline" size="sm" rightIcon={<ArrowRight className="size-4" />}>
                                    All sections
                                </Button>
                            }
                        />
                    </motion.div>

                    <motion.div
                        variants={staggerContainer(0.06)}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.15 }}
                        className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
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
                                        className="group relative flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-panel border border-border bg-primary-950 shadow-card transition duration-200 hover:-translate-y-1 hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                                        <img
                                            src={card.image}
                                            alt={card.title}
                                            loading="lazy"
                                            className="absolute inset-0 size-full object-cover transition duration-300 ease-smooth group-hover:scale-105"
                                        />
                                        <div
                                            className="absolute inset-0 bg-gradient-to-t from-[#11140f]/92 via-[#11140f]/35 to-transparent"
                                            aria-hidden="true"
                                        />
                                        <div className="relative z-10 flex items-center justify-between p-4 mb-auto">
                                            <span
                                                className={cn(
                                                    'grid size-10 place-items-center rounded-control text-white shadow-soft',
                                                    card.accent,
                                                )}
                                                aria-hidden="true">
                                                <Icon className="size-5" />
                                            </span>
                                            <span className="rounded-full bg-surface/95 px-3 py-1 text-caption font-bold text-foreground shadow-soft">
                                                {vacantCount} vacant
                                            </span>
                                        </div>

                                        <div className="relative z-10 p-5 text-white">
                                            <h3 className="font-display text-h3 text-white">{card.title}</h3>
                                            <p className="mt-1 text-body-sm text-white/85">{card.subtitle}</p>
                                            <span className="mt-3 inline-flex items-center gap-1.5 text-caption font-bold uppercase tracking-wider text-palengke-yellow">
                                                Browse stalls
                                                <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                                            </span>
                                        </div>
                                    </Link>
                                </motion.div>
                            );
                        })}
                    </motion.div>
                </Container>
            </section>

            {/* 4. Available Stalls with Striped Awning Top, Big Price & Tilt-on-Hover */}
            {featuredStalls && featuredStalls.length > 0 && (
                <section className="border-y border-border bg-surface-muted/70 py-16 sm:py-20">
                    <Container>
                        <SectionHeading
                            eyebrow="Turnover-Ready Stalls"
                            title="Available stalls for lease"
                            description="Freshly inspected stalls ready for immediate tenancy under official Basista Municipal Revenue Code rates."
                            action={
                                <Button
                                    href="/stalls?status=available"
                                    variant="primary"
                                    size="sm"
                                    rightIcon={<ArrowRight className="size-4" />}>
                                    See all available
                                </Button>
                            }
                        />

                        <motion.div
                            variants={staggerContainer(0.06)}
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, amount: 0.15 }}
                            className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {featuredStalls.map((stall) => {
                                const cat = sectionCategory(stall.section);

                                return (
                                    <motion.div
                                        key={stall.id}
                                        variants={fadeUp}
                                        className="h-full">
                                        <Card className="group flex h-full flex-col overflow-hidden border-border-strong/70 transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-primary/40 hover:shadow-card-hover">
                                            {/* Signature Striped Stall Awning */}
                                            <div className={cn('awning-stripe', `awning-${cat.tone}`)} aria-hidden="true" />

                                            <div className="flex flex-1 flex-col p-6 pt-7">
                                                <div className="flex items-center justify-between gap-2">
                                                    <Badge tone="success" dot>
                                                        Vacant
                                                    </Badge>
                                                    <Badge tone={cat.tone} size="sm">
                                                        {stall.section?.name}
                                                    </Badge>
                                                </div>

                                                <div className="mt-4">
                                                    <h3 className="font-display text-h3 text-foreground">
                                                        Stall {stall.stall_number}
                                                    </h3>
                                                    <p className="mt-0.5 text-caption text-muted-foreground">
                                                        {stall.size_sqm} m² floor area · {stall.location_notes || 'Main aisle'}
                                                    </p>
                                                </div>

                                                <div className="mt-5 rounded-control border border-border bg-surface-muted/70 px-4 py-3.5">
                                                    <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                                                        Official Monthly Lease
                                                    </p>
                                                    <p className="mt-0.5 font-display text-h2 tabular-nums text-primary">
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

            {/* 5. Full-Width Colored "How to Apply" Section with 3 Big Numbered Steps */}
            <section className="relative overflow-hidden bg-palengke-terracotta text-white">
                <div className="awning-stripe awning-green opacity-95" aria-hidden="true" />

                <Container className="py-16 sm:py-24">
                    <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                        <div className="max-w-2xl">
                            <p className="text-caption font-extrabold uppercase tracking-[0.18em] text-palengke-yellow">
                                Simple Municipal Process
                            </p>
                            <h2 className="mt-2 font-display text-h1 text-white">
                                How to rent a stall in 3 steps
                            </h2>
                            <p className="mt-2 text-body text-white/90">
                                No guesswork, no middlemen. Everything is evaluated directly by the Basista MEEDO office.
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-3">
                            <Button href="/apply" variant="sun" size="lg" rightIcon={<ArrowRight className="size-4" />}>
                                Start Application
                            </Button>
                            <Button
                                href="/track"
                                size="lg"
                                variant="outline"
                                className="border-white/35 bg-white/10 text-white hover:bg-white/20">
                                Track Status
                            </Button>
                        </div>
                    </div>

                    <motion.ol
                        variants={staggerContainer(0.08)}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.2 }}
                        className="mt-12 grid gap-6 md:grid-cols-3">
                        {HOW_TO_APPLY_STEPS.map((step) => (
                            <motion.li
                                key={step.number}
                                variants={fadeUp}
                                className="group rounded-panel border border-white/20 bg-black/15 p-6 backdrop-blur-xs transition-all duration-300 ease-out hover:-translate-y-1.5 hover:bg-black/25 hover:shadow-[0_14px_32px_rgba(0,0,0,0.22)] sm:p-7">
                                <span className="inline-grid size-14 place-items-center rounded-full bg-palengke-yellow font-display text-h3 font-extrabold text-[#1c1a16] shadow-soft transition-transform duration-300 ease-out group-hover:scale-110">
                                    {step.number}
                                </span>
                                <h3 className="mt-4 font-display text-h3 text-white">{step.title}</h3>
                                <p className="mt-2 text-body-sm leading-relaxed text-white/90">{step.body}</p>
                            </motion.li>
                        ))}
                    </motion.ol>
                </Container>
            </section>

            {/* Quick Municipal KPI Strip */}
            <Container className="py-14 space-y-12">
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
                            hint="Cash & GCash accepted"
                            tone="accent"
                        />
                    </motion.div>
                </motion.div>

                {/* Official Municipality of Basista, Pangasinan Heritage & Visit Card */}
                <motion.div
                    variants={fadeUp}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.2 }}>
                <Card className="overflow-hidden border-border-strong/70">
                    <div className="awning-stripe awning-green" aria-hidden="true" />
                    <div className="grid items-center gap-8 p-6 pt-8 sm:p-8 lg:grid-cols-[1.2fr_0.8fr]">
                        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                            <div className="mx-auto flex shrink-0 items-center gap-2 sm:mx-0 sm:flex-col">
                                <BasistaSeal size="xl" />
                                <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-muted px-2.5 py-1 text-[11px] font-semibold text-muted-foreground">
                                    <img
                                        src="/images/pangasinan-seal.png"
                                        alt="Province of Pangasinan Seal"
                                        className="size-4 object-contain"
                                    />
                                    <span>2nd District · 13 Brgys</span>
                                </div>
                            </div>
                            <div className="space-y-3 text-center sm:text-left">
                                <Badge tone="primary" dot>
                                    Bayan ng Basista · Lalawigan ng Pangasinan
                                </Badge>
                                <h2 className="font-display text-h2 text-foreground">
                                    Official Municipal Public Market
                                </h2>
                                <p className="text-body-sm text-muted-foreground">
                                    Serving Basista&apos;s 13 barangays in the 2nd Congressional District of Pangasinan.
                                    Operated by the Municipal Economic Enterprise Development Office (MEEDO) under Republic
                                    Act 7160 and the Basista Municipal Revenue Code.
                                </p>
                                <div className="flex flex-wrap justify-center gap-1.5 pt-1 sm:justify-start">
                                    {['Rice', 'Corn', 'Vegetables', 'Poultry', 'Handicrafts', 'Homemade Food'].map((product) => (
                                        <span
                                            key={product}
                                            className="rounded-full border border-border bg-surface-muted px-2.5 py-0.5 text-caption font-medium text-foreground">
                                            {product}
                                        </span>
                                    ))}
                                </div>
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

                        <div className="rounded-card border border-border bg-surface-muted/65 p-5 space-y-3 text-body-sm">
                            <p className="text-caption font-bold uppercase tracking-wider text-primary">
                                Visit or Contact MEEDO
                            </p>
                            <div className="space-y-2 text-foreground">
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
                                    <span>(075) 522-0000 · meedo@basista.gov.ph</span>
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
