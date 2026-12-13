import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import { motion } from 'motion/react';
import { Bell, FileText, LayoutDashboard, Search, Store, Users, Wallet } from 'lucide-react';
import {
    Badge,
    Button,
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
    DataTable,
    Input,
    Modal,
    Select,
    Sidebar,
    StatCard,
    Tabs,
    Topbar,
    useToast,
} from '../../Components/ui';
import { fadeUp, hoverLift, staggerContainer, useReducedMotion } from '../../lib/motion';
import { useTheme } from '../../lib/theme';

const SEMANTIC_SWATCHES = [
    { label: 'Background', cls: 'bg-background text-foreground border border-border' },
    { label: 'Surface', cls: 'bg-surface text-foreground border border-border' },
    { label: 'Surface muted', cls: 'bg-surface-muted text-foreground border border-border' },
    { label: 'Surface sunken', cls: 'bg-surface-sunken text-foreground border border-border' },
    { label: 'Primary', cls: 'bg-primary text-primary-foreground' },
    { label: 'Primary soft', cls: 'bg-primary-soft text-primary-soft-foreground' },
    { label: 'Accent', cls: 'bg-accent text-accent-foreground' },
    { label: 'Accent soft', cls: 'bg-accent-soft text-accent-soft-foreground' },
    { label: 'Success', cls: 'bg-success text-white' },
    { label: 'Warning', cls: 'bg-warning text-white' },
    { label: 'Danger', cls: 'bg-danger text-white' },
    { label: 'Info', cls: 'bg-info text-white' },
];

const CATEGORIES = [
    { name: 'Wet market', tone: 'wet' },
    { name: 'Vegetables', tone: 'vegetables' },
    { name: 'Meat', tone: 'meat' },
    { name: 'Dry goods', tone: 'dry' },
];

const TYPE_SPECIMENS = [
    { name: 'Display', cls: 'font-display text-display', meta: 'Plus Jakarta Sans · -0.02em' },
    { name: 'Heading 1', cls: 'font-display text-h1', meta: 'Plus Jakarta Sans · -0.02em' },
    { name: 'Heading 2', cls: 'font-display text-h2', meta: 'Plus Jakarta Sans · -0.02em' },
    { name: 'Heading 3', cls: 'font-display text-h3', meta: 'Plus Jakarta Sans · 0' },
    { name: 'Heading 4', cls: 'font-display text-h4', meta: 'Plus Jakarta Sans · 0' },
    { name: 'Body LG', cls: 'text-body-lg', meta: 'Inter · 0' },
    { name: 'Body', cls: 'text-body', meta: 'Inter · 0' },
    { name: 'Body SM', cls: 'text-body-sm text-muted-foreground', meta: 'Inter · 0' },
    { name: 'Caption', cls: 'text-caption text-muted-foreground', meta: 'Inter · 0' },
];

const SAMPLE_STALLS = [
    { id: 1, code: 'W-01', section: 'Wet market', tone: 'wet', rent: 1800, status: 'Available' },
    { id: 2, code: 'V-04', section: 'Vegetables', tone: 'vegetables', rent: 1500, status: 'Occupied' },
    { id: 3, code: 'M-02', section: 'Meat', tone: 'meat', rent: 2400, status: 'Available' },
    { id: 4, code: 'D-09', section: 'Dry goods', tone: 'dry', rent: 1650, status: 'Reserved' },
];

const TABLE_COLUMNS = [
    { key: 'code', label: 'Stall', sortable: true },
    {
        key: 'section',
        label: 'Section',
        sortable: true,
        render: (row) => <Badge tone={row.tone} dot>{row.section}</Badge>,
    },
    {
        key: 'rent',
        label: 'Monthly Rent',
        align: 'right',
        sortable: true,
        render: (row) => `₱${row.rent.toLocaleString('en-PH', { minimumFractionDigits: 2 })}`,
    },
    {
        key: 'status',
        label: 'Status',
        render: (row) => (
            <Badge tone={row.status === 'Available' ? 'success' : row.status === 'Occupied' ? 'info' : 'warning'} dot>
                {row.status}
            </Badge>
        ),
    },
];

