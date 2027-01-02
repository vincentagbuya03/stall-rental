import React, { useEffect, useRef, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { AnimatePresence, motion } from 'motion/react';
import {
    Building2,
    FilePenLine,
    FilterX,
    LayoutGrid,
    Map,
    MapPin,
    Maximize2,
    Search,
    X,
} from 'lucide-react';
import PublicLayout from '../../Layouts/PublicLayout';
import MarketFloorPlan2D from '../../Components/MarketFloorPlan2D';
import { Badge, Button, Card, Container, Input, Select } from '../../Components/ui';
import { cn } from '../../lib/cn';
import { useLenisLock } from '../../lib/lenis';
import { DURATION, EASE_OUT, fadeUp, hoverLift, staggerContainer, useReducedMotion } from '../../lib/motion';
import { peso, sectionCategory, stallStatus } from '../../lib/status';

/* Floor map tiles encode STATUS ONLY:
   green = vacant, muted blue = occupied, orange = reserved / under maintenance */
const MAP_TILE_STATUS = {
    available:
        'border-2 border-success bg-success-soft text-success-soft-foreground shadow-soft hover:bg-primary-700 hover:border-primary-700 hover:text-white hover:shadow-card',
    occupied:
        'border border-info/25 bg-info-soft/50 text-info-soft-foreground/80 opacity-85 hover:opacity-100 hover:border-info hover:bg-info-soft',
    reserved:
        'border border-accent/45 bg-accent-soft text-accent-soft-foreground hover:border-accent hover:bg-accent hover:text-white',
    under_maintenance:
        'border border-accent/45 bg-accent-soft text-accent-soft-foreground hover:border-accent hover:bg-accent hover:text-white',
};

const MAP_LEGEND = [
    { label: 'Vacant (Available)', dot: 'bg-success', ring: 'ring-success/30' },
    { label: 'Occupied', dot: 'bg-info/70', ring: 'ring-info/25' },
    { label: 'Reserved / Maintenance', dot: 'bg-accent', ring: 'ring-accent/30' },
];

export default function Stalls({ stalls, allStalls = [], sections = [], sectionId, status, search }) {
    const prefersReducedMotion = useReducedMotion();
    const [viewMode, setViewMode] = useState('map');
    const [selectedStall, setSelectedStall] = useState(null);
    const [filtering, setFiltering] = useState(false);
    const closeDrawerBtnRef = useRef(null);

    useLenisLock(Boolean(selectedStall));

    const floorPlanStalls = allStalls.length > 0 ? allStalls : stalls?.data ?? [];
    const hasActiveFilter = Boolean(sectionId || status || search);
    const matchingIds = hasActiveFilter ? new Set((stalls?.data ?? []).map((s) => s.id)) : null;

    const [formState, setFormState] = useState({
        search: search || '',
        section_id: sectionId || '',
        status: status || '',
    });

    const handleFilterSubmit = (event) => {
        event.preventDefault();
        router.get('/stalls', formState, {
            preserveState: true,
            onStart: () => setFiltering(true),
            onFinish: () => setFiltering(false),
        });
    };

    const handleReset = () => {
        setFormState({ search: '', section_id: '', status: '' });
        router.get('/stalls', {}, {
            preserveState: true,
            onStart: () => setFiltering(true),
            onFinish: () => setFiltering(false),
        });
    };

    useEffect(() => {
        if (!selectedStall) {
            return undefined;
        }
        closeDrawerBtnRef.current?.focus();
        const onKeyDown = (event) => {
            if (event.key === 'Escape') {
                setSelectedStall(null);
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [selectedStall]);

    const selectedMeta = selectedStall ? stallStatus(selectedStall.status) : null;
    const selectedCat = selectedStall ? sectionCategory(selectedStall.section) : null;

    return (
        <PublicLayout>
            <Head title="Stalls & Interactive Floor Map - Basista Public Market" />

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
                    <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
                        <div className="max-w-2xl">
                            <p className="text-caption font-extrabold uppercase tracking-[0.16em] text-palengke-yellow">
                                Basista Public Market · Pangasinan
                            </p>
                            <h1 className="mt-2 font-display text-h1 text-white drop-shadow-sm">
                                Mapa at Talaan ng mga Puwesto
                            </h1>
                            <p className="mt-2 text-body text-white/90">
                                Click any stall tile on the floor map to inspect dimensions, official lease rates, and apply
                                online.
                            </p>
                        </div>
                        <Button href="/apply" variant="sun" size="md" leftIcon={<FilePenLine className="size-4" />}>
                            Apply for a stall
                        </Button>
                    </div>
                </Container>
                <div className="awning-stripe awning-green relative z-10" aria-hidden="true" />
            </section>

            <Container className="py-8 sm:py-10">
                {/* Filter & View Switcher */}
                <Card padding="md">
                    <search>
                        <form onSubmit={handleFilterSubmit} className="grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            <Input
                                label="Search stall or location"
                                type="search"
                                value={formState.search}
                                onChange={(e) => setFormState({ ...formState, search: e.target.value })}
                                placeholder="e.g. WET-M01 or East Gate"
                                autoComplete="off"
                                spellCheck={false}
                                leftIcon={<Search className="size-4" />}
                            />

                            <Select
                                label="Market section"
                                value={formState.section_id}
                                onChange={(e) => setFormState({ ...formState, section_id: e.target.value })}
                                placeholder="All market sections"
                                options={sections.map((section) => ({
                                    value: String(section.id),
                                    label: `${section.name} (${section.code})`,
                                }))}
                            />

                            <Select
                                label="Occupancy status"
                                value={formState.status}
                                onChange={(e) => setFormState({ ...formState, status: e.target.value })}
                                placeholder="All statuses"
                                options={[
                                    { value: 'available', label: 'Vacant (Available)' },
                                    { value: 'occupied', label: 'Occupied' },
                                    { value: 'under_maintenance', label: 'Under maintenance' },
                                    { value: 'reserved', label: 'Reserved' },
                                ]}
                            />

                            <div className="flex gap-2">
                                <Button type="submit" variant="primary" loading={filtering} className="flex-1">
                                    Filter stalls
                                </Button>
                                <Button type="button" variant="outline" onClick={handleReset}>
                                    Reset
                                </Button>
                            </div>
                        </form>
                    </search>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                        <div className="inline-flex rounded-control border border-border bg-surface-muted p-1" role="group" aria-label="View mode">
                            <button
                                type="button"
                                onClick={() => setViewMode('map')}
                                aria-pressed={viewMode === 'map'}
                                className={cn(
                                    'inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-body-sm font-semibold transition',
                                    viewMode === 'map'
                                        ? 'bg-primary-700 text-white shadow-soft'
                                        : 'text-muted-foreground hover:text-foreground',
                                )}>
                                <Map className="size-4" aria-hidden="true" />
                                Interactive floor map
                            </button>
                            <button
                                type="button"
                                onClick={() => setViewMode('grid')}
                                aria-pressed={viewMode === 'grid'}
                                className={cn(
                                    'inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-body-sm font-semibold transition',
                                    viewMode === 'grid'
                                        ? 'bg-primary-700 text-white shadow-soft'
                                        : 'text-muted-foreground hover:text-foreground',
                                )}>
                                <LayoutGrid className="size-4" aria-hidden="true" />
                                Card directory
                            </button>
                        </div>

                        <p className="text-body-sm text-muted-foreground">
                            Showing <span className="font-bold text-foreground">{stalls.total}</span> registered stalls
                        </p>
                    </div>
                </Card>

                {/* Interactive 2D Architectural Floor Plan View */}
                {viewMode === 'map' && (
                    <section className="mt-8 space-y-4">
                        <MarketFloorPlan2D
                            stalls={floorPlanStalls}
                            matchingIds={matchingIds}
                            selectedStallId={selectedStall?.id ?? null}
                            onSelectStall={setSelectedStall}
                        />
                    </section>
                )}

                {/* Card Directory View */}
                {viewMode === 'grid' && (
                    <motion.div
                        variants={staggerContainer(0.04)}
                        initial="hidden"
                        animate="visible"
                        className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {stalls.data && stalls.data.length > 0 ? (
                            stalls.data.map((stall) => {
                                const meta = stallStatus(stall.status);
                                const cat = sectionCategory(stall.section);

                                return (
                                    <motion.div key={stall.id} variants={fadeUp} {...hoverLift}>
                                        <Card className="flex h-full flex-col overflow-hidden hover:border-border-strong hover:shadow-card-hover">
                                            <div className={cn('awning-stripe', `awning-${cat.tone}`)} aria-hidden="true" />
                                            <div className="flex flex-1 flex-col p-5 pt-6">
                                                <div className="flex items-center justify-between gap-2">
                                                    <Badge tone={meta.tone} dot={meta.dot}>
                                                        {meta.label}
                                                    </Badge>
                                                    <Badge tone={cat.tone} size="sm">
                                                        {stall.section?.code}
                                                    </Badge>
                                                </div>

                                                <h2 className="mt-4 font-display text-h3 text-foreground">{stall.stall_number}</h2>
                                                <p className="text-body-sm text-muted-foreground">{stall.section?.name}</p>

                                                <dl className="mt-4 space-y-2 rounded-control border border-border bg-surface-muted/60 p-3.5 text-body-sm">
                                                    <div className="flex justify-between gap-4">
                                                        <dt className="text-muted-foreground">Floor area</dt>
                                                        <dd className="font-semibold text-foreground">{stall.size_sqm} m²</dd>
                                                    </div>
                                                    <div className="flex justify-between gap-4">
                                                        <dt className="text-muted-foreground">Monthly rent</dt>
                                                        <dd className="font-bold text-primary">{peso(stall.monthly_rate)}</dd>
                                                    </div>
                                                </dl>

                                                <div className="mt-auto pt-5">
                                                    {stall.status === 'available' ? (
                                                        <div className="grid grid-cols-2 gap-2">
                                                            <Button
                                                                type="button"
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={() => setSelectedStall(stall)}>
                                                                Inspect
                                                            </Button>
                                                            <Button href={`/apply?stall_id=${stall.id}`} variant="primary" size="sm">
                                                                Apply now
                                                            </Button>
                                                        </div>
                                                    ) : (
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            size="sm"
                                                            className="w-full"
                                                            onClick={() => setSelectedStall(stall)}>
                                                            View details
                                                        </Button>
                                                    )}
                                                </div>
                                            </div>
                                        </Card>
                                    </motion.div>
                                );
                            })
                        ) : (
                            <Card padding="lg" className="col-span-full border-dashed text-center">
                                <FilterX className="mx-auto size-10 text-muted-foreground" aria-hidden="true" />
                                <h2 className="mt-3 font-display text-h4 text-foreground">No stalls match your filters</h2>
                                <p className="mt-1 text-body-sm text-muted-foreground">
                                    Try clearing the search keywords or selecting another market section.
                                </p>
                                <div className="mt-5">
                                    <Button type="button" onClick={handleReset}>
                                        Clear all filters
                                    </Button>
                                </div>
                            </Card>
                        )}
                    </motion.div>
                )}

                {/* Pagination */}
                {stalls.links && stalls.links.length > 3 && (
                    <nav className="mt-8 flex flex-wrap items-center justify-center gap-1.5" aria-label="Pagination">
                        {stalls.links.map((link, index) => (
                            <Link
                                key={index}
                                href={link.url || '#'}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                                aria-current={link.active ? 'page' : undefined}
                                className={cn(
                                    'rounded-control border px-3.5 py-2 text-body-sm font-semibold transition',
                                    link.active
                                        ? 'border-primary-700 bg-primary-700 text-white shadow-soft'
                                        : !link.url
                                          ? 'pointer-events-none border-border opacity-40'
                                          : 'border-border bg-surface text-foreground hover:bg-surface-muted',
                                )}
                            />
                        ))}
                    </nav>
                )}
            </Container>

            {/* Slide-In Stall Detail Panel */}
            <AnimatePresence>
                {selectedStall && (
                    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-labelledby="drawer-stall-title">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1, transition: { duration: DURATION.fast, ease: EASE_OUT } }}
                            exit={{ opacity: 0, transition: { duration: DURATION.fast, ease: EASE_OUT } }}
                            onClick={() => setSelectedStall(null)}
                            aria-hidden="true"
                            className="fixed inset-0 bg-foreground/45 backdrop-blur-xs"
                        />

                        <motion.aside
                            initial={prefersReducedMotion ? { opacity: 0 } : { x: '100%' }}
                            animate={prefersReducedMotion ? { opacity: 1 } : { x: 0, transition: { duration: DURATION.base, ease: EASE_OUT } }}
                            exit={prefersReducedMotion ? { opacity: 0 } : { x: '100%', transition: { duration: DURATION.fast, ease: EASE_OUT } }}
                            className="relative z-10 flex h-full w-full max-w-md flex-col overflow-hidden border-l border-border bg-surface text-foreground shadow-overlay">
                            <div className={cn('awning-stripe shrink-0', `awning-${selectedCat.tone}`)} aria-hidden="true" />

                            <div className="flex items-start justify-between gap-4 border-b border-border px-6 pt-6 pb-5">
                                <div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <Badge tone={selectedMeta.tone} dot={selectedMeta.dot}>
                                            {selectedMeta.label}
                                        </Badge>
                                        <Badge tone={selectedCat.tone} size="sm">
                                            {selectedStall.section?.name}
                                        </Badge>
                                    </div>
                                    <h2 id="drawer-stall-title" className="mt-3 font-display text-h2 text-foreground">
                                        Stall {selectedStall.stall_number}
                                    </h2>
                                    <p className="text-body-sm text-muted-foreground">
                                        {selectedStall.section?.floor ?? 'Ground Floor'} · Basista Public Market
                                    </p>
                                </div>
                                <button
                                    ref={closeDrawerBtnRef}
                                    type="button"
                                    onClick={() => setSelectedStall(null)}
                                    aria-label="Close stall details"
                                    className="grid size-9 shrink-0 place-items-center rounded-control text-muted-foreground transition hover:bg-surface-muted hover:text-foreground">
                                    <X className="size-5" aria-hidden="true" />
                                </button>
                            </div>

                            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-6">
                                <div className="rounded-card border border-border bg-surface-muted/60 p-4">
                                    <p className="text-caption font-bold uppercase tracking-wider text-muted-foreground">
                                        Official Monthly Lease
                                    </p>
                                    <p className="mt-1 font-display text-h1 tabular-nums text-primary">
                                        {peso(selectedStall.monthly_rate)}
                                    </p>
                                    <p className="mt-0.5 text-caption text-muted-foreground">
                                        Daily option: {peso(selectedStall.daily_rate ?? selectedStall.monthly_rate / 30)} / day
                                    </p>
                                </div>

                                <dl className="grid grid-cols-2 gap-3 text-body-sm">
                                    <div className="rounded-control border border-border bg-surface p-3.5">
                                        <dt className="flex items-center gap-1.5 text-caption text-muted-foreground">
                                            <Maximize2 className="size-3.5" aria-hidden="true" />
                                            Floor area
                                        </dt>
                                        <dd className="mt-1 font-display text-h4 text-foreground">
                                            {selectedStall.size_sqm} m²
                                        </dd>
                                    </div>
                                    <div className="rounded-control border border-border bg-surface p-3.5">
                                        <dt className="text-caption text-muted-foreground">Section code</dt>
                                        <dd className="mt-1 font-display text-h4 text-foreground">
                                            {selectedStall.section?.code}
                                        </dd>
                                    </div>
                                </dl>

                                <div className="rounded-control border border-border bg-surface-muted/40 p-4 text-body-sm">
                                    <p className="text-caption font-bold uppercase tracking-wide text-muted-foreground">
                                        Location notes
                                    </p>
                                    <p className="mt-1 text-foreground">
                                        {selectedStall.location_notes ||
                                            'Centrally located within the Basista Public Market aisle with standard pedestrian foot traffic.'}
                                    </p>
                                </div>
                            </div>

                            <div className="flex flex-col gap-2.5 border-t border-border bg-surface-muted/50 px-6 py-4">
                                {selectedStall.status === 'available' && (
                                    <Button
                                        href={`/apply?stall_id=${selectedStall.id}`}
                                        variant="primary"
                                        size="lg"
                                        leftIcon={<FilePenLine className="size-4" />}
                                        className="w-full">
                                        Apply now for Stall {selectedStall.stall_number}
                                    </Button>
                                )}
                                <Button href={`/stalls/${selectedStall.id}`} variant="outline" size="md" className="w-full">
                                    View full specifications
                                </Button>
                            </div>
                        </motion.aside>
                    </div>
                )}
            </AnimatePresence>
        </PublicLayout>
    );
}
