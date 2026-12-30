import React from 'react';
import { useForm } from '@inertiajs/react';
import { KeyRound, Save, UserCheck } from 'lucide-react';
import PortalLayout from '../../Layouts/PortalLayout';
import { Button, Card, Input } from '../../Components/ui';

export default function ProfileEdit({ user }) {
    const isVendor = user?.role === 'vendor';

    const profileForm = useForm({
        name: user?.name ?? '',
        email: user?.email ?? '',
        phone: user?.phone ?? '',
        address: user?.address ?? '',
        business_name: user?.business_name ?? '',
        emergency_contact: user?.emergency_contact ?? '',
    });

    const passwordForm = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const submitProfile = (event) => {
        event.preventDefault();
        profileForm.put('/profile', { preserveScroll: true });
    };

    const submitPassword = (event) => {
        event.preventDefault();
        passwordForm.put('/profile/password', {
            preserveScroll: true,
            onSuccess: () => passwordForm.reset(),
        });
    };

    return (
        <PortalLayout
            title="Profile & Security Settings"
            description="Update your contact information, business details, and login password.">
            <div className="grid gap-6 lg:grid-cols-2">
                <Card padding="lg">
                    <div className="mb-5 flex items-center gap-2.5 border-b border-border pb-4">
                        <UserCheck className="size-5 text-primary" aria-hidden="true" />
                        <div>
                            <h2 className="font-display text-h3 text-foreground">Account Information</h2>
                            <p className="text-caption text-muted-foreground">
                                Contact details recorded on municipal statements and receipts.
                            </p>
                        </div>
                    </div>

                    <form onSubmit={submitProfile} className="space-y-4">
                        <Input
                            label="Full Name"
                            name="name"
                            autoComplete="name"
                            value={profileForm.data.name}
                            onChange={(e) => profileForm.setData('name', e.target.value)}
                            error={profileForm.errors.name}
                            required
                        />
                        <Input
                            label="Email Address"
                            type="email"
                            name="email"
                            autoComplete="username"
                            spellCheck={false}
                            value={profileForm.data.email}
                            onChange={(e) => profileForm.setData('email', e.target.value)}
                            error={profileForm.errors.email}
                            required
                        />
                        <Input
                            label="Phone Number"
                            type="tel"
                            inputMode="tel"
                            name="phone"
                            autoComplete="tel"
                            value={profileForm.data.phone}
                            onChange={(e) => profileForm.setData('phone', e.target.value)}
                            error={profileForm.errors.phone}
                        />
                        <Input
                            label="Address"
                            name="address"
                            autoComplete="street-address"
                            value={profileForm.data.address}
                            onChange={(e) => profileForm.setData('address', e.target.value)}
                            error={profileForm.errors.address}
                        />

                        {isVendor && (
                            <>
                                <Input
                                    label="Business / Stall Name"
                                    name="business_name"
                                    autoComplete="organization"
                                    value={profileForm.data.business_name}
                                    onChange={(e) => profileForm.setData('business_name', e.target.value)}
                                    error={profileForm.errors.business_name}
                                />
                                <Input
                                    label="Emergency Contact"
                                    name="emergency_contact"
                                    value={profileForm.data.emergency_contact}
                                    onChange={(e) => profileForm.setData('emergency_contact', e.target.value)}
                                    error={profileForm.errors.emergency_contact}
                                />
                            </>
                        )}

                        <div className="pt-2">
                            <Button
                                type="submit"
                                variant="primary"
                                loading={profileForm.processing}
                                leftIcon={<Save className="size-4" />}>
                                Save Profile Changes
                            </Button>
                        </div>
                    </form>
                </Card>

                <Card padding="lg">
                    <div className="mb-5 flex items-center gap-2.5 border-b border-border pb-4">
                        <KeyRound className="size-5 text-primary" aria-hidden="true" />
                        <div>
                            <h2 className="font-display text-h3 text-foreground">Change Password</h2>
                            <p className="text-caption text-muted-foreground">
                                Use a strong password of at least 6 characters.
                            </p>
                        </div>
                    </div>

                    <form onSubmit={submitPassword} className="space-y-4">
                        <Input
                            label="Current Password"
                            type="password"
                            name="current_password"
                            autoComplete="current-password"
                            value={passwordForm.data.current_password}
                            onChange={(e) => passwordForm.setData('current_password', e.target.value)}
                            error={passwordForm.errors.current_password}
                            required
                        />
                        <Input
                            label="New Password"
                            type="password"
                            name="password"
                            autoComplete="new-password"
                            value={passwordForm.data.password}
                            onChange={(e) => passwordForm.setData('password', e.target.value)}
                            error={passwordForm.errors.password}
                            required
                        />
                        <Input
                            label="Confirm New Password"
                            type="password"
                            name="password_confirmation"
                            autoComplete="new-password"
                            value={passwordForm.data.password_confirmation}
                            onChange={(e) => passwordForm.setData('password_confirmation', e.target.value)}
                            required
                        />
                        <div className="pt-2">
                            <Button
                                type="submit"
                                variant="primary"
                                loading={passwordForm.processing}
                                leftIcon={<KeyRound className="size-4" />}>
                                Update Password
                            </Button>
                        </div>
                    </form>
                </Card>
            </div>
        </PortalLayout>
    );
}
