import React from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import PublicLayout from '../../Layouts/PublicLayout';

const peso = (amount) =>
    `₱${Number(amount).toLocaleString('en-PH', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;

export default function Apply({ sections, availableStalls, selectedStall }) {
    const { auth } = usePage().props;
    const user = auth?.user;

    const { data, setData, post, processing, errors } = useForm({
        preferred_section_id: selectedStall?.market_section_id ?? '',
        preferred_stall_id: selectedStall?.id ?? '',
        applicant_name: user?.name ?? '',
        phone: user?.phone ?? '',
        email: user?.email ?? '',
        address: user?.address ?? '',
        business_name: user?.business_name ?? '',
        business_type: '',
        valid_id: null,
        barangay_clearance: null,
        dti_permit: null,
        id_photo: null,
        terms: false,
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/apply', { forceFormData: true });
    };

    const errorList = Object.values(errors);

    return (
        <PublicLayout>
            <Head title="Apply for Market Stall - Basista Public Market" />

            <div className="bg-slate-900 text-white py-10 border-b border-slate-800">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                    <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">Basista Public Market</span>
                    <h1 className="text-2xl sm:text-3xl font-black mt-1">Market Stall Rental Application</h1>
                    <p className="text-xs sm:text-sm text-slate-300 mt-1">
                        Complete the application form below. Our Municipal Economic Enterprise Development Office (MEEDO) will evaluate your business credentials.
                    </p>
                </div>
            </div>

            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-sm">
                    {errorList.length > 0 && (
                        <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                            <div className="font-bold mb-1">Please correct the following errors:</div>
                            <ul className="list-disc pl-4 space-y-1">
                                {errorList.map((error, i) => (
                                    <li key={i}>{error}</li>
                                ))}
                            </ul>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-8">
                        <div>
                            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 pb-2 border-b border-slate-100 flex items-center gap-2">
                                <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-bold">1</span>
                                <span>Stall Selection &amp; Preference</span>
                            </h3>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label htmlFor="preferred_section_id" className="block text-xs font-semibold text-slate-700 mb-1">
                                        Target Market Section *
                                    </label>
                                    <select
                                        id="preferred_section_id"
                                        value={data.preferred_section_id}
                                        onChange={(e) => setData('preferred_section_id', e.target.value)}
                                        required
                                        className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 outline-none bg-white">
                                        <option value="">-- Choose Section --</option>
                                        {sections.map((sec) => (
                                            <option key={sec.id} value={sec.id}>
                                                {sec.name} ({sec.code}) - Base: {peso(sec.default_monthly_rate)}/mo
                                            </option>
                                        ))}
                                    </select>
                                    {errors.preferred_section_id && (
                                        <p className="text-[11px] text-rose-600 mt-1">{errors.preferred_section_id}</p>
                                    )}
                                </div>

                                <div>
                                    <label htmlFor="preferred_stall_id" className="block text-xs font-semibold text-slate-700 mb-1">
                                        Preferred Specific Stall (Optional)
                                    </label>
                                    <select
                                        id="preferred_stall_id"
                                        value={data.preferred_stall_id}
                                        onChange={(e) => setData('preferred_stall_id', e.target.value)}
                                        className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 outline-none bg-white">
                                        <option value="">-- Any Available Stall in Section --</option>
                                        {availableStalls.map((st) => (
                                            <option key={st.id} value={st.id}>
                                                {st.stall_number} ({st.size_sqm} sqm) - {peso(st.monthly_rate)}/mo
                                            </option>
                                        ))}
                                    </select>
                                    {errors.preferred_stall_id && (
                                        <p className="text-[11px] text-rose-600 mt-1">{errors.preferred_stall_id}</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div>
                            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 pb-2 border-b border-slate-100 flex items-center gap-2">
                                <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-bold">2</span>
                                <span>Applicant Personal Information</span>
                            </h3>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                <div className="sm:col-span-2">
                                    <label htmlFor="applicant_name" className="block text-xs font-semibold text-slate-700 mb-1">
                                        Full Applicant Name *
                                    </label>
                                    <input
                                        type="text"
                                        id="applicant_name"
                                        value={data.applicant_name}
                                        onChange={(e) => setData('applicant_name', e.target.value)}
                                        required
                                        className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                                        placeholder="e.g. Maria Clara Santos"
                                    />
                                    {errors.applicant_name && (
                                        <p className="text-[11px] text-rose-600 mt-1">{errors.applicant_name}</p>
                                    )}
                                </div>

                                <div>
                                    <label htmlFor="phone" className="block text-xs font-semibold text-slate-700 mb-1">
                                        Contact Phone Number *
                                    </label>
                                    <input
                                        type="text"
                                        id="phone"
                                        value={data.phone}
                                        onChange={(e) => setData('phone', e.target.value)}
                                        required
                                        className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                                        placeholder="0918-123-4567"
                                    />
                                    {errors.phone && <p className="text-[11px] text-rose-600 mt-1">{errors.phone}</p>}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                                <div>
                                    <label htmlFor="email" className="block text-xs font-semibold text-slate-700 mb-1">
                                        Email Address *
                                    </label>
                                    <input
                                        type="email"
                                        id="email"
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        required
                                        className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                                        placeholder="maria@example.com"
                                    />
                                    {errors.email && <p className="text-[11px] text-rose-600 mt-1">{errors.email}</p>}
                                </div>

                                <div>
                                    <label htmlFor="address" className="block text-xs font-semibold text-slate-700 mb-1">
                                        Barangay &amp; Street Address in Basista *
                                    </label>
                                    <input
                                        type="text"
                                        id="address"
                                        value={data.address}
                                        onChange={(e) => setData('address', e.target.value)}
                                        required
                                        className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                                        placeholder="e.g. Brgy. Poblacion, Basista, Pangasinan"
                                    />
                                    {errors.address && <p className="text-[11px] text-rose-600 mt-1">{errors.address}</p>}
                                </div>
                            </div>
                        </div>

                        <div>
                            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 pb-2 border-b border-slate-100 flex items-center gap-2">
                                <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-bold">3</span>
                                <span>Business Details</span>
                            </h3>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label htmlFor="business_name" className="block text-xs font-semibold text-slate-700 mb-1">
                                        Proposed Business / Trade Name *
                                    </label>
                                    <input
                                        type="text"
                                        id="business_name"
                                        value={data.business_name}
                                        onChange={(e) => setData('business_name', e.target.value)}
                                        required
                                        className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                                        placeholder="e.g. Maria Fresh Farm Produce & Fruits"
                                    />
                                    {errors.business_name && (
                                        <p className="text-[11px] text-rose-600 mt-1">{errors.business_name}</p>
                                    )}
                                </div>

                                <div>
                                    <label htmlFor="business_type" className="block text-xs font-semibold text-slate-700 mb-1">
                                        Nature / Line of Merchandise *
                                    </label>
                                    <input
                                        type="text"
                                        id="business_type"
                                        value={data.business_type}
                                        onChange={(e) => setData('business_type', e.target.value)}
                                        required
                                        className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                                        placeholder="e.g. Fresh Meat, Seafood, RTW Clothing, Grains"
                                    />
                                    {errors.business_type && (
                                        <p className="text-[11px] text-rose-600 mt-1">{errors.business_type}</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div>
                            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 pb-2 border-b border-slate-100 flex items-center gap-2">
                                <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-bold">4</span>
                                <span>Document Uploads (Scanned or Clear Photo)</span>
                            </h3>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                                    <label htmlFor="valid_id" className="block text-xs font-bold text-slate-800 mb-1">
                                        1. Valid Government ID
                                    </label>
                                    <p className="text-[11px] text-slate-500 mb-2">
                                        PhilID, Driver's License, Voter's ID (JPEG, PNG, PDF up to 4MB)
                                    </p>
                                    <input
                                        type="file"
                                        id="valid_id"
                                        accept=".jpg,.jpeg,.png,.pdf"
                                        onChange={(e) => setData('valid_id', e.target.files[0] ?? null)}
                                        className="text-xs text-slate-600 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100"
                                    />
                                    {errors.valid_id && <p className="text-[11px] text-rose-600 mt-1">{errors.valid_id}</p>}
                                </div>

                                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                                    <label htmlFor="barangay_clearance" className="block text-xs font-bold text-slate-800 mb-1">
                                        2. Barangay Business Clearance
                                    </label>
                                    <p className="text-[11px] text-slate-500 mb-2">Issued by your Barangay of residence in Basista</p>
                                    <input
                                        type="file"
                                        id="barangay_clearance"
                                        accept=".jpg,.jpeg,.png,.pdf"
                                        onChange={(e) => setData('barangay_clearance', e.target.files[0] ?? null)}
                                        className="text-xs text-slate-600 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100"
                                    />
                                    {errors.barangay_clearance && (
                                        <p className="text-[11px] text-rose-600 mt-1">{errors.barangay_clearance}</p>
                                    )}
                                </div>

                                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                                    <label htmlFor="id_photo" className="block text-xs font-bold text-slate-800 mb-1">
                                        3. 2x2 ID Photo
                                    </label>
                                    <p className="text-[11px] text-slate-500 mb-2">White background recent picture</p>
                                    <input
                                        type="file"
                                        id="id_photo"
                                        accept="image/*"
                                        onChange={(e) => setData('id_photo', e.target.files[0] ?? null)}
                                        className="text-xs text-slate-600 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100"
                                    />
                                    {errors.id_photo && <p className="text-[11px] text-rose-600 mt-1">{errors.id_photo}</p>}
                                </div>

                                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                                    <label htmlFor="dti_permit" className="block text-xs font-bold text-slate-800 mb-1">
                                        4. DTI Registration / Mayor's Permit
                                    </label>
                                    <p className="text-[11px] text-slate-500 mb-2">If existing or DTI application receipt</p>
                                    <input
                                        type="file"
                                        id="dti_permit"
                                        accept=".jpg,.jpeg,.png,.pdf"
                                        onChange={(e) => setData('dti_permit', e.target.files[0] ?? null)}
                                        className="text-xs text-slate-600 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100"
                                    />
                                    {errors.dti_permit && <p className="text-[11px] text-rose-600 mt-1">{errors.dti_permit}</p>}
                                </div>
                            </div>
                        </div>

                        <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200 flex items-start gap-3 text-xs text-emerald-900">
                            <input
                                type="checkbox"
                                id="terms"
                                checked={data.terms}
                                onChange={(e) => setData('terms', e.target.checked)}
                                required
                                className="mt-0.5 rounded text-emerald-600 focus:ring-emerald-500 border-emerald-300"
                            />
                            <label htmlFor="terms" className="cursor-pointer">
                                I hereby certify that all information supplied above is true and correct to the best of my knowledge. I agree to abide by the Market Code Ordinances and sanitation regulations of the Municipality of Basista, Pangasinan.
                            </label>
                        </div>

                        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                            <Link
                                href="/stalls"
                                className="py-2.5 px-4 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                                Cancel
                            </Link>
                            <button
                                type="submit"
                                disabled={processing}
                                className="py-3 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-sm transition shadow-md flex items-center gap-2">
                                <i className="fa-solid fa-paper-plane"></i>
                                <span>{processing ? 'Submitting...' : 'Submit Lease Application'}</span>
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </PublicLayout>
    );
}