const DEMO_NAV = [
    {
        label: 'Operations',
        items: [
            { label: 'Dashboard', href: '/design-system', icon: LayoutDashboard, active: true },
            { label: 'Applications', href: '/admin/applications', icon: FileText, badge: 4 },
            { label: 'Stalls', href: '/admin/stalls', icon: Store },
            { label: 'Billings', href: '/admin/billings', icon: Wallet },
        ],
    },
];

export default function DesignSystem() {
    const { theme, resolvedTheme, setTheme } = useTheme();
    const prefersReducedMotion = useReducedMotion();
    const { notify } = useToast();

    const [replayKey, setReplayKey] = useState(0);
    const [modalOpen, setModalOpen] = useState(false);
    const [tableMode, setTableMode] = useState('data');
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

    return (
        <div className="min-h-screen bg-background text-foreground">
            <Head title="Design system & components" />

            <header className="sticky top-0 z-20 border-b border-border bg-surface/90 backdrop-blur-md">
                <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-page py-4">
                    <div>
                        <p className="text-caption font-semibold uppercase tracking-wider text-primary">Basista Public Market</p>
                        <h1 className="font-display text-h3 text-foreground">Design System &amp; Shared UI</h1>
                    </div>
                    <div className="flex items-center gap-3">
                        <div role="group" aria-label="Theme mode" className="inline-flex rounded-control border border-border bg-surface-muted p-1">
                            {['light', 'dark', 'system'].map((mode) => (
                                <button
                                    key={mode}
                                    type="button"
                                    onClick={() => setTheme(mode)}
                                    aria-pressed={theme === mode}
                                    className={`rounded-lg px-3 py-1.5 text-body-sm font-semibold capitalize transition ${
                                        theme === mode
                                            ? 'bg-primary text-primary-foreground shadow-soft'
                                            : 'text-muted-foreground hover:text-foreground'
                                    }`}>
                                    {mode}{mode === 'system' ? ` (${resolvedTheme})` : ''}
                                </button>
                            ))}
                        </div>
                        <Button href="/" variant="outline" size="sm">
                            Back to portal
                        </Button>
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-6xl space-y-14 px-page py-section">
                {/* Phase 1: Palette & Categories */}
                <section aria-labelledby="colors-heading" className="space-y-6">
                    <h2 id="colors-heading" className="font-display text-h2">Palette &amp; Categories</h2>
                    <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-4">
                        {SEMANTIC_SWATCHES.map((item) => (
                            <div key={item.label} className={`rounded-card p-4 ${item.cls}`}>
                                <p className="text-body-sm font-semibold">{item.label}</p>
                                <p className="mt-1 text-caption opacity-85">{item.cls.split(' ')[0]}</p>
                            </div>
                        ))}
                    </div>
                    <div className="flex flex-wrap gap-2.5">
                        {CATEGORIES.map((cat) => (
                            <Badge key={cat.name} tone={cat.tone} size="lg" dot>
                                {cat.name}
                            </Badge>
                        ))}
                    </div>
                </section>

                {/* Phase 2: StatCard + Buttons + Badges */}
                <section aria-labelledby="components-heading" className="space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <h2 id="components-heading" className="font-display text-h2">Shared Components (Phase 2)</h2>
                        <div className="flex flex-wrap gap-2">
                            <Button variant="primary" size="sm" onClick={() => setModalOpen(true)}>
                                Open Modal
                            </Button>
                            <Button
                                variant="accent"
                                size="sm"
                                leftIcon={<Bell className="size-4" />}
                                onClick={() =>
                                    notify({
                                        tone: 'success',
                                        title: 'Payment recorded',
                                        description: 'Official Receipt #2026-0412 saved for Stall W-01.',
                                    })
                                }>
                                Trigger Toast
                            </Button>
                        </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <StatCard icon={<Store className="size-5" />} label="Total stalls" value={19} hint="Across 6 sections" tone="primary" />
                        <StatCard icon={<Users className="size-5" />} label="Active tenants" value={11} trend="+2 this month" trendTone="positive" tone="info" />
                        <StatCard icon={<Wallet className="size-5" />} label="Collections" value={48250} prefix="₱" hint="Current month" tone="accent" />
                        <StatCard icon={<FileText className="size-5" />} label="Cashier status" value="Ready" hint="Cash & GCash" tone="success" />
                    </div>

                    <div className="grid gap-6 lg:grid-cols-2">
                        <Card>
                            <CardHeader>
                                <CardTitle>Buttons &amp; Badges</CardTitle>
                                <CardDescription>Warm, high-contrast variants for public and admin flows.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex flex-wrap gap-2.5">
                                    <Button variant="primary">Primary</Button>
                                    <Button variant="accent">Accent</Button>
                                    <Button variant="secondary">Secondary</Button>
                                    <Button variant="outline">Outline</Button>
                                    <Button variant="soft">Soft</Button>
                                    <Button variant="ghost">Ghost</Button>
                                    <Button variant="danger">Danger</Button>
                                    <Button variant="primary" loading>Saving</Button>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    <Badge tone="primary" dot>Active</Badge>
                                    <Badge tone="accent" dot>Pending</Badge>
                                    <Badge tone="success" dot>Paid</Badge>
                                    <Badge tone="warning" dot>Overdue</Badge>
                                    <Badge tone="danger" dot>Rejected</Badge>
                                    <Badge tone="info" dot>Under review</Badge>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Inputs &amp; Selects</CardTitle>
                                <CardDescription>Accessible labels, hints, icons, and validation states.</CardDescription>
                            </CardHeader>
                            <CardContent className="grid gap-4 sm:grid-cols-2">
                                <Input
                                    label="Search stall"
                                    placeholder="e.g. W-01 or Wet Market"
                                    leftIcon={<Search className="size-4" />}
                                />
                                <Select
                                    label="Market section"
                                    placeholder="All sections"
                                    options={[
                                        { value: 'wet', label: 'Wet market' },
                                        { value: 'vegetables', label: 'Vegetables' },
                                        { value: 'meat', label: 'Meat' },
                                        { value: 'dry', label: 'Dry goods' },
                                    ]}
                                />
                                <Input
                                    label="Monthly rate"
                                    defaultValue="1800"
                                    hint="Official municipal tariff"
                                />
                                <Input
                                    label="Reference code"
                                    defaultValue="APP-000"
                                    error="No application matched this reference."
                                />
                            </CardContent>
                        </Card>
                    </div>

                    {/* Tabs + DataTable */}
                    <Card padding="md">
                        <Tabs
                            ariaLabel="Component demos"
                            tabs={[
                                {
                                    value: 'table',
                                    label: 'DataTable',
                                    badge: SAMPLE_STALLS.length,
                                    content: (
                                        <div className="space-y-4">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <Button size="xs" variant={tableMode === 'data' ? 'primary' : 'outline'} onClick={() => setTableMode('data')}>
                                                    Loaded
                                                </Button>
                                                <Button size="xs" variant={tableMode === 'loading' ? 'primary' : 'outline'} onClick={() => setTableMode('loading')}>
                                                    Skeleton
                                                </Button>
                                                <Button size="xs" variant={tableMode === 'empty' ? 'primary' : 'outline'} onClick={() => setTableMode('empty')}>
                                                    Empty state
                                                </Button>
                                            </div>
                                            <DataTable
                                                caption="Sample market stalls"
                                                columns={TABLE_COLUMNS}
                                                data={tableMode === 'empty' ? [] : SAMPLE_STALLS}
                                                loading={tableMode === 'loading'}
                                                emptyTitle="No stalls match your filter"
                                                emptyDescription="Try clearing the search or choosing another market section."
                                                emptyAction={
                                                    <Button size="sm" variant="outline" onClick={() => setTableMode('data')}>
                                                        Reset filters
                                                    </Button>
                                                }
                                            />
                                        </div>
                                    ),
                                },
                                {
                                    value: 'shell',
                                    label: 'Sidebar & Topbar',
                                    content: (
                                        <div className="flex h-80 overflow-hidden rounded-card border border-border bg-background">
                                            <Sidebar
                                                brand={{ title: 'MEEDO Admin', subtitle: 'Basista Market' }}
                                                sections={DEMO_NAV}
                                                collapsed={sidebarCollapsed}
                                                onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
                                                mobileOpen={mobileSidebarOpen}
                                                onCloseMobile={() => setMobileSidebarOpen(false)}
                                                className="h-full"
                                            />
                                            <div className="flex min-w-0 flex-1 flex-col">
                                                <Topbar
                                                    breadcrumbs={[
                                                        { label: 'Admin', href: '/design-system' },
                                                        { label: 'Applications' },
                                                    ]}
                                                    onOpenMobileMenu={() => setMobileSidebarOpen(true)}
                                                    user={{ name: 'Maria Santos', role: 'Admin' }}
                                                    showThemeToggle={false}
                                                />
                                                <div className="p-6 text-body-sm text-muted-foreground">
                                                    Collapsible sidebar rail + sticky topbar preview ready for Phase 3 AdminLayout.
                                                </div>
                                            </div>
                                        </div>
                                    ),
                                },
                                {
                                    value: 'typography',
                                    label: 'Typography',
                                    content: (
                                        <div className="divide-y divide-border">
                                            {TYPE_SPECIMENS.map((item) => (
                                                <div key={item.name} className="flex flex-col justify-between gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-baseline">
                                                    <p className={item.cls}>{item.name} — Basista Public Market</p>
                                                    <span className="shrink-0 text-caption text-muted-foreground">{item.meta}</span>
                                                </div>
                                            ))}
                                        </div>
                                    ),
                                },
                            ]}
                        />
                    </Card>
                </section>

                {/* Motion demo */}
                <section aria-labelledby="motion-heading" className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 id="motion-heading" className="font-display text-h2">Motion &amp; Stagger</h2>
                            <p className="text-body-sm text-muted-foreground">
                                Reduced motion: <strong className="text-foreground">{prefersReducedMotion ? 'Enabled' : 'Disabled'}</strong>
                            </p>
                        </div>
                        <Button variant="accent" size="sm" onClick={() => setReplayKey((k) => k + 1)}>
                            Replay stagger
                        </Button>
                    </div>

                    <motion.div
                        key={replayKey}
                        variants={staggerContainer(0.05)}
                        initial="hidden"
                        animate="visible"
                        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {Array.from({ length: 6 }, (_, i) => (
                            <motion.div
                                key={i}
                                variants={fadeUp}
                                {...hoverLift}
                                className="rounded-card border border-border bg-surface p-card shadow-card">
                                <p className="text-caption font-semibold text-primary">Stall A-0{i + 1}</p>
                                <p className="mt-1 font-display text-h4">Staggered Card {i + 1}</p>
                                <p className="mt-1 text-body-sm text-muted-foreground">Hover to lift 3px in 150ms ease-out.</p>
                            </motion.div>
                        ))}
                    </motion.div>
                </section>
            </main>

            <Modal
                open={modalOpen}
                onClose={() => setModalOpen(false)}
                title="Confirm Stall Assignment"
                description="Native HTML <dialog> with focus management, Esc close, and backdrop dismiss."
                footer={
                    <>
                        <Button variant="outline" onClick={() => setModalOpen(false)}>
                            Cancel
                        </Button>
                        <Button
                            variant="primary"
                            onClick={() => {
                                setModalOpen(false);
                                notify({ tone: 'success', title: 'Stall assigned', description: 'Contract draft created.' });
                            }}>
                            Approve &amp; Assign
                        </Button>
                    </>
                }>
                <p className="text-body-sm text-muted-foreground">
                    Assigning <strong className="text-foreground">Stall W-01 (Wet Market)</strong> will generate a lease
                    contract and notify the applicant.
                </p>
            </Modal>
        </div>
    );
}
