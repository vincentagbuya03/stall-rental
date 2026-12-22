import React, { useState } from 'react';
import { Link, useForm } from '@inertiajs/react';
import { Eye, EyeOff, Lock, LogIn, Mail, Zap } from 'lucide-react';
import AuthLayout from '../../Layouts/AuthLayout';
import { Alert, Badge, Button, Card, Input } from '../../Components/ui';

const DEMO_ROLES = [
    { href: '/login/quick/admin', title: 'Admin', subtitle: 'MEEDO Staff', tone: 'hover:border-primary hover:bg-primary-soft' },
    { href: '/login/quick/collector', title: 'Collector', subtitle: 'Treasury Cashier', tone: 'hover:border-info hover:bg-info-soft' },
    { href: '/login/quick/vendor', title: 'Vendor', subtitle: 'Tenant Portal', tone: 'hover:border-accent hover:bg-accent-soft' },
];

export default function Login() {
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
            {/* 1-Click Demo Login Switcher */}
            <div className="rounded-card border border-primary/25 bg-primary-soft/55 p-4">
                <div className="mb-2.5 flex items-center gap-1.5 text-caption font-bold uppercase tracking-wider text-primary-soft-foreground">
                    <Zap className="size-3.5 text-accent" aria-hidden="true" />
                    <span>1-Click Demo Login</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                    {DEMO_ROLES.map((role) => (
                        <a
                            key={role.href}
                            href={role.href}
                            className={`rounded-control border border-border bg-surface p-2.5 text-center shadow-soft transition ${role.tone}`}>
                            <div className="text-caption font-bold text-foreground">{role.title}</div>
                            <div className="text-[11px] text-muted-foreground">{role.subtitle}</div>
                        </a>
                    ))}
                </div>
            </div>

            {/* Standard Sign In Card */}
            <Card padding="lg">
                {errors.email && (
                    <div className="mb-5">
                        <Alert tone="error">{errors.email}</Alert>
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
                        <span className="text-muted-foreground">
                            Default password: <code className="font-mono font-bold text-primary">password</code>
                        </span>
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
