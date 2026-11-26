import React, { useRef, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import PublicLayout from '../../Layouts/PublicLayout';
import { Badge, Button, Card, Container, inputClass } from '../../Components/ui';
import { peso, stallStatus } from '../../lib/status';

const legend = ['available', 'occupied', 'under_maintenance', 'reserved'];

export default function Stalls({ stalls, sections, sectionId, status, search }) {
    const [viewMode, setViewMode] = useState('grid');
    const [selectedStall, setSelectedStall] = useState(null);
    const modalRef = useRef(null);

    const [formState, setFormState] = useState({
        search: search || '',
        section_id: sectionId || '',
        status: status || '',
    });

    const handleFilterSubmit = (event) => {
        event.preventDefault();
        router.get('/stalls', formState, { preserveState: true });
    };

    const handleReset = () => {
        setFormState({ search: '', section_id: '', status: '' });
        router.get('/stalls', {}, { preserveState: true });
    };

    const openStallModal = (stall) => {
        setSelectedStall(stall);
        modalRef.current?.showModal();
    };

    const closeStallModal = () => {
        modalRef.current?.close();
    };

    return (
        <PublicLayout>
            <Head title="Stalls & Interactive Floor Map - Basista Public Market" />

            <section className="border-b border-slate-800 bg-slate-950 py-12 text-white">
                <Container>
                    <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                        <div className="max-w-2xl">
                            <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-400">Basista Public Market</p>
                            <h1 className="mt-2 text-3xl font-bold tracking-tight text-balance sm:text-4xl">
                                Stall directory &amp; availability map
                            </h1>
                            <p className="mt-2 text-sm leading-relaxed text-slate-300 text-pretty sm:text-base">
                                Browse stalls by section, compare rental pricing, and check live occupancy status.
                            </p>
                        </div>
                        <Button href="/apply" size="md">
                            <i className="fa-solid fa-file-pen" aria-hidden="true"></i>
                            Apply for a stall
                        </Button>
                    </div>

                    <ul className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/10 pt-5 text-sm">
                        <li className="font-semibold text-slate-300">Status legend</li>
                        {legend.map((key) => {
                            const meta = stallStatus(key);
                            return (
                                <li key={key} className="flex items-center gap-2 text-slate-300">
                                    <span className={`size-2.5 rounded-full ${meta.dot}`} aria-hidden="true" />
                                    {meta.label}
                                </li>
                            );
                        })}
                    </ul>
                </Container>
            </section>

            <Container className="py-10">
                <Card className="p-5 sm:p-6">
                    <search>
                        <form onSubmit={handleFilterSubmit} className="grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            <div>
                                <label htmlFor="search-input" className="mb-1.5 block text-sm font-semibold text-slate-700">
                                    Search stall or location
                                </label>
                                <div className="relative">
                                    <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                                        <i className="fa-solid fa-magnifying-glass text-sm" aria-hidden="true"></i>
                                    </span>
                                    <input
                                        type="search"
                                        id="search-input"
                                        value={formState.search}
                                        onChange={(event) => setFormState({ ...formState, search: event.target.value })}
                                        placeholder="e.g. WET-M01 or East Gate"
                                        autoComplete="off"
                                        spellCheck={false}
                                        className={`${inputClass} pl-10`}
                                    />
                                </div>
                            </div>

                            <div>
                                <label htmlFor="section-select" className="mb-1.5 block text-sm font-semibold text-slate-700">
                                    Market section
                                </label>
                                <select
                                    id="section-select"
                                    value={formState.section_id}
                                    onChange={(event) => setFormState({ ...formState, section_id: event.target.value })}
                                    className={inputClass}>
                                    <option value="">All market sections</option>
                                    {sections.map((section) => (
                                        <option key={section.id} value={section.id}>
                                            {section.name} ({section.code})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label htmlFor="status-select" className="mb-1.5 block text-sm font-semibold text-slate-700">
                                    Occupancy status
                                </label>
                                <select
                                    id="status-select"
                                    value={formState.status}
                                    onChange={(event) => setFormState({ ...formState, status: event.target.value })}
                                    className={inputClass}>
                                    <option value="">All statuses</option>
                                    <option value="available">Available for rent</option>
                                    <option value="occupied">Occupied</option>
                                    <option value="under_maintenance">Under maintenance</option>
                                    <option value="reserved">Reserved</option>
                                </select>
                            </div>

                            <div className="flex gap-2">
                                <Button type="submit" className="flex-1">
                                    Filter stalls
                                </Button>
                                <Button type="button" variant="outline" onClick={handleReset}>
                                    Reset
                                </Button>
                            </div>
                        </form>
                    </search>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                        <div className="inline-flex rounded-xl bg-slate-100 p-1" role="group" aria-label="View mode">
                            <button
                                type="button"
                                onClick={() => setViewMode('grid')}
                                aria-pressed={viewMode === 'grid'}
                                className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                                    viewMode === 'grid' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                                }`}>
                                <i className="fa-solid fa-grip" aria-hidden="true"></i>
                                Card grid
                            </button>
                            <button
                                type="button"
                                onClick={() => setViewMode('map')}
                                aria-pressed={viewMode === 'map'}
                                className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                                    viewMode === 'map' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                                }`}>
                                <i className="fa-solid fa-map-location-dot" aria-hidden="true"></i>
                                Floor map
                            </button>
                        </div>

                        <p className="text-sm text-slate-500">
                            Showing <span className="font-bold text-slate-800">{stalls.total}</span> registered stalls
                        </p>
                    </div>
                </Card>

                {viewMode === 'grid' && (
                    <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {stalls.data && stalls.data.length > 0 ? (
                            stalls.data.map((stall) => {
                                const meta = stallStatus(stall.status);
                                return (
                                    <Card
                                        key={stall.id}
                                        className="flex flex-col p-5 transition hover:-translate-y-0.5 hover:shadow-card-hover">
                                        <div className="flex items-center justify-between gap-3">
                                            <Badge tone={meta.tone} dot={meta.dot}>
                                                {meta.label}
                                            </Badge>
                                            <span className="text-sm font-medium text-slate-500">{stall.section?.code}</span>
                                        </div>

                                        <h2 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">{stall.stall_number}</h2>
                                        <p className="text-sm text-slate-500">{stall.section?.name}</p>

                                        <dl className="mt-4 space-y-2 rounded-xl bg-slate-50 p-4 text-sm">
                                            <div className="flex justify-between gap-4">
                                                <dt className="text-slate-500">Floor area</dt>
                                                <dd className="font-semibold text-slate-800">{stall.size_sqm} m²</dd>
                                            </div>
                                            <div className="flex justify-between gap-4">
                                                <dt className="text-slate-500">Monthly rent</dt>
                                                <dd className="font-bold text-emerald-700">{peso(stall.monthly_rate)}</dd>
                                            </div>
                                            <div className="flex justify-between gap-4 border-t border-slate-200/70 pt-2">
                                                <dt className="text-slate-500">Location</dt>
                                                <dd className="max-w-36 truncate text-right font-medium text-slate-700">
                                                    {stall.location_notes || 'Standard corridor'}
                                                </dd>
                                            </div>
                                        </dl>

                                        <div className="mt-auto pt-5">
                                            {stall.status === 'available' ? (
                                                <div className="grid grid-cols-2 gap-2">
                                                    <Button type="button" variant="outline" size="sm" onClick={() => openStallModal(stall)}>
                                                        View specs
                                                    </Button>
                                                    <Button href={`/apply?stall_id=${stall.id}`} size="sm">
                                                        Apply now
                                                    </Button>
                                                </div>
                                            ) : (
                                                <Button type="button" variant="outline" size="sm" className="w-full" onClick={() => openStallModal(stall)}>
                                                    View stall details
                                                </Button>
                                            )}
                                        </div>
                                    </Card>
                                );
                            })
                        ) : (
                            <Card className="col-span-full border-dashed p-12 text-center">
                                <i className="fa-solid fa-filter-circle-xmark text-3xl text-slate-400" aria-hidden="true"></i>
                                <h2 className="mt-3 text-base font-bold text-slate-800">No stalls match your filters</h2>
                                <p className="mt-1 text-sm text-slate-500">Try resetting the search keywords or section dropdown.</p>
                                <div className="mt-5">
                                    <Button type="button" onClick={handleReset}>
                                        Clear all filters
                                    </Button>
                                </div>
                            </Card>
                        )}
                    </div>
                )}

                {viewMode === 'map' && (
                    <Card className="mt-8 p-6">
                        <div className="mb-6 border-b border-slate-100 pb-5">
                            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                                <i className="fa-solid fa-building text-emerald-600" aria-hidden="true"></i>
                                Basista Public Market floor plan
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">Select any stall tile to view specifications and lease terms.</p>
                        </div>

                        <div className="space-y-5">
                            {sections.map((section) => {
                                const sectionStalls = stalls.data?.filter((stall) => stall.market_section_id === section.id) || [];
                                return (
                                    <div key={section.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                                        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                                            <div className="flex items-center gap-2">
                                                <span className="size-2.5 rounded-full bg-emerald-600" aria-hidden="true" />
                                                <h3 className="text-sm font-bold text-slate-800">{section.name}</h3>
                                                <Badge tone="slate">{section.code}</Badge>
                                            </div>
                                            <span className="text-sm text-slate-500">{sectionStalls.length} stalls filtered</span>
                                        </div>

                                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
                                            {sectionStalls.length > 0 ? (
                                                sectionStalls.map((stall) => {
                                                    const meta = stallStatus(stall.status);
                                                    const colorClass =
                                                        stall.status === 'available'
                                                            ? 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:border-emerald-600 hover:bg-emerald-600 hover:text-white'
                                                            : stall.status === 'occupied'
                                                              ? 'border-blue-300 bg-blue-50 text-blue-800 hover:border-blue-600 hover:bg-blue-600 hover:text-white'
                                                              : stall.status === 'under_maintenance'
                                                                ? 'border-amber-300 bg-amber-50 text-amber-800 hover:border-amber-600 hover:bg-amber-600 hover:text-white'
                                                                : 'border-violet-300 bg-violet-50 text-violet-800 hover:border-violet-600 hover:bg-violet-600 hover:text-white';

                                                    return (
                                                        <button
                                                            key={stall.id}
                                                            type="button"
                                                            onClick={() => openStallModal(stall)}
                                                            className={`flex flex-col items-center justify-center rounded-xl border p-3 text-center transition ${colorClass}`}>
                                                            <span className="text-sm font-bold tracking-tight">{stall.stall_number}</span>
                                                            <span className="mt-0.5 text-[11px] opacity-80">{stall.size_sqm} m²</span>
                                                            <span className="sr-only">{meta.label}</span>
                                                        </button>
                                                    );
                                                })
                                            ) : (
                                                <p className="col-span-full py-4 text-center text-sm italic text-slate-400">
                                                    No stalls match your filters in this section.
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </Card>
                )}

                {viewMode === 'grid' && stalls.links && stalls.links.length > 3 && (
                    <nav className="mt-8 flex items-center justify-center gap-1" aria-label="Pagination">
                        {stalls.links.map((link, index) => (
                            <Link
                                key={index}
                                href={link.url || '#'}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                                aria-current={link.active ? 'page' : undefined}
                                className={`rounded-xl border px-3.5 py-2 text-sm font-semibold transition ${
                                    link.active
                                        ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm'
                                        : !link.url
                                          ? 'pointer-events-none border-slate-200 opacity-40'
                                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                                }`}
                            />
                        ))}
                    </nav>
                )}
            </Container>

            <dialog
                ref={modalRef}
                aria-labelledby="stall-modal-title"
                className="my-auto w-full max-w-md rounded-3xl border-0 bg-white p-0 shadow-2xl backdrop:bg-slate-950/60 backdrop:backdrop-blur-sm">
                {selectedStall && (
                    <div className="p-6">
                        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
                            <div>
                                <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-600">
                                    {selectedStall.section?.name}
                                </p>
                                <h2 id="stall-modal-title" className="mt-1 text-2xl font-bold text-slate-900">
                                    Stall {selectedStall.stall_number}
                                </h2>
                            </div>
                            <button
                                type="button"
                                onClick={closeStallModal}
                                aria-label="Close dialog"
                                className="grid size-9 place-items-center rounded-full bg-slate-100 text-slate-500 transition hover:bg-slate-200">
                                <i className="fa-solid fa-xmark text-sm" aria-hidden="true"></i>
                            </button>
                        </div>

                        <div className="space-y-3 py-5">
                            <div className="flex items-center justify-between gap-4 text-sm">
                                <span className="text-slate-500">Status</span>
                                <Badge tone={stallStatus(selectedStall.status).tone} dot={stallStatus(selectedStall.status).dot}>
                                    {stallStatus(selectedStall.status).label}
                                </Badge>
                            </div>

                            <dl className="space-y-2 rounded-2xl border border-slate-100 bg-slate-50 p-4 text-sm">
                                <div className="flex justify-between gap-4">
                                    <dt className="text-slate-500">Floor dimension</dt>
                                    <dd className="font-semibold text-slate-900">{selectedStall.size_sqm} sq. meters</dd>
                                </div>
                                <div className="flex justify-between gap-4">
                                    <dt className="text-slate-500">Monthly lease</dt>
                                    <dd className="text-base font-bold text-emerald-700">{peso(selectedStall.monthly_rate)}</dd>
                                </div>
                                <div className="flex justify-between gap-4 border-t border-slate-200/70 pt-2">
                                    <dt className="text-slate-500">Location</dt>
                                    <dd className="font-medium text-slate-700">{selectedStall.location_notes || 'Standard corridor'}</dd>
                                </div>
                            </dl>
                        </div>

                        <div className="flex gap-3 pt-2">
                            <Button type="button" variant="outline" onClick={closeStallModal} className="flex-1">
                                Close
                            </Button>
                            {selectedStall.status === 'available' && (
                                <Button href={`/apply?stall_id=${selectedStall.id}`} className="flex-1">
                                    <i className="fa-solid fa-file-pen text-xs" aria-hidden="true"></i>
                                    Apply
                                </Button>
                            )}
                        </div>
                    </div>
                )}
            </dialog>
        </PublicLayout>
    );
}
