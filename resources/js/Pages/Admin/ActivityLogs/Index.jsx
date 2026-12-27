import React, { useState } from 'react';
import { Link, router } from '@inertiajs/react';
import { motion } from 'motion/react';
import { Activity, CalendarClock, Download, Filter, ShieldCheck } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import { Badge, Button, Card, DataTable, Input, Select, StatCard } from '../../../Components/ui';
import { cn } from '../../../lib/cn';
import { fadeUp, staggerContainer } from '../../../lib/motion';

function formatTimestamp(value) {
    if (!value) {
        return '—';
    }
    return new Date(value).toLocaleString('en-PH', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

function roleTone(role) {
    if (role === 'admin') {
        return 'primary';
    }
    if (role === 'collector') {
        return 'info';
    }
    if (role === 'vendor') {
        return 'warning';
    }
    return 'neutral';
}

export default function ActivityLogsIndex({ logs, actions = [], stats = {}, filters = {} }) {
    const [form, setForm] = useState({
        search: filters.search || '',
        action: filters.action || '',
        from: filters.from || '',
        to: filters.to || '',
    });
    const [loading, setLoading] = useState(false);

    const applyFilters = (event) => {
        event.preventDefault();
        router.get('/admin/activity-logs', form, {
            preserveState: true,
            replace: true,
            onStart: () => setLoading(true),
            onFinish: () => setLoading(false),
        });
    };

    const resetFilters = () => {
        const cleared = { search: '', action: '', from: '', to: '' };
        setForm(cleared);
        router.get('/admin/activity-logs', {}, {
            preserveState: true,
            replace: true,
            onStart: () => setLoading(true),
            onFinish: () => setLoading(false),
        });
    };

    const exportParams = new URLSearchParams({ ...form, export: 'csv' }).toString();

    const columns = [
        {
            key: 'created_at',
            label: 'Timestamp',
            render: (row) => <span className="font-mono text-caption text-muted-foreground">{formatTimestamp(row.created_at)}</span>,
        },
        {
            key: 'user',
            label: 'User',
            render: (row) => (
                <div>
                    <div className="font-semibold text-foreground">{row.user?.name ?? 'System'}</div>
                    <Badge tone={roleTone(row.user?.role)} size="sm">
                        {row.user?.role ?? 'system'}
                    </Badge>
                </div>
            ),
        },
        {
            key: 'action',
            label: 'Action',
            render: (row) => (
                <Badge tone="neutral" size="sm">
                    <span className="font-mono">{row.action}</span>
                </Badge>
            ),
        },
        {
            key: 'description',
            label: 'Event Details',
            render: (row) => <span className="text-body-sm text-foreground">{row.description}</span>,
        },
        {
            key: 'ip_address',
            label: 'IP Address',
            align: 'right',
            render: (row) => <span className="font-mono text-caption text-muted-foreground">{row.ip_address || '—'}</span>,
        },
    ];

    return (
        <AdminLayout
            title="System Audit Logs"
            description="Immutable record of administrative, treasury, and vendor activity across the Basista Public Market system."
            breadcrumbs={[{ label: 'Admin', href: '/admin/dashboard' }, { label: 'Audit Logs' }]}
            headerActions={
                <a
                    href={`/admin/activity-logs?${exportParams}`}
                    className="btn-primary inline-flex min-h-10 items-center gap-2 rounded-control px-4 text-sm font-semibold shadow-soft">
                    <Download className="size-4" aria-hidden="true" />
                    Export Audit CSV
                </a>
            }>
            <motion.div
                variants={staggerContainer(0.06)}
                initial="hidden"
                animate="visible"
                className="grid gap-4 sm:grid-cols-3">
                <motion.div variants={fadeUp}>
                    <StatCard icon={<Activity className="size-5" />} label="Total Logged Events" value={stats.total ?? 0} tone="primary" />
                </motion.div>
                <motion.div variants={fadeUp}>
                    <StatCard icon={<CalendarClock className="size-5" />} label="Events Today" value={stats.today ?? 0} tone="success" />
                </motion.div>
                <motion.div variants={fadeUp}>
                    <StatCard icon={<ShieldCheck className="size-5" />} label="Tracked Action Types" value={stats.unique_actions ?? 0} tone="accent" />
                </motion.div>
            </motion.div>

            <Card padding="md">
                <form onSubmit={applyFilters} className="grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-5">
                    <Input
                        label="Search"
                        placeholder="User, email, or details…"
                        value={form.search}
                        onChange={(e) => setForm({ ...form, search: e.target.value })}
                    />
                    <Select
                        label="Action Type"
                        value={form.action}
                        onChange={(e) => setForm({ ...form, action: e.target.value })}
                        placeholder="All actions"
                        options={actions.map((item) => ({ value: item, label: item }))}
                    />
                    <Input
                        label="From Date"
                        type="date"
                        value={form.from}
                        onChange={(e) => setForm({ ...form, from: e.target.value })}
                    />
                    <Input
                        label="To Date"
                        type="date"
                        value={form.to}
                        onChange={(e) => setForm({ ...form, to: e.target.value })}
                    />
                    <div className="flex gap-2">
                        <Button type="submit" variant="primary" leftIcon={<Filter className="size-4" />} className="flex-1">
                            Filter
                        </Button>
                        <Button type="button" variant="outline" onClick={resetFilters}>
                            Reset
                        </Button>
                    </div>
                </form>
            </Card>

            <DataTable
                caption="System activity audit trail"
                columns={columns}
                data={logs?.data ?? []}
                loading={loading}
                skeletonRows={8}
                emptyTitle="No audit events match your filter"
                emptyDescription="Try clearing the date range or search query to inspect all system logs."
                emptyAction={
                    <Button variant="outline" size="sm" onClick={resetFilters}>
                        Reset filters
                    </Button>
                }
            />

            {logs?.links && logs.links.length > 3 && (
                <nav className="flex flex-wrap items-center justify-center gap-1.5" aria-label="Pagination">
                    {logs.links.map((link, index) => (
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
        </AdminLayout>
    );
}
