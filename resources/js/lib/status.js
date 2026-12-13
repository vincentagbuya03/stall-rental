export const STALL_STATUS = {
    available: { label: 'Available', tone: 'success', dot: 'bg-success' },
    occupied: { label: 'Occupied', tone: 'info', dot: 'bg-info' },
    under_maintenance: { label: 'Under maintenance', tone: 'warning', dot: 'bg-warning' },
    reserved: { label: 'Reserved', tone: 'accent', dot: 'bg-accent' },
};

export const APPLICATION_STATUS = {
    pending: { label: 'Pending', tone: 'warning', dot: 'bg-warning' },
    under_review: { label: 'Under review', tone: 'info', dot: 'bg-info' },
    approved: { label: 'Approved', tone: 'success', dot: 'bg-success' },
    rejected: { label: 'Rejected', tone: 'danger', dot: 'bg-danger' },
};

export const stallStatus = (status) =>
    STALL_STATUS[status] ?? { label: status, tone: 'neutral', dot: 'bg-muted-foreground' };

export const applicationStatus = (status) =>
    APPLICATION_STATUS[status] ?? { label: status, tone: 'neutral', dot: 'bg-muted-foreground' };

export function sectionCategory(section) {
    const text = `${section?.name ?? ''} ${section?.code ?? ''}`.toLowerCase();

    if (/meat|pork|beef|poultry|butcher|carne/.test(text)) {
        return { tone: 'meat', dot: 'bg-cat-meat', bar: 'bg-cat-meat', label: 'Meat' };
    }
    if (/veg|produce|fruit|gulay|farm/.test(text)) {
        return { tone: 'vegetables', dot: 'bg-cat-vegetables', bar: 'bg-cat-vegetables', label: 'Vegetables' };
    }
    if (/wet|fish|seafood|isda/.test(text)) {
        return { tone: 'wet', dot: 'bg-cat-wet', bar: 'bg-cat-wet', label: 'Wet market' };
    }
    return { tone: 'dry', dot: 'bg-cat-dry', bar: 'bg-cat-dry', label: 'Dry goods' };
}

export const peso = (amount) =>
    `₱${Number(amount ?? 0).toLocaleString('en-PH', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;
