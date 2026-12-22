import React, { useEffect, useRef } from 'react';
import { Head } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowRight,
    Building2,
    Calendar,
    CheckCircle2,
    CreditCard,
    FileCheck2,
    FileText,
    Mail,
    MapPin,
    Phone,
    Printer,
    Scale,
    ShieldCheck,
    Store,
} from 'lucide-react';
import PublicLayout from '../../Layouts/PublicLayout';
import { Badge, BasistaSeal, Button, Card, Container } from '../../Components/ui';

const SUMMARY_PILLARS = [
    {
        icon: Scale,
        title: 'Municipal Authority',
        detail: 'Governed by RA 7160 and the Basista Municipal Revenue Code under MEEDO supervision.',
    },
    {
        icon: CreditCard,
        title: 'Transparent Billing',
        detail: 'Monthly Statements of Account payable via Treasury Cashier, GCash, or Xendit checkout.',
    },
    {
        icon: Store,
        title: 'Personal Occupancy',
        detail: 'Awarded stalls are non-transferable; subleasing or unauthorized assignment is prohibited.',
    },
    {
        icon: ShieldCheck,
        title: 'Data Privacy (RA 10173)',
        detail: 'Applicant IDs, clearances, and payment records are protected and used strictly for LGU administration.',
    },
];

