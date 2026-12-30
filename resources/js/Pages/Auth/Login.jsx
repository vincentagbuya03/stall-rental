import React, { useState } from 'react';
import { Link, useForm, usePage } from '@inertiajs/react';
import { Eye, EyeOff, Lock, LogIn, Mail } from 'lucide-react';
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

export default function Login() {
    const { flash } = usePage().props;
    const [showPassword, setShowPassword] = useState(false);

    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const handleSubmit = (event) => {
        event.preventDefault();
        post('/login');
    };

    return (
        <AuthLayout
            title="Sign in to your account"
            subtitle="Access your MEEDO admin, treasury collector, or market vendor portal."
            badge={
                <Badge tone="primary" dot>
                    Basista Public Market Portal
                </Badge>
            }>
            {/* Standard Sign In Card */}
            <Card padding="lg">
                {flash?.success && (
                    <div className="mb-5">
                        <Alert tone="success">{flash.success}</Alert>
                    </div>
                )}

                {flash?.info && (
                    <div className="mb-5">
                        <Alert tone="info">{flash.info}</Alert>
                    </div>
                )}

                {(flash?.error || errors.email) && (
                    <div className="mb-5">
                        <Alert tone="error">{flash?.error || errors.email}</Alert>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <Input
                        label="Email address"
                        type="email"
                        name="email"
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                        required
                        autoFocus
                        autoComplete="username"
                        spellCheck={false}
                        enterKeyHint="next"
                        placeholder="e.g. admin@basista.gov.ph"
                        leftIcon={<Mail className="size-4" />}
                    />

                    <Input
                        label="Password"
                        type={showPassword ? 'text' : 'password'}
                        name="password"
                        value={data.password}
                        onChange={(e) => setData('password', e.target.value)}
                        required
                        autoComplete="current-password"
                        enterKeyHint="done"
                        placeholder="••••••••"
                        leftIcon={<Lock className="size-4" />}
                        rightIcon={
                            <button
                                type="button"
                                onClick={() => setShowPassword((prev) => !prev)}
                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                                className="grid size-7 place-items-center rounded-md text-muted-foreground transition hover:text-foreground">
                                {showPassword ? (
                                    <EyeOff className="size-4" aria-hidden="true" />
                                ) : (
                                    <Eye className="size-4" aria-hidden="true" />
                                )}
                            </button>
                        }
                    />

                    <div className="flex flex-wrap items-center justify-between gap-2 text-caption">
                        <label className="flex cursor-pointer items-center gap-2 text-muted-foreground">
                            <input
                                type="checkbox"
                                checked={data.remember}
                                onChange={(e) => setData('remember', e.target.checked)}
                                className="size-4 rounded border-border-strong accent-primary"
                            />
                            <span>Remember me</span>
                        </label>
                        <Link href="/forgot-password" className="font-semibold text-primary hover:underline">
                            Forgot password?
                        </Link>
                    </div>

                    <Button
                        type="submit"
                        variant="primary"
                        size="lg"
                        loading={processing}
                        leftIcon={<LogIn className="size-4" />}
                        className="w-full">
                        {processing ? 'Signing in…' : 'Sign in to dashboard'}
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
                    <span>Continue with Google Account</span>
                </a>

                <div className="mt-6 border-t border-border pt-5 text-center text-caption text-muted-foreground space-y-2">
                    <p>
                        New market vendor?{' '}
                        <Link href="/register" className="font-semibold text-primary hover:underline">
                            Register vendor account
                        </Link>{' '}
                        or{' '}
                        <Link href="/apply" className="font-semibold text-accent hover:underline">
                            Apply for a stall
                        </Link>
                    </p>
                    <p className="text-[11px] text-muted-foreground/85">
                        By signing in, you agree to the{' '}
                        <Link href="/terms" className="font-semibold text-foreground/80 underline underline-offset-2 hover:text-primary">
                            Terms and Conditions
                        </Link>
                        .
                    </p>
                </div>
            </Card>
        </AuthLayout>
    );
}
