import React from 'react';
import { useForm } from '@inertiajs/react';
import { ArrowLeft, Save } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import { Alert, Button, Card, Field, Input, Select, inputBaseClass } from '../../../Components/ui';

export default function StallFormPage({ stall = null, sections = [] }) {
    const isEdit = Boolean(stall);

    const { data, setData, post, put, processing, errors } = useForm({
        stall_number: stall?.stall_number ?? '',
        market_section_id: stall?.market_section_id ? String(stall.market_section_id) : '',
        size_sqm: stall?.size_sqm ?? '',
        monthly_rate: stall?.monthly_rate ?? '',
        daily_rate: stall?.daily_rate ?? '',
        status: stall?.status ?? 'available',
        location_notes: stall?.location_notes ?? '',
    });

    const handleSubmit = (event) => {
        event.preventDefault();
        if (isEdit) {
            put(`/admin/stalls/${stall.id}`);
        } else {
            post('/admin/stalls');
        }
    };

    return (
        <AdminLayout
            title={isEdit ? `Edit Stall ${stall.stall_number}` : 'Add New Market Stall'}
            description={isEdit ? 'Update stall specifications, monthly tariff, or status.' : 'Register a new stall into Basista Public Market.'}
            breadcrumbs={[
                { label: 'Admin', href: '/admin/dashboard' },
                { label: 'Stall Inventory', href: '/admin/stalls' },
                { label: isEdit ? stall.stall_number : 'Create' },
            ]}
            headerActions={
                <Button href="/admin/stalls" variant="outline" size="sm" leftIcon={<ArrowLeft className="size-4" />}>
                    Back to Stalls
                </Button>
            }>
            <Card className="mx-auto max-w-3xl overflow-hidden">
                <div className="awning-stripe awning-green" aria-hidden="true" />
                <div className="p-6 pt-7 sm:p-8">
                    {Object.keys(errors).length > 0 && (
                        <div className="mb-6">
                            <Alert tone="error" title="Please fix the highlighted errors">
                                <ul className="list-disc space-y-1 pl-4">
                                    {Object.values(errors).map((err, i) => (
                                        <li key={i}>{err}</li>
                                    ))}
                                </ul>
                            </Alert>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Input
                                label="Stall Number / Code"
                                required
                                value={data.stall_number}
                                onChange={(e) => setData('stall_number', e.target.value)}
                                placeholder="e.g. WET-M05"
                                error={errors.stall_number}
                            />
                            <Select
                                label="Market Section"
                                required
                                value={data.market_section_id}
                                onChange={(e) => setData('market_section_id', e.target.value)}
                                placeholder="Select section"
                                error={errors.market_section_id}
                                options={sections.map((s) => ({ value: String(s.id), label: `${s.name} (${s.code})` }))}
                            />
                        </div>

                        <div className="grid gap-4 sm:grid-cols-3">
                            <Input
                                label="Floor Area (m²)"
                                type="number"
                                step="0.5"
                                min="1"
                                required
                                value={data.size_sqm}
                                onChange={(e) => setData('size_sqm', e.target.value)}
                                error={errors.size_sqm}
                            />
                            <Input
                                label="Monthly Rate (₱)"
                                type="number"
                                step="0.01"
                                min="0"
                                required
                                value={data.monthly_rate}
                                onChange={(e) => setData('monthly_rate', e.target.value)}
                                error={errors.monthly_rate}
                            />
                            <Input
                                label="Daily Rate (₱)"
                                type="number"
                                step="0.01"
                                min="0"
                                value={data.daily_rate}
                                onChange={(e) => setData('daily_rate', e.target.value)}
                                hint="Optional"
                                error={errors.daily_rate}
                            />
                        </div>

                        <Select
                            label="Status"
                            required
                            value={data.status}
                            onChange={(e) => setData('status', e.target.value)}
                            error={errors.status}
                            options={[
                                { value: 'available', label: 'Available (Vacant)' },
                                { value: 'occupied', label: 'Occupied' },
                                { value: 'under_maintenance', label: 'Under Maintenance' },
                                { value: 'reserved', label: 'Reserved' },
                            ]}
                        />

                        <Field label="Location Notes" htmlFor="location_notes" error={errors.location_notes}>
                            <textarea
                                id="location_notes"
                                rows={3}
                                value={data.location_notes}
                                onChange={(e) => setData('location_notes', e.target.value)}
                                placeholder="e.g. Near East Gate entrance, corner aisle with drainage access"
                                className={inputBaseClass}
                            />
                        </Field>

                        <div className="flex items-center justify-end gap-3 border-t border-border pt-5">
                            <Button href="/admin/stalls" variant="outline">
                                Cancel
                            </Button>
                            <Button type="submit" variant="primary" loading={processing} leftIcon={<Save className="size-4" />}>
                                {isEdit ? 'Save Changes' : 'Create Stall'}
                            </Button>
                        </div>
                    </form>
                </div>
            </Card>
        </AdminLayout>
    );
}