const ARTICLES = [
    {
        id: 'general-provisions',
        number: 'Article I',
        title: 'General Provisions & Legal Authority',
        paragraphs: [
            'These Terms and Conditions ("Terms") govern your access to and use of the Basista Public Market Stall Rental and Payment Monitoring System ("Portal"), operated by the Municipal Economic Enterprise Development Office (MEEDO) of the Local Government Unit (LGU) of Basista, Province of Pangasinan, Philippines.',
            'By accessing this Portal, registering a vendor account, submitting a stall rental application, or remitting market stall payments electronically or over the counter, you acknowledge that you have read, understood, and agreed to be legally bound by these Terms, the Basista Municipal Revenue Code, and applicable ordinances enacted pursuant to Republic Act No. 7160 (Local Government Code of 1991).',
        ],
        bullets: [
            'If you do not agree to any provision of these Terms, you must discontinue use of the Portal and refrain from submitting an application or account registration.',
            'All official stall awards, lease contracts, billing statements, and notices generated through this Portal carry the administrative authority of MEEDO and the Office of the Municipal Treasurer.',
        ],
    },
    {
        id: 'scope-and-eligibility',
        number: 'Article II',
        title: 'Scope of Portal Services & User Eligibility',
        paragraphs: [
            'The Portal provides digital public access to stall availability, floor plans, online tenancy applications, application tracking, tenant billing statements, online and over-the-counter payment monitoring, official notices, and stall maintenance reporting.',
        ],
        bullets: [
            'Prospective Applicants: Must be of legal age (at least 18 years old), possess legal capacity to enter into a municipal lease agreement, and provide truthful personal and business information.',
            'Registered Market Vendors (Tenants): Stallholders granted portal credentials to review assigned stalls, monthly Statements of Account (SOA), payment receipts, official notices, and maintenance tickets.',
            'Authorized LGU Personnel: MEEDO Administrators and Municipal Treasury Collectors whose actions are strictly logged for public accountability and audit compliance.',
        ],
    },
    {
        id: 'application-and-award',
        number: 'Article III',
        title: 'Stall Rental Application & Award Process',
        paragraphs: [
            'Submitting an online rental application through the Portal initiates an administrative review by MEEDO and does not automatically reserve a stall or establish a lease contract. An official lease takes effect only upon written approval, fulfillment of documentary requirements, and execution of the Market Stall Lease Contract.',
        ],
        bullets: [
            'Documentary Requirements: Applicants must submit clear, authentic copies of a valid government-issued ID, Barangay Business Clearance, recent 2x2 ID photograph, and DTI Registration or Mayor’s Permit (where applicable).',
            'Verification & Misrepresentation: Any falsified document, inaccurate declaration, or concealed prior market delinquency shall be grounds for immediate disqualification or revocation of an awarded stall.',
            'Preference & Assignment: While applicants may indicate a preferred market section or vacant stall, MEEDO reserves the right to assign stalls based on zoning rules, merchandise compatibility, and priority guidelines.',
        ],
    },
    {
        id: 'lease-and-occupancy',
        number: 'Article IV',
        title: 'Lease Contract, Occupancy & Use Restrictions',
        paragraphs: [
            'Upon approval of an application, the stallholder shall occupy and operate the assigned stall in strict conformity with the designated trade zone (Wet Market, Vegetables & Produce, Meat & Poultry, or Dry Goods) and the terms stated in the individual Lease Contract.',
        ],
        bullets: [
            'Prohibition Against Subleasing: Market stalls are public economic enterprise facilities. Stallholders shall NOT sublease, sell, mortgage, transfer, or assign occupancy rights to any third party without prior written approval from MEEDO.',
            'Authorized Merchandise Only: Vendors must sell only the line of merchandise approved for their assigned market section to preserve public health, food safety, and market zoning order.',
            'Continuous Operation: Prolonged, unexplained closure or abandonment of an awarded stall beyond the period allowed by Municipal Ordinance may result in administrative review and contract cancellation.',
            'Structural Alterations: No permanent structural modification, electrical rewiring, or encroachment into common walkways and aisles is permitted without prior written clearance from MEEDO and the Municipal Engineering Office.',
        ],
    },
    {
        id: 'billing-and-payments',
        number: 'Article V',
        title: 'Rental Rates, Monthly Billing & Electronic Payments',
        paragraphs: [
            'Monthly stall rental fees are assessed in accordance with the prevailing schedule of rates established under the Basista Municipal Revenue Code. Statements of Account (SOA) are generated monthly and made accessible through the Vendor Portal.',
        ],
        bullets: [
            'Accepted Payment Channels: Stallholders may settle their obligations in cash at the Office of the Municipal Treasurer / designated Market Collector, or digitally via supported online payment channels (including GCash proof-of-payment submission and Xendit online checkout).',
            'Payment Verification: Online submissions uploaded with reference numbers and receipts remain in "Pending Verification" status until validated by an authorized Treasury Collector against official settlement records.',
            'Official Receipts: Validated payments are recorded in the Daily Collection Journal and reflected in the Vendor Portal with a corresponding Official Receipt (OR) reference for audit and record-keeping.',
            'Payment Disputes: Any discrepancy in billing amounts or unposted payments must be reported to MEEDO or the Municipal Treasury within fifteen (15) calendar days from the statement date, accompanied by proof of payment.',
        ],
    },
    {
        id: 'delinquencies-and-notices',
        number: 'Article VI',
        title: 'Delinquencies, Penalties & Enforcement Notices',
        paragraphs: [
            'Timely settlement of stall rentals is essential to sustain public market operations, utilities, sanitation, and facility upkeep. Failure to pay monthly dues on or before the prescribed due date constitutes delinquency.',
        ],
        bullets: [
            'Surcharges & Penalties: Overdue accounts are subject to applicable late payment penalties and surcharges as prescribed by the Basista Municipal Revenue Code.',
            'Official Notices: MEEDO may issue formal Reminders, Demand Notices, Violation Citations, or Show-Cause Notices through the Portal and/or physical delivery at the stall.',
            'Mandatory Acknowledgment: Vendors are expected to review and acknowledge official notices issued to their account promptly and comply within the stated cure period.',
            'Suspension & Termination: Persistent non-payment, repeated ordinance violations, or material breach of lease obligations may result in suspension of market privileges, padlocks, or termination of the Lease Contract after due administrative process.',
        ],
    },
    {
        id: 'sanitation-and-conduct',
        number: 'Article VII',
        title: 'Sanitation, Maintenance & Market Conduct',
        paragraphs: [
            'All stallholders share the responsibility of keeping the Basista Public Market clean, safe, orderly, and welcoming for residents and shoppers.',
        ],
        bullets: [
            'Operating Hours: Standard public market hours are 4:00 AM to 7:00 PM daily, subject to special advisories issued by LGU Basista.',
            'Sanitation & Waste Management: Vendors must maintain clean display surfaces, properly segregate solid and wet waste, and comply with Municipal Health Office sanitation inspections.',
            'Fair Trade & Weights: All weighing scales and pricing displays must be accurate, calibrated, and compliant with consumer protection regulations.',
            'Maintenance Reporting: Structural, plumbing, drainage, or electrical issues affecting market facilities should be reported promptly via the Portal’s Maintenance Request module.',
        ],
    },
    {
        id: 'data-privacy',
        number: 'Article VIII',
        title: 'Data Privacy & Record Keeping (RA 10173)',
        paragraphs: [
            'The Municipality of Basista and MEEDO are committed to protecting personal information in full compliance with Republic Act No. 10173 (Data Privacy Act of 2012) and its Implementing Rules and Regulations.',
        ],
        bullets: [
            'Purpose of Collection: Personal details, contact numbers, addresses, government IDs, barangay clearances, and payment proofs are collected solely for identity verification, stall lease evaluation, billing administration, tax/revenue accounting, and statutory reporting.',
            'Confidentiality & Security: Access to uploaded documents and account records is restricted to authorized LGU personnel and protected by role-based access controls and activity audit logging.',
            'Data Retention & Rights: Records are retained in accordance with National Archives of the Philippines and Commission on Audit (COA) guidelines. Data subjects may request correction of inaccurate personal information by contacting MEEDO.',
        ],
    },
    {
        id: 'acceptable-use-security',
        number: 'Article IX',
        title: 'Acceptable Use, Account Security & Disclaimers',
        paragraphs: [
            'Users are responsible for maintaining the confidentiality of their Portal login credentials and for all activities performed under their account.',
        ],
        bullets: [
            'Account Safeguarding: Do not share passwords or allow unauthorized individuals to submit applications, upload payment proofs, or acknowledge notices on your behalf. Notify MEEDO immediately if you suspect unauthorized account access.',
            'Prohibited Conduct: Users shall not attempt to bypass access controls, upload malicious files, forge payment receipts, scrape private tenant records, or disrupt Portal availability.',
            'Service Availability: While LGU Basista strives for continuous online availability, scheduled maintenance, network interruptions, or third-party payment gateway downtime may occur. Portal downtime does not waive statutory rental obligations, as over-the-counter Treasury payments remain available during business hours.',
        ],
    },
    {
        id: 'amendments-and-contact',
        number: 'Article X',
        title: 'Amendments, Dispute Resolution & Official Contact',
        paragraphs: [
            'MEEDO reserves the right to revise or update these Terms to reflect amendments to the Basista Municipal Revenue Code, new LGU ordinances, or enhancements to the Portal. Updated Terms take effect upon publication on this page with a revised version date.',
            'Any administrative concern, billing appeal, or lease dispute shall first be brought before the Municipal Economic Enterprise Development Office (MEEDO) for formal review and amicable resolution in accordance with local administrative remedies and Philippine law.',
        ],
        bullets: [],
    },
];

