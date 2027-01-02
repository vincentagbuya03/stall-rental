import React from 'react';
import { Link, router, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, KeyRound, RefreshCw } from 'lucide-react';
import AuthLayout from '../../Layouts/AuthLayout';
import { Alert, Badge, Button, Card, Input } from '../../Components/ui';

export default function VerifyEmail({ email }) {
    const { flash } = usePage().props;
    const { data, setData, post, processing, errors } = useForm({ code: '' });

    const handleSubmit = (event) => {
        event.preventDefault();
        post('/verify-email');
    };

    return (
        <AuthLayout
            title="Verify your email"
            subtitle={`We sent a 6-digit code to ${email}. Enter it below to activate your account.`}
            badge={
                <Badge tone="primary" dot>
                    Email Verification
                </Badge>
            }>
            <Card padding="lg">
                {flash?.success && (
                    <div className="mb-5">
                        <Alert tone="success">{flash.success}</Alert>
                    </div>
                )}
                {errors.code && (
                    <div className="mb-5">
                        <Alert tone="error">{errors.code}</Alert>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <Input
                        label="Verification code"
                        name="code"
                        value={data.code}
                        onChange={(e) => setData('code', e.target.value.replace(/\D/g, '').slice(0, 6))}
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        maxLength={6}
                        required
                        autoFocus
                        placeholder="123456"
                        leftIcon={<KeyRound className="size-4" />}
                    />
                    <Button type="submit" variant="primary" size="lg" loading={processing} className="w-full">
                        Verify and continue
                    </Button>
                </form>

                <div className="mt-6 flex items-center justify-between border-t border-border pt-5 text-caption">
                    <Link href="/register" className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline">
                        <ArrowLeft className="size-3.5" aria-hidden="true" />
                        Back
                    </Link>
                    <button
                        type="button"
                        onClick={() => router.post('/verify-email/resend')}
                        className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline">
                        <RefreshCw className="size-3.5" aria-hidden="true" />
                        Resend code
                    </button>
                </div>
            </Card>
        </AuthLayout>
    );
}
