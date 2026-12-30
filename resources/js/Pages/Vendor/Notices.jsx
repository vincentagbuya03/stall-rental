import React, { useState } from 'react';
import { Link, router } from '@inertiajs/react';
import { Bell, CheckCircle2, Clock } from 'lucide-react';
import PortalLayout from '../../Layouts/PortalLayout';
import { Badge, Button, Card } from '../../Components/ui';
import { cn } from '../../lib/cn';

function formatDate(value) {
    if (!value) {
        return '—';
    }
    return new Date(value).toLocaleDateString('en-PH', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
    });
}

export default function VendorNotices({ notices }) {
    const items = notices?.data ?? [];
    const [acknowledgingId, setAcknowledgingId] = useState(null);

    const handleAcknowledge = (noticeId) => {
        setAcknowledgingId(noticeId);
        router.post(
            `/vendor/notices/${noticeId}/acknowledge`,
            {},
            {
                preserveScroll: true,
                onFinish: () => setAcknowledgingId(null),
            },
        );
    };

    return (
        <PortalLayout
            title="Official Market Communications"
            description="Notices of Delinquency, inspection advisories, and administrative directives from MEEDO."
            breadcrumbs={[
                { label: 'Vendor Portal', href: '/vendor/dashboard' },
                { label: 'Official Notices' },
            ]}>
            {items.length > 0 ? (
                <div className="space-y-4">
                    {items.map((notice) => {
                        const isDelinquency = notice.type === 'notice_of_delinquency';

                        return (
                            <Card key={notice.id} padding="lg">
                                <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
                                    <div className="flex-1 space-y-2.5">
                                        <div className="flex flex-wrap items-center gap-2.5">
                                            <Badge tone={isDelinquency ? 'danger' : 'accent'} dot>
                                                {String(notice.type ?? 'notice')
                                                    .replace(/_/g, ' ')
                                                    .replace(/\b\w/g, (char) => char.toUpperCase())}
                                            </Badge>
                                            <span className="font-mono text-caption font-bold text-muted-foreground">
                                                #{notice.notice_number}
                                            </span>
                                            <span className="text-caption text-muted-foreground">
                                                · {formatDate(notice.created_at)}
                                            </span>
                                        </div>

                                        <h2 className="font-display text-h3 text-foreground">{notice.title}</h2>

                                        <p className="whitespace-pre-line rounded-card border border-border bg-surface-muted/45 p-3.5 text-body-sm leading-relaxed text-foreground/90">
                                            {notice.message}
                                        </p>

                                        {notice.deadline_date && (
                                            <p className="inline-flex items-center gap-1.5 text-caption font-bold text-danger">
                                                <Clock className="size-3.5" aria-hidden="true" />
                                                <span>Compliance Deadline: {formatDate(notice.deadline_date)}</span>
                                            </p>
                                        )}
                                    </div>

                                    <div className="shrink-0">
                                        {notice.status === 'issued' ? (
                                            <Button
                                                type="button"
                                                variant="primary"
                                                size="sm"
                                                loading={acknowledgingId === notice.id}
                                                leftIcon={<CheckCircle2 className="size-4" />}
                                                onClick={() => handleAcknowledge(notice.id)}>
                                                Acknowledge Notice
                                            </Button>
                                        ) : (
                                            <Badge tone="success" dot>
                                                Acknowledged
                                            </Badge>
                                        )}
                                    </div>
                                </div>
                            </Card>
                        );
                    })}
                </div>
            ) : (
                <Card padding="lg" className="py-14 text-center">
                    <Bell className="mx-auto mb-3 size-11 text-muted-foreground/60" aria-hidden="true" />
                    <h2 className="font-display text-h3 text-foreground">No notices</h2>
                    <p className="mt-1 text-body-sm text-muted-foreground">
                        You have no pending regulatory communications or delinquency notices.
                    </p>
                </Card>
            )}

            {notices?.links && notices.links.length > 3 && (
                <nav className="flex flex-wrap items-center justify-center gap-1.5" aria-label="Pagination">
                    {notices.links.map((link, index) => (
                        <Link
                            key={index}
                            href={link.url || '#'}
                            dangerouslySetInnerHTML={{ __html: link.label }}
                            aria-current={link.active ? 'page' : undefined}
                            className={cn(
                                'rounded-control border px-3.5 py-2 text-body-sm font-semibold transition',
                                link.active
                                    ? 'border-primary-700 bg-primary-700 text-white shadow-soft'
                                    : !link.url
                                      ? 'pointer-events-none border-border opacity-40'
                                      : 'border-border bg-surface text-foreground hover:bg-surface-muted',
                            )}
                        />
                    ))}
                </nav>
            )}
        </PortalLayout>
    );
}
