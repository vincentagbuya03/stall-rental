import React, { useEffect, useRef, useState } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { AnimatePresence, motion } from 'motion/react';
import {
    ArrowLeft,
    ArrowRight,
    Briefcase,
    Check,
    CheckCircle2,
    FileUp,
    Send,
    Store,
    User,
} from 'lucide-react';
import PublicLayout from '../../Layouts/PublicLayout';
import { Alert, Badge, Button, Card, Container, Field, Input, Select } from '../../Components/ui';
import { cn } from '../../lib/cn';
import { LENIS_EASING, useLenis } from '../../lib/lenis';
import { DURATION, EASE_OUT, useReducedMotion } from '../../lib/motion';
import { peso } from '../../lib/status';

const STEPS = [
    { id: 1, title: 'Stall preference', short: 'Stall', icon: Store, fields: ['preferred_section_id', 'preferred_stall_id'] },
    { id: 2, title: 'Applicant details', short: 'Applicant', icon: User, fields: ['applicant_name', 'phone', 'email', 'address'] },
    { id: 3, title: 'Business profile', short: 'Business', icon: Briefcase, fields: ['business_name', 'business_type'] },
    { id: 4, title: 'Documents & review', short: 'Documents', icon: FileUp, fields: ['valid_id', 'barangay_clearance', 'id_photo', 'dti_permit', 'terms'] },
];

const FILE_INPUT_CLASS =
    'block w-full text-body-sm text-muted-foreground file:mr-3 file:rounded-control file:border-0 file:bg-primary-soft file:px-3.5 file:py-2 file:text-body-sm file:font-semibold file:text-primary-soft-foreground hover:file:opacity-90 cursor-pointer';

