import React from 'react';
import { Link, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, Mail, Send } from 'lucide-react';
import AuthLayout from '../../Layouts/AuthLayout';
import { Alert, Badge, Button, Card, Input } from '../../Components/ui';

export default function ForgotPassword() {
    const { flash } = usePage().props;
    const { data, setData, post, processing, errors } = useForm({
        email: '',
    });

    const handleSubmit = (event) => {
        event.preventDefault();
        post('/forgot-password');
    };

    return (
        <AuthLayout
            title="Reset your password"
            subtitle="Enter your registered email address and we will send you a password reset link."
            badge={
                <Badge tone="primary" dot>
                    Account Recovery
                </Badge>
            }>
            <Card padding="lg">
                {flash?.success && (
                    <div className="mb-5">
                        <Alert tone="success">{flash.success}</Alert>
                    </div>
                )}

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
                        placeholder="e.g. joanna.flor@gmail.com"
                        leftIcon={<Mail className="size-4" />}
                    />

                    <Button
                        type="submit"
                        variant="primary"
                        size="lg"
                        loading={processing}
                        leftIcon={<Send className="size-4" />}
                        className="w-full">
                        {processing ? 'Sending reset link…' : 'Send password reset link'}
                    </Button>
                </form>

                <div className="mt-6 border-t border-border pt-5 text-center text-caption">
                    <Link href="/login" className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline">
                        <ArrowLeft className="size-3.5" aria-hidden="true" />
                        Back to Sign In
                    </Link>
                </div>
            </Card>
        </AuthLayout>
    );
}
