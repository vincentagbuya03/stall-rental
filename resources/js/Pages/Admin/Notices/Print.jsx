import React from 'react';
import { ArrowLeft, Printer } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import { BasistaSeal, Button, Card } from '../../../Components/ui';

function formatDate(value) {
    if (!value) {
        return '—';
    }
    return new Date(value).toLocaleDateString('en-PH', { month: 'long', day: 'numeric', year: 'numeric' });
}

export default function NoticesPrint({ notice }) {
    return (
        <AdminLayout
            title={`Notice ${notice.notice_number}`}
            description="Official printable notice from the Basista MEEDO office."
            breadcrumbs={[
                { label: 'Admin', href: '/admin/dashboard' },
                { label: 'Notices & Violations', href: '/admin/notices' },
                { label: notice.notice_number },
            ]}
            headerActions={
                <div className="flex gap-2">
                    <Button href="/admin/notices" variant="outline" size="sm" leftIcon={<ArrowLeft className="size-4" />}>
                        Back
                    </Button>
                    <Button variant="primary" size="sm" leftIcon={<Printer className="size-4" />} onClick={() => window.print()}>
                        Print Notice
                    </Button>
                </div>
            }>
            <Card className="mx-auto max-w-3xl overflow-hidden print:border-none print:shadow-none">
                <div className="awning-stripe awning-terracotta print:hidden" aria-hidden="true" />
                <div className="p-6 sm:p-10 print:p-0">
                    <div className="flex flex-col items-center border-b-2 border-foreground pb-6 text-center">
                        <BasistaSeal size="lg" className="mb-3" />
                        <p className="text-caption font-semibold uppercase tracking-wider text-muted-foreground">
                            Republic of the Philippines · Province of Pangasinan
                        </p>
                        <h2 className="mt-1 font-display text-h3 uppercase text-foreground">Municipality of Basista</h2>
                        <p className="text-caption font-bold uppercase tracking-[0.14em] text-primary">
                            Municipal Economic Enterprise Development Office (MEEDO)
                        </p>
                    </div>

                    <div className="my-6 flex flex-wrap items-start justify-between gap-4 text-body-sm">
                        <div>
                            <p className="text-caption font-bold uppercase text-muted-foreground">To Stallholder:</p>
                            <p className="font-display text-body font-bold text-foreground">{notice.vendor?.name}</p>
                            {notice.stall && (
                                <p className="text-muted-foreground">
                                    Stall #{notice.stall.stall_number} ({notice.stall.section?.name})
                                </p>
                            )}
                        </div>
                        <div className="sm:text-right">
                            <p className="font-mono font-bold text-foreground">Notice #: {notice.notice_number}</p>
                            <p className="text-caption text-muted-foreground">Issued: {formatDate(notice.created_at)}</p>
                            {notice.deadline_date && (
                                <p className="text-caption font-bold text-danger">
                                    Deadline: {formatDate(notice.deadline_date)}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="my-6 rounded-card border border-border bg-surface-muted/40 p-6">
                        <h3 className="font-display text-h4 text-foreground">{notice.title}</h3>
                        <p className="mt-3 whitespace-pre-line text-body-sm leading-relaxed text-foreground">
                            {notice.message}
                        </p>
                    </div>

                    <div className="mt-12 grid grid-cols-2 gap-8 border-t border-border pt-6 text-caption">
                        <div>
                            <p className="text-muted-foreground">Issued by:</p>
                            <div className="mt-10 border-t border-foreground pt-1.5 font-bold text-foreground">
                                {notice.issuer?.name ?? 'MEEDO ADMINISTRATOR'}
                                <div className="font-normal text-muted-foreground">Basista Public Market</div>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-muted-foreground">Received by:</p>
                            <div className="mt-10 border-t border-foreground pt-1.5 font-bold text-foreground">
                                {notice.vendor?.name ?? 'STALLHOLDER'}
                                <div className="font-normal text-muted-foreground">Signature over Printed Name</div>
                            </div>
                        </div>
                    </div>
                </div>
            </Card>
        </AdminLayout>
    );
}