export default function Apply({ sections = [], availableStalls = [], selectedStall = null }) {
    const { auth } = usePage().props;
    const user = auth?.user;

    const [step, setStep] = useState(1);
    const [stepError, setStepError] = useState('');
    const wizardCardRef = useRef(null);
    const lenis = useLenis();
    const prefersReducedMotion = useReducedMotion();

    const scrollWizardIntoView = () => {
        if (!wizardCardRef.current) {
            return;
        }
        if (lenis && !prefersReducedMotion) {
            lenis.scrollTo(wizardCardRef.current, { offset: -96, duration: 0.85, easing: LENIS_EASING });
            return;
        }
        wizardCardRef.current.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
    };

    const { data, setData, post, processing, errors } = useForm({
        preferred_section_id: selectedStall?.market_section_id ? String(selectedStall.market_section_id) : '',
        preferred_stall_id: selectedStall?.id ? String(selectedStall.id) : '',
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

    const errorKeys = Object.keys(errors);
    const errorList = Object.values(errors);

    useEffect(() => {
        if (errorKeys.length === 0) {
            return;
        }
        const firstStepWithError = STEPS.find((s) => s.fields.some((f) => errorKeys.includes(f)));
        if (firstStepWithError) {
            setStep(firstStepWithError.id);
        }
    }, [errorKeys.join(',')]);

    const validateCurrentStep = () => {
        setStepError('');
        if (step === 1 && !data.preferred_section_id) {
            setStepError('Please choose a target market section before continuing.');
            return false;
        }
        if (step === 2) {
            if (!data.applicant_name.trim() || !data.phone.trim() || !data.email.trim() || !data.address.trim()) {
                setStepError('Please complete all required applicant details.');
                return false;
            }
        }
        if (step === 3) {
            if (!data.business_name.trim() || !data.business_type.trim()) {
                setStepError('Please enter your business name and line of merchandise.');
                return false;
            }
        }
        return true;
    };

    const handleNext = () => {
        if (validateCurrentStep()) {
            setStep((s) => Math.min(STEPS.length, s + 1));
            scrollWizardIntoView();
        }
    };

    const handleBack = () => {
        setStepError('');
        setStep((s) => Math.max(1, s - 1));
        scrollWizardIntoView();
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        if (!data.terms) {
            setStepError('Please certify and agree to the Market Code Ordinances before submitting.');
            return;
        }
        post('/apply', { forceFormData: true });
    };

    const chosenSection = sections.find((s) => String(s.id) === String(data.preferred_section_id));
    const chosenStall = availableStalls.find((s) => String(s.id) === String(data.preferred_stall_id));
    const progressPercent = ((step - 1) / (STEPS.length - 1)) * 100;

    return (
        <PublicLayout>
            <Head title="Apply for Market Stall - Basista Public Market" />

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
                    <div className="max-w-3xl">
                        <p className="text-caption font-extrabold uppercase tracking-[0.16em] text-palengke-yellow">
                            Online Tenancy Application · MEEDO
                        </p>
                        <h1 className="mt-2 font-display text-h1 text-white drop-shadow-sm">
                            Aplikasyon para sa Puwesto
                        </h1>
                        <p className="mt-2 text-body text-white/90">
                            Complete the 4 quick steps below. The Basista MEEDO office will evaluate your credentials and
                            notify you of your stall award.
                        </p>
                    </div>
                </Container>
                <div className="awning-stripe awning-terracotta relative z-10" aria-hidden="true" />
            </section>

            <Container className="py-8 sm:py-10">
                <div ref={wizardCardRef} className="grid gap-6 lg:grid-cols-[1.65fr_0.85fr]">
                    <Card className="overflow-hidden">
                        <div className="awning-stripe awning-green" aria-hidden="true" />
                        <div className="p-6 pt-7 sm:p-8">
                        {/* Multi-step Progress Header */}
                        <div className="mb-8">
                            <div className="flex items-center justify-between text-caption font-semibold text-muted-foreground">
                                <span>
                                    Step {step} of {STEPS.length}: <strong className="text-foreground">{STEPS[step - 1].title}</strong>
                                </span>
                                <span>{Math.round(progressPercent)}% complete</span>
                            </div>

                            <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-surface-sunken">
                                <motion.div
                                    animate={{ width: `${Math.max(8, progressPercent)}%` }}
                                    transition={{ duration: DURATION.base, ease: EASE_OUT }}
                                    className="h-full rounded-full bg-primary"
                                />
                            </div>

                            <ol className="mt-4 grid grid-cols-4 gap-2">
                                {STEPS.map((item) => {
                                    const isDone = item.id < step;
                                    const isCurrent = item.id === step;
                                    const Icon = item.icon;

                                    return (
                                        <li key={item.id}>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    if (item.id < step) {
                                                        setStepError('');
                                                        setStep(item.id);
                                                    }
                                                }}
                                                disabled={item.id > step}
                                                aria-current={isCurrent ? 'step' : undefined}
                                                className={cn(
                                                    'flex w-full items-center gap-2 rounded-control border px-2.5 py-2 text-left text-caption font-semibold transition',
                                                    isCurrent
                                                        ? 'border-primary bg-primary-soft text-primary-soft-foreground'
                                                        : isDone
                                                          ? 'border-border bg-surface text-foreground hover:bg-surface-muted'
                                                          : 'cursor-not-allowed border-border/60 bg-surface-muted/40 text-muted-foreground opacity-65',
                                                )}>
                                                <span
                                                    className={cn(
                                                        'grid size-6 shrink-0 place-items-center rounded-full text-[11px]',
                                                        isDone
                                                            ? 'bg-primary text-primary-foreground'
                                                            : isCurrent
                                                              ? 'bg-primary text-primary-foreground'
                                                              : 'bg-surface-sunken text-muted-foreground',
                                                    )}
                                                    aria-hidden="true">
                                                    {isDone ? <Check className="size-3.5" /> : <Icon className="size-3.5" />}
                                                </span>
                                                <span className="hidden truncate sm:inline">{item.short}</span>
                                            </button>
                                        </li>
                                    );
                                })}
                            </ol>
                        </div>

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

                        {stepError && (
                            <div className="mb-6">
                                <Alert tone="warning" title="Missing information">
                                    {stepError}
                                </Alert>
                            </div>
                        )}

                        <form onSubmit={handleSubmit}>
                            <AnimatePresence mode="wait">
                                {step === 1 && (
                                    <motion.fieldset
                                        key="step-1"
                                        initial={{ opacity: 0, x: 12 }}
                                        animate={{ opacity: 1, x: 0, transition: { duration: DURATION.base, ease: EASE_OUT } }}
                                        exit={{ opacity: 0, x: -12, transition: { duration: DURATION.fast, ease: EASE_OUT } }}
                                        className="space-y-5">
                                        <legend className="font-display text-h3 text-foreground">
                                            1. Choose your market section &amp; stall
                                        </legend>
                                        <p className="text-body-sm text-muted-foreground">
                                            Select the trade zone that matches your merchandise. You may also request a specific
                                            vacant stall.
                                        </p>

                                        <div className="grid gap-4 sm:grid-cols-2">
                                            <Select
                                                label="Target market section"
                                                value={data.preferred_section_id}
                                                onChange={(e) => setData('preferred_section_id', e.target.value)}
                                                required
                                                placeholder="Choose a section"
                                                error={errors.preferred_section_id}
                                                options={sections.map((section) => ({
                                                    value: String(section.id),
                                                    label: `${section.name} (${section.code}) — base ${peso(section.default_monthly_rate)}/mo`,
                                                }))}
                                            />

                                            <Select
                                                label="Preferred specific stall"
                                                value={data.preferred_stall_id}
                                                onChange={(e) => setData('preferred_stall_id', e.target.value)}
                                                placeholder="Any available stall in section"
                                                hint="Optional — leave blank to accept any available stall in the section."
                                                error={errors.preferred_stall_id}
                                                options={availableStalls.map((stall) => ({
                                                    value: String(stall.id),
                                                    label: `${stall.stall_number} (${stall.size_sqm} sqm) — ${peso(stall.monthly_rate)}/mo`,
                                                }))}
                                            />
                                        </div>
                                    </motion.fieldset>
                                )}

                                {step === 2 && (
                                    <motion.fieldset
                                        key="step-2"
                                        initial={{ opacity: 0, x: 12 }}
                                        animate={{ opacity: 1, x: 0, transition: { duration: DURATION.base, ease: EASE_OUT } }}
                                        exit={{ opacity: 0, x: -12, transition: { duration: DURATION.fast, ease: EASE_OUT } }}
                                        className="space-y-5">
                                        <legend className="font-display text-h3 text-foreground">
                                            2. Applicant personal information
                                        </legend>
                                        <p className="text-body-sm text-muted-foreground">
                                            Enter your legal name and active contact details for MEEDO notices and contract
                                            issuance.
                                        </p>

                                        <div className="grid gap-4 sm:grid-cols-2">
                                            <Input
                                                label="Full applicant name"
                                                value={data.applicant_name}
                                                onChange={(e) => setData('applicant_name', e.target.value)}
                                                autoComplete="name"
                                                required
                                                error={errors.applicant_name}
                                                placeholder="e.g. Maria Clara Santos"
                                            />

                                            <Input
                                                label="Contact phone number"
                                                type="tel"
                                                inputMode="tel"
                                                value={data.phone}
                                                onChange={(e) => setData('phone', e.target.value)}
                                                autoComplete="tel"
                                                required
                                                error={errors.phone}
                                                placeholder="0918-123-4567"
                                            />

                                            <Input
                                                label="Verified account email"
                                                type="email"
                                                value={data.email}
                                                readOnly
                                                disabled
                                                hint="Linked to your verified vendor account"
                                                error={errors.email}
                                            />

                                            <Input
                                                label="Barangay & street address in Basista"
                                                value={data.address}
                                                onChange={(e) => setData('address', e.target.value)}
                                                autoComplete="street-address"
                                                required
                                                error={errors.address}
                                                placeholder="e.g. Brgy. Poblacion, Basista, Pangasinan"
                                            />
                                        </div>
                                    </motion.fieldset>
                                )}

                                {step === 3 && (
                                    <motion.fieldset
                                        key="step-3"
                                        initial={{ opacity: 0, x: 12 }}
                                        animate={{ opacity: 1, x: 0, transition: { duration: DURATION.base, ease: EASE_OUT } }}
                                        exit={{ opacity: 0, x: -12, transition: { duration: DURATION.fast, ease: EASE_OUT } }}
                                        className="space-y-5">
                                        <legend className="font-display text-h3 text-foreground">
                                            3. Business details
                                        </legend>
                                        <p className="text-body-sm text-muted-foreground">
                                            Tell MEEDO about your trade name and merchandise so we can match zoning guidelines.
                                        </p>

                                        <div className="grid gap-4 sm:grid-cols-2">
                                            <Input
                                                label="Proposed business / trade name"
                                                value={data.business_name}
                                                onChange={(e) => setData('business_name', e.target.value)}
                                                autoComplete="organization"
                                                required
                                                error={errors.business_name}
                                                placeholder="e.g. Maria Fresh Farm Produce"
                                            />

                                            <Input
                                                label="Nature / line of merchandise"
                                                value={data.business_type}
                                                onChange={(e) => setData('business_type', e.target.value)}
                                                required
                                                error={errors.business_type}
                                                placeholder="e.g. Fresh vegetables, meat, RTW clothing"
                                            />
                                        </div>
                                    </motion.fieldset>
                                )}

                                {step === 4 && (
                                    <motion.fieldset
                                        key="step-4"
                                        initial={{ opacity: 0, x: 12 }}
                                        animate={{ opacity: 1, x: 0, transition: { duration: DURATION.base, ease: EASE_OUT } }}
                                        exit={{ opacity: 0, x: -12, transition: { duration: DURATION.fast, ease: EASE_OUT } }}
                                        className="space-y-6">
                                        <legend className="font-display text-h3 text-foreground">
                                            4. Supporting documents &amp; confirmation
                                        </legend>
                                        <p className="text-body-sm text-muted-foreground">
                                            Upload scanned copies or clear photos (JPEG, PNG, or PDF up to 4 MB each).
                                        </p>

                                        <div className="grid gap-4 sm:grid-cols-2">
                                            <div className="rounded-card border border-border bg-surface-muted/50 p-4">
                                                <Field label="Valid government ID" htmlFor="valid_id" error={errors.valid_id}>
                                                    <input
                                                        type="file"
                                                        id="valid_id"
                                                        accept=".jpg,.jpeg,.png,.pdf"
                                                        onChange={(e) => setData('valid_id', e.target.files[0] ?? null)}
                                                        className={FILE_INPUT_CLASS}
                                                    />
                                                </Field>
                                            </div>

                                            <div className="rounded-card border border-border bg-surface-muted/50 p-4">
                                                <Field
                                                    label="Barangay business clearance"
                                                    htmlFor="barangay_clearance"
                                                    hint="Issued by your barangay in Basista."
                                                    error={errors.barangay_clearance}>
                                                    <input
                                                        type="file"
                                                        id="barangay_clearance"
                                                        accept=".jpg,.jpeg,.png,.pdf"
                                                        onChange={(e) => setData('barangay_clearance', e.target.files[0] ?? null)}
                                                        className={FILE_INPUT_CLASS}
                                                    />
                                                </Field>
                                            </div>

                                            <div className="rounded-card border border-border bg-surface-muted/50 p-4">
                                                <Field
                                                    label="2x2 ID photo"
                                                    htmlFor="id_photo"
                                                    hint="Recent photo with white background."
                                                    error={errors.id_photo}>
                                                    <input
                                                        type="file"
                                                        id="id_photo"
                                                        accept="image/*"
                                                        onChange={(e) => setData('id_photo', e.target.files[0] ?? null)}
                                                        className={FILE_INPUT_CLASS}
                                                    />
                                                </Field>
                                            </div>

                                            <div className="rounded-card border border-border bg-surface-muted/50 p-4">
                                                <Field
                                                    label="DTI registration / Mayor's Permit"
                                                    htmlFor="dti_permit"
                                                    hint="If existing, or DTI application receipt."
                                                    error={errors.dti_permit}>
                                                    <input
                                                        type="file"
                                                        id="dti_permit"
                                                        accept=".jpg,.jpeg,.png,.pdf"
                                                        onChange={(e) => setData('dti_permit', e.target.files[0] ?? null)}
                                                        className={FILE_INPUT_CLASS}
                                                    />
                                                </Field>
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <div className="flex items-start gap-3 rounded-card border border-primary/25 bg-primary-soft/60 p-4 text-body-sm text-primary-soft-foreground">
                                                <input
                                                    type="checkbox"
                                                    id="terms"
                                                    checked={data.terms}
                                                    onChange={(e) => setData('terms', e.target.checked)}
                                                    required
                                                    className="mt-1 size-4 shrink-0 rounded border-primary accent-primary"
                                                />
                                                <label htmlFor="terms" className="cursor-pointer leading-relaxed">
                                                    I certify that all information supplied above is true and correct. I have read
                                                    and agree to the{' '}
                                                    <a
                                                        href="/terms"
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="font-bold text-primary underline decoration-primary/50 underline-offset-2 hover:text-primary-800">
                                                        Terms and Conditions
                                                    </a>
                                                    , Market Code Ordinances, and sanitation regulations of the Municipality of
                                                    Basista, Pangasinan.
                                                </label>
                                            </div>
                                            {errors.terms && (
                                                <p className="text-caption font-medium text-danger" role="alert">
                                                    {errors.terms}
                                                </p>
                                            )}
                                        </div>
                                    </motion.fieldset>
                                )}
                            </AnimatePresence>

                            {/* Step Navigation Footer */}
                            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6">
                                {step > 1 ? (
                                    <Button type="button" variant="outline" onClick={handleBack} leftIcon={<ArrowLeft className="size-4" />}>
                                        Previous step
                                    </Button>
                                ) : (
                                    <Link
                                        href="/stalls"
                                        className="inline-flex min-h-11 items-center rounded-control px-3 text-body-sm font-semibold text-muted-foreground hover:text-foreground">
                                        Cancel
                                    </Link>
                                )}

                                {step < STEPS.length ? (
                                    <Button type="button" onClick={handleNext} rightIcon={<ArrowRight className="size-4" />}>
                                        Continue
                                    </Button>
                                ) : (
                                    <Button
                                        type="submit"
                                        variant="primary"
                                        size="lg"
                                        loading={processing}
                                        leftIcon={<Send className="size-4" />}>
                                        {processing ? 'Submitting…' : 'Submit lease application'}
                                    </Button>
                                )}
                            </div>
                        </form>
                        </div>
                    </Card>

                    {/* Live Application Summary & Checklist Sidebar */}
                    <aside className="space-y-5">
                        <Card padding="md" className="lg:sticky lg:top-24 space-y-5">
                            <div>
                                <Badge tone="primary" size="sm">Live summary</Badge>
                                <h2 className="mt-2 font-display text-h4 text-foreground">Your selection</h2>
                                <dl className="mt-3 space-y-2 rounded-control border border-border bg-surface-muted/60 p-3.5 text-body-sm">
                                    <div className="flex justify-between gap-2">
                                        <dt className="text-muted-foreground">Section</dt>
                                        <dd className="text-right font-semibold text-foreground">
                                            {chosenSection ? chosenSection.name : 'Not selected'}
                                        </dd>
                                    </div>
                                    <div className="flex justify-between gap-2">
                                        <dt className="text-muted-foreground">Stall</dt>
                                        <dd className="text-right font-semibold text-foreground">
                                            {chosenStall ? `Stall ${chosenStall.stall_number}` : 'Any available'}
                                        </dd>
                                    </div>
                                    {(chosenStall || chosenSection) && (
                                        <div className="flex justify-between gap-2 border-t border-border pt-2">
                                            <dt className="text-muted-foreground">Est. monthly rate</dt>
                                            <dd className="font-bold text-primary">
                                                {peso(chosenStall?.monthly_rate ?? chosenSection?.default_monthly_rate)}
                                            </dd>
                                        </div>
                                    )}
                                </dl>
                            </div>

                            <div className="border-t border-border pt-4">
                                <h3 className="font-display text-body font-bold text-foreground">What you&apos;ll need</h3>
                                <ul className="mt-3 space-y-2.5 text-body-sm text-muted-foreground">
                                    {[
                                        'Valid government-issued ID',
                                        'Barangay business clearance',
                                        '2x2 ID photo (white background)',
                                        'DTI registration or application receipt',
                                    ].map((item) => (
                                        <li key={item} className="flex items-start gap-2">
                                            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                                            <span>{item}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </Card>
                    </aside>
                </div>
            </Container>
        </PublicLayout>
    );
}