export default function Terms({ documentMeta = {} }) {
    const tocRef = useRef(null);

    const meta = {
        code: documentMeta.code ?? 'MEEDO-TC-2026-01',
        version: documentMeta.version ?? '1.0',
        effectiveDate: documentMeta.effectiveDate ?? 'January 1, 2026',
        lastUpdated: documentMeta.lastUpdated ?? 'January 1, 2026',
        authority: documentMeta.authority ?? 'Municipal Economic Enterprise Development Office (MEEDO), LGU Basista, Pangasinan',
        legalBasis: documentMeta.legalBasis ?? 'Republic Act No. 7160 (Local Government Code of 1991) & Basista Municipal Revenue Code',
        contactEmail: documentMeta.contactEmail ?? 'meedo@basista.gov.ph',
        contactPhone: documentMeta.contactPhone ?? '(075) 522-0000',
        officeAddress: documentMeta.officeAddress ?? 'Basista Public Market Complex, Poblacion, Basista, Pangasinan 2422',
    };

    // Modern Web Guidance (scrollspy): sync aria-current on native scroll-target-group, with IntersectionObserver fallback
    useEffect(() => {
        if (typeof window === 'undefined' || !tocRef.current) {
            return undefined;
        }

        const navEl = tocRef.current;
        const navLinks = Array.from(navEl.querySelectorAll('a[href^="#"]'));
        const supportsScrollTargetGroup =
            typeof CSS !== 'undefined' && typeof CSS.supports === 'function' && CSS.supports('scroll-target-group: auto');

        if (supportsScrollTargetGroup) {
            const syncAriaCurrent = () => {
                const currentLink = navEl.querySelector('a:target-current');
                navLinks.forEach((link) => {
                    link.setAttribute('aria-current', link === currentLink ? 'true' : 'false');
                });
            };

            syncAriaCurrent();
            document.addEventListener('scrollend', syncAriaCurrent);
            return () => document.removeEventListener('scrollend', syncAriaCurrent);
        }

        const sectionIds = navLinks.map((link) => link.getAttribute('href')?.slice(1)).filter(Boolean);
        const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);

        const setActiveId = (activeId) => {
            navLinks.forEach((link) => {
                const isActive = link.getAttribute('href') === `#${activeId}`;
                link.classList.toggle('target-current', isActive);
                link.setAttribute('aria-current', isActive ? 'true' : 'false');
            });
        };

        if (sectionIds.length > 0) {
            setActiveId(sectionIds[0]);
        }

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        const id = entry.target.getAttribute('id');
                        if (id) {
                            setActiveId(id);
                        }
                    }
                });
            },
            { rootMargin: '-25% 0px -65% 0px', threshold: 0 },
        );

        sections.forEach((section) => observer.observe(section));
        return () => observer.disconnect();
    }, []);

    const handlePrint = () => {
        window.print();
    };

    return (
        <PublicLayout>
            <Head title="Terms and Conditions - Basista Public Market" />

            {/* Editorial Municipal Hero Header */}
            <section className="relative overflow-hidden bg-primary-950 text-white print:bg-white print:text-black">
                <div className="pointer-events-none absolute inset-0 print:hidden" aria-hidden="true">
                    <img src="/images/hero.jpg" alt="" className="size-full object-cover object-center opacity-35" />
                    <div
                        className="absolute inset-0"
                        style={{
                            background:
                                'linear-gradient(100deg, rgba(8, 32, 22, 0.96) 0%, rgba(16, 56, 38, 0.88) 55%, rgba(8, 32, 22, 0.78) 100%)',
                        }}
                    />
                </div>

                <Container className="relative z-10 py-12 sm:py-16 print:py-4">
                    <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
                        <div className="max-w-3xl space-y-4">
                            <div className="flex flex-wrap items-center gap-2.5">
                                <Badge tone="white" dot="bg-palengke-yellow" className="print:border-slate-300 print:text-black">
                                    Official Policy Document
                                </Badge>
                                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-palengke-yellow print:text-slate-600">
                                    Doc No. {meta.code} &middot; Rev {meta.version}
                                </span>
                            </div>

                            <h1 className="font-display text-h1 text-white print:text-black">
                                Terms and Conditions
                            </h1>

                            <p className="max-w-2xl text-body text-white/85 print:text-slate-700">
                                Governing policies, stall lease obligations, payment regulations, and data privacy standards
                                for the Basista Public Market Stall Rental &amp; Payment Monitoring System.
                            </p>

                            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 text-caption text-white/75 print:text-slate-600">
                                <span className="inline-flex items-center gap-1.5">
                                    <Calendar className="size-3.5 text-palengke-yellow print:text-slate-500" aria-hidden="true" />
                                    Effective: <strong className="font-semibold text-white print:text-black">{meta.effectiveDate}</strong>
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <Building2 className="size-3.5 text-palengke-yellow print:text-slate-500" aria-hidden="true" />
                                    Issuing Office: <strong className="font-semibold text-white print:text-black">MEEDO, LGU Basista</strong>
                                </span>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 print:hidden">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={handlePrint}
                                leftIcon={<Printer className="size-4" />}
                                className="border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white">
                                Print / Save PDF
                            </Button>
                            <Button
                                href="/apply"
                                variant="primary"
                                rightIcon={<ArrowRight className="size-4" />}
                                className="bg-palengke-yellow text-[#090c0a] hover:bg-amber-300">
                                Apply for a Stall
                            </Button>
                        </div>
                    </div>
                </Container>

                <div className="awning-stripe awning-green relative z-10 print:hidden" aria-hidden="true" />
            </section>

            {/* Executive Summary Pillars */}
            <section className="border-b border-border bg-surface-muted/50 py-8 print:hidden">
                <Container>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {SUMMARY_PILLARS.map((pillar) => {
                            const Icon = pillar.icon;
                            return (
                                <div
                                    key={pillar.title}
                                    className="rounded-card border border-border bg-surface p-4 shadow-soft">
                                    <div className="flex items-center gap-2.5">
                                        <span className="grid size-9 shrink-0 place-items-center rounded-control bg-primary-soft text-primary-soft-foreground">
                                            <Icon className="size-4" aria-hidden="true" />
                                        </span>
                                        <h2 className="font-display text-body-sm font-bold text-foreground">
                                            {pillar.title}
                                        </h2>
                                    </div>
                                    <p className="mt-2.5 text-caption leading-relaxed text-muted-foreground">
                                        {pillar.detail}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </Container>
            </section>

            {/* Main Legal Content & Sticky Scrollspy TOC */}
            <Container className="py-10 sm:py-14 print:py-6">
                <div className="grid gap-8 lg:grid-cols-[17rem_minmax(0,1fr)] xl:grid-cols-[19rem_minmax(0,1fr)]">
                    {/* Left Sticky Navigation (Scrollspy) */}
                    <aside className="print:hidden">
                        <div className="space-y-4 lg:sticky lg:top-24">
                            <Card padding="md" className="space-y-3">
                                <div className="flex items-center justify-between border-b border-border pb-3">
                                    <span className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                                        Contents
                                    </span>
                                    <span className="text-caption font-semibold text-primary">
                                        {ARTICLES.length} Articles
                                    </span>
                                </div>

                                <nav
                                    ref={tocRef}
                                    aria-label="Terms and Conditions sections"
                                    className="terms-toc flex flex-col space-y-1">
                                    {ARTICLES.map((article) => (
                                        <a
                                            key={article.id}
                                            href={`#${article.id}`}
                                            className="group flex items-start gap-2.5 rounded-r-control border-l-2 border-transparent px-3 py-2 text-caption font-medium text-muted-foreground transition hover:bg-surface-muted hover:text-foreground">
                                            <span
                                                className="terms-toc-dot mt-1.5 size-1.5 shrink-0 rounded-full bg-border-strong transition-transform group-hover:bg-primary"
                                                aria-hidden="true"
                                            />
                                            <span className="leading-snug">
                                                <span className="block font-mono text-[10px] uppercase tracking-wider opacity-75">
                                                    {article.number}
                                                </span>
                                                <span>{article.title}</span>
                                            </span>
                                        </a>
                                    ))}
                                </nav>
                            </Card>

                            {/* Quick Legal Basis Card */}
                            <div className="rounded-card border border-primary/20 bg-primary-soft/50 p-4 text-caption text-primary-soft-foreground">
                                <div className="flex items-center gap-2 font-bold">
                                    <FileCheck2 className="size-4 shrink-0 text-primary" aria-hidden="true" />
                                    <span>Statutory Legal Basis</span>
                                </div>
                                <p className="mt-1.5 leading-relaxed opacity-90">{meta.legalBasis}</p>
                            </div>
                        </div>
                    </aside>

                    {/* Right Document Body */}
                    <article className="space-y-6">
                        {/* Official Header Notice inside Document */}
                        <Card padding="lg" className="border-primary/20">
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                <div className="flex items-center gap-3.5">
                                    <BasistaSeal size="md" />
                                    <div>
                                        <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-primary">
                                            Republic of the Philippines &middot; Province of Pangasinan
                                        </p>
                                        <h2 className="font-display text-h4 text-foreground">
                                            Municipality of Basista — Public Market Administration
                                        </h2>
                                        <p className="text-caption text-muted-foreground">{meta.authority}</p>
                                    </div>
                                </div>
                                <div className="rounded-control border border-border bg-surface-muted/70 px-3.5 py-2 text-caption">
                                    <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                                        Document Reference
                                    </div>
                                    <div className="font-mono font-bold text-foreground">{meta.code}</div>
                                </div>
                            </div>

                            <div className="mt-5 flex items-start gap-3 rounded-control border border-warning/30 bg-warning-soft/60 p-3.5 text-body-sm text-warning-soft-foreground">
                                <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
                                <p className="leading-relaxed">
                                    <strong>Important Notice:</strong> Please read these Terms and Conditions carefully before
                                    applying for a market stall, creating a vendor account, or making any online payment.
                                    Checking the acceptance box during registration or application constitutes your binding
                                    electronic consent.
                                </p>
                            </div>
                        </Card>

                        {/* Articles */}
                        {ARTICLES.map((article) => (
                            <section
                                key={article.id}
                                id={article.id}
                                tabIndex={-1}
                                className="scroll-mt-28 rounded-card border border-border bg-surface p-6 shadow-soft outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-8 print:break-inside-avoid print:shadow-none">
                                <div className="flex flex-wrap items-center gap-2.5 border-b border-border pb-4">
                                    <span className="rounded-full bg-primary-soft px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-primary-soft-foreground">
                                        {article.number}
                                    </span>
                                    <h2 className="font-display text-h3 text-foreground">{article.title}</h2>
                                </div>

                                <div className="mt-5 space-y-4 text-body-sm leading-relaxed text-foreground/90 sm:text-body">
                                    {article.paragraphs.map((paragraph, index) => (
                                        <p key={index}>{paragraph}</p>
                                    ))}

                                    {article.bullets.length > 0 && (
                                        <ul className="space-y-3 pt-1">
                                            {article.bullets.map((bullet, index) => {
                                                const separatorIndex = bullet.indexOf(':');
                                                const hasHeading = separatorIndex > 0 && separatorIndex < 48;
                                                const heading = hasHeading ? bullet.slice(0, separatorIndex + 1) : null;
                                                const body = hasHeading ? bullet.slice(separatorIndex + 1) : bullet;

                                                return (
                                                    <li
                                                        key={index}
                                                        className="flex items-start gap-3 rounded-control bg-surface-muted/45 px-4 py-3 text-body-sm leading-relaxed">
                                                        <CheckCircle2
                                                            className="mt-0.5 size-4 shrink-0 text-primary"
                                                            aria-hidden="true"
                                                        />
                                                        <span>
                                                            {heading && (
                                                                <strong className="font-semibold text-foreground">
                                                                    {heading}
                                                                </strong>
                                                            )}
                                                            <span className="text-muted-foreground">{body}</span>
                                                        </span>
                                                    </li>
                                                );
                                            })}
                                        </ul>
                                    )}
                                </div>
                            </section>
                        ))}

                        {/* Official Contact & Inquiries Footer Card */}
                        <Card padding="lg" className="border-primary/25 bg-surface-muted/40 print:break-inside-avoid">
                            <div className="grid gap-6 md:grid-cols-2 md:items-center">
                                <div className="space-y-2">
                                    <div className="inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-primary">
                                        <FileText className="size-3.5" aria-hidden="true" />
                                        Official Inquiries &amp; Compliance Desk
                                    </div>
                                    <h3 className="font-display text-h4 text-foreground">
                                        Questions about these Terms or your lease?
                                    </h3>
                                    <p className="text-body-sm text-muted-foreground">
                                        Visit or contact the Municipal Economic Enterprise Development Office (MEEDO) during
                                        official office hours for clarifications on stall leases, rates, or notices.
                                    </p>
                                </div>

                                <dl className="space-y-2.5 rounded-control border border-border bg-surface p-4 text-body-sm">
                                    <div className="flex items-start gap-2.5">
                                        <MapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                                        <div>
                                            <dt className="sr-only">Office Address</dt>
                                            <dd className="font-medium text-foreground">{meta.officeAddress}</dd>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2.5">
                                        <Phone className="size-4 shrink-0 text-primary" aria-hidden="true" />
                                        <div>
                                            <dt className="sr-only">Telephone</dt>
                                            <dd className="text-muted-foreground">{meta.contactPhone}</dd>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2.5">
                                        <Mail className="size-4 shrink-0 text-primary" aria-hidden="true" />
                                        <div>
                                            <dt className="sr-only">Email</dt>
                                            <dd className="text-muted-foreground">{meta.contactEmail}</dd>
                                        </div>
                                    </div>
                                </dl>
                            </div>

                            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5 print:hidden">
                                <p className="text-caption text-muted-foreground">
                                    Ready to proceed with your market stall tenancy?
                                </p>
                                <div className="flex flex-wrap items-center gap-2.5">
                                    <Button href="/register" variant="outline" size="sm">
                                        Register Vendor Account
                                    </Button>
                                    <Button href="/apply" variant="primary" size="sm" rightIcon={<ArrowRight className="size-4" />}>
                                        Proceed to Application
                                    </Button>
                                </div>
                            </div>
                        </Card>
                    </article>
                </div>
            </Container>
        </PublicLayout>
    );
}
