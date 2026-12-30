import React, { useState } from 'react';
import { Link, useForm } from '@inertiajs/react';
import { Building2, Eye, EyeOff, Lock, Mail, MapPin, Phone, User, UserPlus } from 'lucide-react';
import AuthLayout from '../../Layouts/AuthLayout';
import { Alert, Badge, Button, Card, Input } from '../../Components/ui';

function GoogleMark() {
    return (
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 shrink-0">
            <path
                fill="#4285F4"
                d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82Z"
            />
            <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24Z"
            />
            <path
                fill="#FBBC05"
                d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29a11.99 11.99 0 0 0 0 10.76l3.98-3.09Z"
            />
            <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96Z"
            />
        </svg>
    );
}

export default function Register() {
    const [showPasswords, setShowPasswords] = useState(false);

    const { data, setData, post, processing, errors } = useForm({
        name: '',
        email: '',
        phone: '',
        business_name: '',
        address: '',
        password: '',
        password_confirmation: '',
        terms: false,
    });

    const handleSubmit = (event) => {
        event.preventDefault();
        post('/register');
    };

    const hasErrors = Object.keys(errors).length > 0;

    return (
        <AuthLayout
            maxWidthClass="max-w-xl"
            title="Register vendor account"
            subtitle="Create an account to monitor your stall lease, monthly bills, and Official Receipts."
            badge={
                <Badge tone="primary" dot>
                    Basista Public Market Portal
                </Badge>
            }>
            <Card padding="lg">
                {hasErrors && (
                    <div className="mb-5">
                        <Alert tone="error" title="Please check the highlighted fields">
                            {Object.values(errors)[0]}
                        </Alert>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Input
                            label="Full name"
                            type="text"
                            name="name"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            error={errors.name}
                            required
                            autoFocus
                            autoComplete="name"
                            enterKeyHint="next"
                            placeholder="e.g. Juan Dela Cruz"
                            leftIcon={<User className="size-4" />}
                        />

                        <Input
                            label="Email address"
                            type="email"
                            name="email"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            error={errors.email}
                            required
                            autoComplete="username"
                            spellCheck={false}
                            enterKeyHint="next"
                            placeholder="juan@example.com"
                            leftIcon={<Mail className="size-4" />}
                        />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <Input
                            label="Mobile contact number"
                            type="tel"
                            inputMode="tel"
                            name="phone"
                            value={data.phone}
                            onChange={(e) => setData('phone', e.target.value)}
                            error={errors.phone}
                            required
                            autoComplete="tel"
                            enterKeyHint="next"
                            placeholder="0918-123-4567"
                            leftIcon={<Phone className="size-4" />}
                        />

                        <Input
                            label="Business / trade name"
                            type="text"
                            name="business_name"
                            value={data.business_name}
                            onChange={(e) => setData('business_name', e.target.value)}
                            error={errors.business_name}
                            autoComplete="organization"
                            enterKeyHint="next"
                            placeholder="e.g. Juan Fresh Meat & Poultry"
                            leftIcon={<Building2 className="size-4" />}
                        />
                    </div>

                    <Input
                        label="Home / barangay address in Basista"
                        type="text"
                        name="address"
                        value={data.address}
                        onChange={(e) => setData('address', e.target.value)}
                        error={errors.address}
                        required
                        autoComplete="street-address"
                        enterKeyHint="next"
                        placeholder="e.g. Brgy. Poblacion, Basista, Pangasinan"
                        leftIcon={<MapPin className="size-4" />}
                    />

                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <span className="text-caption font-semibold uppercase tracking-wider text-muted-foreground">
                                Security credentials
                            </span>
                            <button
                                type="button"
                                aria-pressed={showPasswords}
                                onClick={() => setShowPasswords((prev) => !prev)}
                                className="inline-flex items-center gap-1.5 text-caption font-semibold text-primary hover:underline">
                                {showPasswords ? (
                                    <>
                                        <EyeOff className="size-3.5" aria-hidden="true" />
                                        <span>Hide passwords</span>
                                    </>
                                ) : (
                                    <>
                                        <Eye className="size-3.5" aria-hidden="true" />
                                        <span>Show passwords</span>
                                    </>
                                )}
                            </button>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <Input
                                label="Password"
                                type={showPasswords ? 'text' : 'password'}
                                name="password"
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                error={errors.password}
                                required
                                minLength={6}
                                autoComplete="new-password"
                                enterKeyHint="next"
                                placeholder="Minimum 6 characters"
                                leftIcon={<Lock className="size-4" />}
                            />

                            <Input
                                label="Confirm password"
                                type={showPasswords ? 'text' : 'password'}
                                name="password_confirmation"
                                value={data.password_confirmation}
                                onChange={(e) => setData('password_confirmation', e.target.value)}
                                error={errors.password_confirmation}
                                required
                                minLength={6}
                                autoComplete="new-password"
                                enterKeyHint="done"
                                placeholder="Re-type password"
                                leftIcon={<Lock className="size-4" />}
                            />
                        </div>
                    </div>

                    <div className="rounded-control border border-border bg-surface-muted/50 p-3.5 text-caption text-muted-foreground">
                        <div className="flex items-start gap-3">
                            <input
                                id="register-terms"
                                type="checkbox"
                                name="terms"
                                checked={Boolean(data.terms)}
                                onChange={(e) => setData('terms', e.target.checked)}
                                required
                                aria-invalid={errors.terms ? 'true' : undefined}
                                className="mt-0.5 size-4 shrink-0 rounded border-border-strong accent-primary"
                            />
                            <label htmlFor="register-terms" className="cursor-pointer leading-relaxed text-foreground/90">
                                I have read and agree to the{' '}
                                <Link
                                    href="/terms"
                                    className="font-semibold text-primary underline underline-offset-2 hover:opacity-85">
                                    Terms and Conditions
                                </Link>{' '}
                                and the Basista Municipal Revenue Code governing market stall tenancy and portal use.{' '}
                                <span className="text-danger" aria-hidden="true">
                                    *
                                </span>
                            </label>
                        </div>
                        {errors.terms && (
                            <p className="mt-1.5 text-caption font-medium text-danger" role="alert">
                                {errors.terms}
                            </p>
                        )}
                    </div>

                    <Button
                        type="submit"
                        variant="primary"
                        size="lg"
                        loading={processing}
                        leftIcon={<UserPlus className="size-4" />}
                        className="w-full">
                        {processing ? 'Creating account…' : 'Complete vendor registration'}
                    </Button>
                </form>

                <div className="relative my-5">
                    <div className="absolute inset-0 flex items-center" aria-hidden="true">
                        <div className="w-full border-t border-border" />
                    </div>
                    <div className="relative flex justify-center text-caption">
                        <span className="bg-surface px-3 font-medium text-muted-foreground">or continue with</span>
                    </div>
                </div>

                <a
                    href="/auth/google/redirect"
                    className="flex min-h-11 w-full items-center justify-center gap-2.5 rounded-control border border-border-strong bg-surface px-4 py-2.5 text-body-sm font-semibold text-foreground shadow-soft transition hover:bg-surface-muted">
                    <GoogleMark />
                    <span>Sign up with Google</span>
                </a>

                <div className="mt-6 border-t border-border pt-5 text-center text-caption text-muted-foreground">
                    Already have an account?{' '}
                    <Link href="/login" className="font-semibold text-primary hover:underline">
                        Sign in here
                    </Link>
                </div>
            </Card>
        </AuthLayout>
    );
}
