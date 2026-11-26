export const STALL_STATUS = {
    available: { label: 'Available', tone: 'emerald', dot: 'bg-emerald-500' },
    occupied: { label: 'Occupied', tone: 'blue', dot: 'bg-blue-500' },
    under_maintenance: { label: 'Under maintenance', tone: 'amber', dot: 'bg-amber-500' },
    reserved: { label: 'Reserved', tone: 'violet', dot: 'bg-violet-500' },
};

export const APPLICATION_STATUS = {
    pending: { label: 'Pending', tone: 'amber', dot: 'bg-amber-500' },
    under_review: { label: 'Under review', tone: 'blue', dot: 'bg-blue-500' },
    approved: { label: 'Approved', tone: 'emerald', dot: 'bg-emerald-500' },
    rejected: { label: 'Rejected', tone: 'rose', dot: 'bg-rose-500' },
};

export const stallStatus = (status) =>
    STALL_STATUS[status] ?? { label: status, tone: 'slate', dot: 'bg-slate-400' };

export const applicationStatus = (status) =>
    APPLICATION_STATUS[status] ?? { label: status, tone: 'slate', dot: 'bg-slate-400' };

export const peso = (amount) =>
    `₱${Number(amount ?? 0).toLocaleString('en-PH', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;
