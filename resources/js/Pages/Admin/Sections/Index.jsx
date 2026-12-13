import React, { useState } from 'react';
import { useForm } from '@inertiajs/react';
import { motion } from 'motion/react';
import { Layers, Plus } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import { Badge, Button, Card, Field, Input, Modal, inputBaseClass } from '../../../Components/ui';
import { cn } from '../../../lib/cn';
import { fadeUp, staggerContainer } from '../../../lib/motion';
import { peso, sectionCategory } from '../../../lib/status';

export default function SectionsIndex({ sections = [] }) {
    const [createOpen, setCreateOpen] = useState(false);
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        code: '',
        floor: 'Ground Floor',
        base_rate_per_sqm: '250',
        default_monthly_rate: '1800',
        description: '',
    });

    const handleSubmit = (event) => {
        event.preventDefault();
        post('/admin/sections', {
            onSuccess: () => {
                reset();
                setCreateOpen(false);
            },
        });
    };

    return (
        <AdminLayout
            title="Market Sections"
            description="Configure designated trade zones, wings, and base municipal lease tariffs."
            breadcrumbs={[{ label: 'Admin', href: '/admin/dashboard' }, { label: 'Market Sections' }]}
            headerActions={
                <Button variant="primary" size="sm" leftIcon={<Plus className="size-4" />} onClick={() => setCreateOpen(true)}>
                    Add Section
                </Button>
            }>
            <motion.div
                variants={staggerContainer(0.06)}
                initial="hidden"
                animate="visible"
                className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {sections.map((section) => {
                    const cat = sectionCategory(section);
                    return (
                        <motion.div key={section.id} variants={fadeUp}>
                            <Card interactive className="flex h-full flex-col overflow-hidden">
                                <div className={cn('awning-stripe', `awning-${cat.tone}`)} aria-hidden="true" />
                                <div className="flex flex-1 flex-col p-5 pt-6">
                                    <div className="flex items-center justify-between gap-2">
                                        <Badge tone={cat.tone} dot>
                                            {section.code}
                                        </Badge>
                                        <span className="text-caption font-semibold text-muted-foreground">
                                            {section.stalls_count ?? 0} stalls
                                        </span>
                                    </div>
                                    <h2 className="mt-3 font-display text-h4 text-foreground">{section.name}</h2>
                                    <p className="text-caption text-muted-foreground">{section.floor}</p>
                                    <p className="mt-2 line-clamp-2 text-body-sm text-muted-foreground">
                                        {section.description || 'Designated trade zone in Basista Public Market.'}
                                    </p>

                                    <dl className="mt-auto grid grid-cols-2 gap-2 pt-5 text-caption">
                                        <div className="rounded-control border border-border bg-surface-muted/60 p-2.5">
                                            <dt className="text-muted-foreground">Base / m²</dt>
                                            <dd className="mt-0.5 font-bold text-foreground">{peso(section.base_rate_per_sqm)}</dd>
                                        </div>
                                        <div className="rounded-control border border-border bg-surface-muted/60 p-2.5">
                                            <dt className="text-muted-foreground">Default / mo</dt>
                                            <dd className="mt-0.5 font-bold text-primary">{peso(section.default_monthly_rate)}</dd>
                                        </div>
                                    </dl>
                                </div>
                            </Card>
                        </motion.div>
                    );
                })}
            </motion.div>

            <Modal
                open={createOpen}
                onClose={() => setCreateOpen(false)}
                title="Add Market Section"
                description="Create a new designated trade zone for Basista Public Market."
                footer={
                    <>
                        <Button variant="outline" onClick={() => setCreateOpen(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" form="create-section-form" variant="primary" loading={processing} leftIcon={<Layers className="size-4" />}>
                            Save Section
                        </Button>
                    </>
                }>
                <form id="create-section-form" onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid gap-3 sm:grid-cols-2">
                        <Input label="Section Name" required value={data.name} onChange={(e) => setData('name', e.target.value)} placeholder="e.g. Organic Produce" error={errors.name} />
                        <Input label="Code" required value={data.code} onChange={(e) => setData('code', e.target.value)} placeholder="e.g. VEG-B" error={errors.code} />
                    </div>
                    <Input label="Floor / Wing" required value={data.floor} onChange={(e) => setData('floor', e.target.value)} error={errors.floor} />
                    <div className="grid gap-3 sm:grid-cols-2">
                        <Input label="Base Rate / m² (₱)" type="number" step="0.01" required value={data.base_rate_per_sqm} onChange={(e) => setData('base_rate_per_sqm', e.target.value)} error={errors.base_rate_per_sqm} />
                        <Input label="Default Monthly Rate (₱)" type="number" step="0.01" required value={data.default_monthly_rate} onChange={(e) => setData('default_monthly_rate', e.target.value)} error={errors.default_monthly_rate} />
                    </div>
                    <Field label="Description" htmlFor="sec-desc" error={errors.description}>
                        <textarea id="sec-desc" rows={3} value={data.description} onChange={(e) => setData('description', e.target.value)} className={inputBaseClass} />
                    </Field>
                </form>
            </Modal>
        </AdminLayout>
    );
}
