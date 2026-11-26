import React from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import PublicLayout from '../../Layouts/PublicLayout';
import { Alert, Button, Card, Container, Field, inputClass } from '../../Components/ui';
import { peso } from '../../lib/status';

const fileClass =
    'block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-emerald-700 hover:file:bg-emerald-100';

function SectionLegend({ step, title }) {
    return (
        <legend className="mb-5 flex w-full items-center gap-2.5 border-b border-slate-100 pb-3 text-sm font-bold uppercase tracking-wide text-slate-900">
            <span className="grid size-7 place-items-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-700" aria-hidden="true">
                {step}
            </span>
            {title}
        </legend>
    );
}

export default function Apply({ sections, availableStalls, selectedStall }) {
    const { auth } = usePage().props;
    const user = auth?.user;

    const { data, setData, post, processing, errors } = useForm({
        preferred_section_id: selectedStall?.market_section_id ?? '',
        preferred_stall_id: selectedStall?.id ?? '',
        applicant_name: user?.name ?? '',
        phone: user?.phone ?? '',
        email: user?.email ?? '',
        address: user?.address ?? '',
        business_name: user?.business_name ?? '',
        business_type: '',
        valid_id: null,
        barangay_clearance: null,
        dti_permit: null,
        id_photo: null,
        terms: false,
    });

    const handleSubmit = (event) => {
        event.preventDefault();
        post('/apply', { forceFormData: true });
    };

    const errorList = Object.values(errors);

    return (
        <PublicLayout>
            <Head title="Apply for Market Stall - Basista Public Market" />

            <section className="border-b border-slate-800 bg-slate-950 py-12 text-white">
                <Container>
                    <div className="max-w-3xl">
                        <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-400">Basista Public Market</p>
                        <h1 className="mt-2 text-3xl font-bold tracking-tight text-balance sm:text-4xl">
                            Market stall rental application
                        </h1>
                        <p className="mt-2 text-sm leading-relaxed text-slate-300 text-pretty sm:text-base">
                            Complete the form below. The Municipal Economic Enterprise Development Office (MEEDO) will
                            evaluate your business credentials.
                        </p>
                    </div>
                </Container>
            </section>

            <Container className="py-10">
                <div className="grid gap-6 lg:grid-cols-[1.65fr_0.85fr]">
                    <Card className="p-6 sm:p-8">
                        {errorList.length > 0 && (
                            <div className="mb-6">
                                <Alert tone="error" title="Please correct the following errors">
                                    <ul className="list-disc space-y-1 pl-4">
                                        {errorList.map((error, index) => (
                                            <li key={index}>{error}</li>
                                        ))}
                                    </ul>
                                </Alert>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-8">
                            <fieldset>
                                <SectionLegend step="1" title="Stall selection & preference" />
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <Field
                                        label="Target market section"
                                        htmlFor="preferred_section_id"
                                        required
                                        error={errors.preferred_section_id}>
                                        <select
                                            id="preferred_section_id"
                                            value={data.preferred_section_id}
                                            onChange={(event) => setData('preferred_section_id', event.target.value)}
                                            required
                                            aria-invalid={Boolean(errors.preferred_section_id)}
                                            className={inputClass}>
                                            <option value="">Choose a section</option>
                                            {sections.map((section) => (
                                                <option key={section.id} value={section.id}>
                                                    {section.name} ({section.code}) — base {peso(section.default_monthly_rate)}/mo
                                                </option>
                                            ))}
                                        </select>
                                    </Field>

                                    <Field
                                        label="Preferred specific stall"
                                        htmlFor="preferred_stall_id"
                                        hint="Optional — leave blank to accept any available stall in the section."
                                        error={errors.preferred_stall_id}>
                                        <select
                                            id="preferred_stall_id"
                                            value={data.preferred_stall_id}
                                            onChange={(event) => setData('preferred_stall_id', event.target.value)}
                                            aria-invalid={Boolean(errors.preferred_stall_id)}
                                            className={inputClass}>
                                            <option value="">Any available stall in section</option>
                                            {availableStalls.map((stall) => (
                                                <option key={stall.id} value={stall.id}>
                                                    {stall.stall_number} ({stall.size_sqm} sqm) — {peso(stall.monthly_rate)}/mo
                                                </option>
                                            ))}
                                        </select>
                                    </Field>
                                </div>
                            </fieldset>

                            <fieldset>
                                <SectionLegend step="2" title="Applicant personal information" />
                                <div className="grid gap-4 sm:grid-cols-3">
                                    <div className="sm:col-span-2">
                                        <Field label="Full applicant name" htmlFor="applicant_name" required error={errors.applicant_name}>
                                            <input
                                                type="text"
                                                id="applicant_name"
                                                value={data.applicant_name}
                                                onChange={(event) => setData('applicant_name', event.target.value)}
                                                autoComplete="name"
                                                required
                                                aria-invalid={Boolean(errors.applicant_name)}
                                                className={inputClass}
                                                placeholder="e.g. Maria Clara Santos"
                                            />
                                        </Field>
                                    </div>

                                    <Field label="Contact phone number" htmlFor="phone" required error={errors.phone}>
                                        <input
                                            type="tel"
                                            id="phone"
                                            value={data.phone}
                                            onChange={(event) => setData('phone', event.target.value)}
                                            autoComplete="tel"
                                            inputMode="tel"
                                            required
                                            aria-invalid={Boolean(errors.phone)}
                                            className={inputClass}
                                            placeholder="0918-123-4567"
                                        />
                                    </Field>
                                </div>

                                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                                    <Field label="Email address" htmlFor="email" required error={errors.email}>
                                        <input
                                            type="email"
                                            id="email"
                                            value={data.email}
                                            onChange={(event) => setData('email', event.target.value)}
                                            autoComplete="email"
                                            autoCorrect="off"
                                            spellCheck={false}
                                            required
                                            aria-invalid={Boolean(errors.email)}
                                            className={inputClass}
                                            placeholder="maria@example.com"
                                        />
                                    </Field>

                                    <Field
                                        label="Barangay & street address in Basista"
                                        htmlFor="address"
                                        required
                                        error={errors.address}>
                                        <input
                                            type="text"
                                            id="address"
                                            value={data.address}
                                            onChange={(event) => setData('address', event.target.value)}
                                            autoComplete="street-address"
                                            required
                                            aria-invalid={Boolean(errors.address)}
                                            className={inputClass}
                                            placeholder="e.g. Brgy. Poblacion, Basista, Pangasinan"
                                        />
                                    </Field>
                                </div>
                            </fieldset>

                            <fieldset>
                                <SectionLegend step="3" title="Business details" />
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <Field
                                        label="Proposed business / trade name"
                                        htmlFor="business_name"
                                        required
                                        error={errors.business_name}>
                                        <input
                                            type="text"
                                            id="business_name"
                                            value={data.business_name}
                                            onChange={(event) => setData('business_name', event.target.value)}
                                            autoComplete="organization"
                                            required
                                            aria-invalid={Boolean(errors.business_name)}
                                            className={inputClass}
                                            placeholder="e.g. Maria Fresh Farm Produce & Fruits"
                                        />
                                    </Field>

                                    <Field
                                        label="Nature / line of merchandise"
                                        htmlFor="business_type"
                                        required
                                        error={errors.business_type}>
                                        <input
                                            type="text"
                                            id="business_type"
                                            value={data.business_type}
                                            onChange={(event) => setData('business_type', event.target.value)}
                                            required
                                            aria-invalid={Boolean(errors.business_type)}
                                            className={inputClass}
                                            placeholder="e.g. Fresh meat, seafood, RTW clothing, grains"
                                        />
                                    </Field>
                                </div>
                            </fieldset>

                            <fieldset>
                                <SectionLegend step="4" title="Supporting documents" />
                                <p className="mb-4 text-sm text-slate-500">
                                    Upload scanned copies or clear photos. JPEG, PNG, or PDF up to 4 MB each.
                                </p>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                                        <Field label="Valid government ID" htmlFor="valid_id" error={errors.valid_id}>
                                            <input
                                                type="file"
                                                id="valid_id"
                                                accept=".jpg,.jpeg,.png,.pdf"
                                                onChange={(event) => setData('valid_id', event.target.files[0] ?? null)}
                                                aria-invalid={Boolean(errors.valid_id)}
                                                className={fileClass}
                                            />
                                        </Field>
                                    </div>

                                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                                        <Field
                                            label="Barangay business clearance"
                                            htmlFor="barangay_clearance"
                                            hint="Issued by your barangay of residence in Basista."
                                            error={errors.barangay_clearance}>
                                            <input
                                                type="file"
                                                id="barangay_clearance"
                                                accept=".jpg,.jpeg,.png,.pdf"
                                                onChange={(event) => setData('barangay_clearance', event.target.files[0] ?? null)}
                                                aria-invalid={Boolean(errors.barangay_clearance)}
                                                className={fileClass}
                                            />
                                        </Field>
                                    </div>

                                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                                        <Field label="2x2 ID photo" htmlFor="id_photo" hint="Recent photo with white background." error={errors.id_photo}>
                                            <input
                                                type="file"
                                                id="id_photo"
                                                accept="image/*"
                                                onChange={(event) => setData('id_photo', event.target.files[0] ?? null)}
                                                aria-invalid={Boolean(errors.id_photo)}
                                                className={fileClass}
                                            />
                                        </Field>
                                    </div>

                                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                                        <Field
                                            label="DTI registration / Mayor's Permit"
                                            htmlFor="dti_permit"
                                            hint="If existing, or the DTI application receipt."
                                            error={errors.dti_permit}>
                                            <input
                                                type="file"
                                                id="dti_permit"
                                                accept=".jpg,.jpeg,.png,.pdf"
                                                onChange={(event) => setData('dti_permit', event.target.files[0] ?? null)}
                                                aria-invalid={Boolean(errors.dti_permit)}
                                                className={fileClass}
                                            />
                                        </Field>
                                    </div>
                                </div>
                            </fieldset>

                            <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm text-emerald-900">
                                <input
                                    type="checkbox"
                                    id="terms"
                                    checked={data.terms}
                                    onChange={(event) => setData('terms', event.target.checked)}
                                    required
                                    className="mt-0.5 size-4 rounded border-emerald-300 text-emerald-600 focus:ring-emerald-500"
                                />
                                <label htmlFor="terms" className="cursor-pointer leading-relaxed">
                                    I certify that all information supplied above is true and correct. I agree to abide by the
                                    Market Code Ordinances and sanitation regulations of the Municipality of Basista,
                                    Pangasinan.
                                </label>
                            </div>

                            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-5">
                                <Link
                                    href="/stalls"
                                    className="inline-flex min-h-11 items-center rounded-xl px-4 text-sm font-semibold text-slate-600 hover:text-slate-900">
                                    Cancel
                                </Link>
                                <Button type="submit" size="lg" disabled={processing}>
                                    <i className="fa-solid fa-paper-plane" aria-hidden="true"></i>
                                    {processing ? 'Submitting…' : 'Submit lease application'}
                                </Button>
                            </div>
                        </form>
                    </Card>

                    <aside className="space-y-6">
                        <Card className="p-6 lg:sticky lg:top-24">
                            <h2 className="text-base font-bold text-slate-900">What you&apos;ll need</h2>
                            <ul className="mt-4 space-y-3 text-sm text-slate-600">
                                {[
                                    'Valid government-issued ID',
                                    'Barangay business clearance',
                                    '2x2 ID photo',
                                    'DTI registration or application receipt',
                                ].map((item) => (
                                    <li key={item} className="flex items-start gap-2.5">
                                        <i className="fa-solid fa-circle-check mt-0.5 text-emerald-600" aria-hidden="true"></i>
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                            <div className="mt-5 rounded-xl bg-slate-50 p-4 text-xs leading-relaxed text-slate-500">
                                Applications are evaluated in the order received. Keep your reference number after
                                submitting so you can track the status.
                            </div>
                        </Card>

                        <Card as="section" className="bg-slate-900 p-6 text-white">
                            <h2 className="flex items-center gap-2 text-sm font-bold">
                                <i className="fa-solid fa-headset text-emerald-400" aria-hidden="true"></i>
                                Need help?
                            </h2>
                            <p className="mt-2 text-sm leading-relaxed text-slate-300">
                                Visit the MEEDO office at the Basista Municipal Hall or email us for assistance with your
                                application.
                            </p>
                            <a href="mailto:meedo@basista.gov.ph" className="mt-3 inline-block text-sm font-semibold text-emerald-300 underline">
                                meedo@basista.gov.ph
                            </a>
                        </Card>
                    </aside>
                </div>
            </Container>
        </PublicLayout>
    );
}
