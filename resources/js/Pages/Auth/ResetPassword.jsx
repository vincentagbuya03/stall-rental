import React from 'react';
import { Link, useForm } from '@inertiajs/react';
import { KeyRound, Lock, Mail } from 'lucide-react';
import AuthLayout from '../../Layouts/AuthLayout';
import { Alert, Badge, Button, Card, Input } from '../../Components/ui';

export default function ResetPassword({ token, email = '' }) {
    const { data, setData, post, processing, errors } = useForm({
        token,
        email,
        password: '',
        password_confirmation: '',
    });

    const handleSubmit = (event) => {
        event.preventDefault();
        post('/reset-password');
    };

    return (
        <AuthLayout
            title="Choose a new password"
            subtitle="Enter your email address and set a new password for your account."
            badge={
                <Badge tone="primary" dot>
                    Password Reset
                </Badge>
            }>
            <Card padding="lg">
                {(errors.email || errors.password || errors.token) && (
                    <div className="mb-5">
                        <Alert tone="error">{errors.email || errors.password || errors.token}</Alert>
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
                        leftIcon={<Mail className="size-4" />}
                    />
                    <Input
                        label="New Password"
                        type="password"
                        name="password"
                        value={data.password}
                        onChange={(e) => setData('password', e.target.value)}
                        required
                        leftIcon={<Lock className="size-4" />}
                    />
                    <Input
                        label="Confirm New Password"
                        type="password"
                        name="password_confirmation"
                        value={data.password_confirmation}
                        onChange={(e) => setData('password_confirmation', e.target.value)}
                        required
                        leftIcon={<Lock className="size-4" />}
                    />

                    <Button
                        type="submit"
                        variant="primary"
                        size="lg"
                        loading={processing}
                        leftIcon={<KeyRound className="size-4" />}
                        className="w-full">
                        {processing ? 'Updating password…' : 'Reset Password'}
                    </Button>
                </form>

                <div className="mt-6 border-t border-border pt-5 text-center text-caption">
                    <Link href="/login" className="font-semibold text-primary hover:underline">
                        Return to Sign In
                    </Link>
                </div>
            </Card>
        </AuthLayout>
    );
}
