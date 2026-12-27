import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from '@inertiajs/react';
import {
    Compass,
    Expand,
    FilePenLine,
    Hand,
    Maximize2,
    Minimize2,
    Move,
    RotateCcw,
    Save,
    ZoomIn,
    ZoomOut,
} from 'lucide-react';
import { Button } from './ui';
import { cn } from '../lib/cn';
import { peso, stallStatus } from '../lib/status';

const CANVAS_W = 1200;
const CANVAS_H = 768;
const SNAP_GRID = 10;

/**
 * Architectural zones modeled after the real Basista Public Market
 * (Pamilihang Bayan ng Basista, Poblacion, Basista, Pangasinan).
 */
const SECTION_ZONES = {
    'WET-MEAT': {
        bay: 'WEST BAY · NORTH',
        shortLabel: 'Meat & Poultry',
        label: 'Wet Section — Meat & Poultry',
        x: 118,
        y: 136,
        w: 310,
        h: 158,
        cols: 2,
        light: { fill: '#fef2f2', stroke: '#fca5a5', accent: '#dc2626' },
        dark: { fill: '#2a1619', stroke: '#7f1d1d', accent: '#fca5a5' },
    },
    'WET-FISH': {
        bay: 'WEST BAY · CENTER',
        shortLabel: 'Fish & Seafood',
        label: 'Wet Section — Fish & Seafood',
        x: 118,
        y: 304,
        w: 310,
        h: 158,
        cols: 2,
        light: { fill: '#f0f9ff', stroke: '#7dd3fc', accent: '#0284c7' },
        dark: { fill: '#122436', stroke: '#0369a1', accent: '#7dd3fc' },
    },
    'VEG-FRUIT': {
        bay: 'WEST BAY · SOUTH',
        shortLabel: 'Vegetables & Fruits',
        label: 'Vegetables, Spices & Fruits',
        x: 118,
        y: 472,
        w: 310,
        h: 156,
        cols: 2,
        light: { fill: '#f0fdf4', stroke: '#86efac', accent: '#15803d' },
        dark: { fill: '#11281d', stroke: '#15803d', accent: '#86efac' },
    },
    GROCERY: {
        bay: 'EAST BAY · NORTH',
        shortLabel: 'Rice & Grocery',
        label: 'Rice, Grains & Grocery',
        x: 522,
        y: 136,
        w: 310,
        h: 158,
        cols: 2,
        light: { fill: '#fffbeb', stroke: '#fcd34d', accent: '#b45309' },
        dark: { fill: '#292111', stroke: '#b45309', accent: '#fcd34d' },
    },
    'DRY-GOODS': {
        bay: 'EAST BAY · CENTER',
        shortLabel: 'Dry Goods & RTW',
        label: 'Dry Goods, RTW & Footwear',
        x: 522,
        y: 304,
        w: 310,
        h: 158,
        cols: 2,
        light: { fill: '#f5f3ff', stroke: '#c4b5fd', accent: '#6d28d9' },
        dark: { fill: '#211936', stroke: '#6d28d9', accent: '#c4b5fd' },
    },
    'FOOD-COURT': {
        bay: 'EAST BAY · SOUTH',
        shortLabel: 'Food Court',
        label: 'Food Court, Carinderia & Snacks',
        x: 522,
        y: 472,
        w: 310,
        h: 156,
        cols: 2,
        light: { fill: '#fff7ed', stroke: '#fdba74', accent: '#c2410c' },
        dark: { fill: '#2c1b12', stroke: '#c2410c', accent: '#fdba74' },
    },
};

const FALLBACK_ZONE = {
    bay: 'NORTH SATELLITE APRON',
    label: 'Public Market Satellite Stalls',
    x: 118,
    y: 42,
    w: 714,
    h: 58,
    cols: 5,
    light: { fill: '#f8fafc', stroke: '#cbd5e1', accent: '#475569' },
    dark: { fill: '#1e293b', stroke: '#475569', accent: '#cbd5e1' },
};

const STATUS_STYLES_LIGHT = {
    available: {
        fill: '#dcfce7',
        hoverFill: '#bbf7d0',
        stroke: '#16a34a',
        text: '#14532d',
        badgeFill: '#15803d',
        badgeText: '#ffffff',
        short: 'VACANT',
    },
    occupied: {
        fill: '#e0f2fe',
        hoverFill: '#bae6fd',
        stroke: '#0284c7',
        text: '#0c4a6e',
        badgeFill: '#0369a1',
        badgeText: '#ffffff',
        short: 'OCCUPIED',
    },
    reserved: {
        fill: '#fef3c7',
        hoverFill: '#fde68a',
        stroke: '#d97706',
        text: '#78350f',
        badgeFill: '#b45309',
        badgeText: '#ffffff',
        short: 'RESERVED',
    },
    under_maintenance: {
        fill: '#ffedd5',
        hoverFill: '#fed7aa',
        stroke: '#ea580c',
        text: '#7c2d12',
        badgeFill: '#c2410c',
        badgeText: '#ffffff',
        short: 'MAINT.',
    },
};

const STATUS_STYLES_DARK = {
    available: {
        fill: '#0f3522',
        hoverFill: '#14462d',
        stroke: '#22c55e',
        text: '#dcfce7',
        badgeFill: '#16a34a',
        badgeText: '#ffffff',
        short: 'VACANT',
    },
    occupied: {
        fill: '#0f293d',
        hoverFill: '#153752',
        stroke: '#38bdf8',
        text: '#e0f2fe',
        badgeFill: '#0284c7',
        badgeText: '#ffffff',
        short: 'OCCUPIED',
    },
    reserved: {
        fill: '#33240d',
        hoverFill: '#453010',
        stroke: '#f59e0b',
        text: '#fef3c7',
        badgeFill: '#d97706',
        badgeText: '#ffffff',
        short: 'RESERVED',
    },
    under_maintenance: {
        fill: '#361a0e',
        hoverFill: '#4a2312',
        stroke: '#fb923c',
        text: '#ffedd5',
        badgeFill: '#ea580c',
        badgeText: '#ffffff',
        short: 'MAINT.',
    },
};

const LEGEND_FILTERS = [
    { key: 'available', label: 'Available', dot: 'bg-emerald-500 ring-emerald-500/30' },
    { key: 'occupied', label: 'Occupied', dot: 'bg-sky-500 ring-sky-500/30' },
    { key: 'reserved', label: 'Reserved', dot: 'bg-amber-500 ring-amber-500/30' },
    { key: 'under_maintenance', label: 'Maintenance', dot: 'bg-orange-500 ring-orange-500/30' },
];

function getStallDimensions(stall) {
    const sqm = Number(stall?.size_sqm ?? 8);
    if (sqm >= 11) {
        return { w: 134, h: 55 };
    }
    if (sqm >= 9.5) {
        return { w: 130, h: 53 };
    }
    return { w: 126, h: 52 };
}

function resolveZoneKey(stall) {
    const code = stall?.section?.code?.toUpperCase() ?? '';
    if (SECTION_ZONES[code]) {
        return code;
    }
    const name = `${stall?.section?.name ?? ''} ${code}`.toLowerCase();
    if (/meat|poultry|pork|beef/.test(name)) {
        return 'WET-MEAT';
    }
    if (/fish|seafood/.test(name)) {
        return 'WET-FISH';
    }
    if (/veg|fruit|produce/.test(name)) {
        return 'VEG-FRUIT';
    }
    if (/grocery|rice|grain/.test(name)) {
        return 'GROCERY';
    }
    if (/food|carinderia|snack/.test(name)) {
        return 'FOOD-COURT';
    }
    if (/dry|rtw|footwear/.test(name)) {
        return 'DRY-GOODS';
    }
    return null;
}

function computeAutoPositions(stalls) {
    const grouped = new Map();
    for (const stall of stalls) {
        const key = resolveZoneKey(stall) ?? 'FALLBACK';
        if (!grouped.has(key)) {
            grouped.set(key, []);
        }
        grouped.get(key).push(stall);
    }

    const result = {};
    for (const [key, group] of grouped.entries()) {
        const zone = SECTION_ZONES[key] ?? FALLBACK_ZONE;
        const padX = 14;
        const padTop = 34;
        const gapX = 12;
        const gapY = 10;

        group.forEach((stall, index) => {
            const { w, h } = getStallDimensions(stall);
            const col = index % zone.cols;
            const row = Math.floor(index / zone.cols);
            const x = zone.x + padX + col * (w + gapX);
            const y = zone.y + padTop + row * (h + gapY);
            result[stall.id] = {
                x: Math.min(Math.max(96, Math.round(x)), 844 - w),
                y: Math.min(Math.max(96, Math.round(y)), 634 - h),
            };
        });
    }

    return result;
}

const snapToGrid = (value) => Math.round(value / SNAP_GRID) * SNAP_GRID;

function useIsDarkMode() {
    const [isDark, setIsDark] = useState(() =>
        typeof document !== 'undefined' ? document.documentElement.classList.contains('dark') : false,
    );

    useEffect(() => {
        if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') {
            return undefined;
        }
        const root = document.documentElement;
        const sync = () => setIsDark(root.classList.contains('dark'));
        sync();

        const observer = new MutationObserver(sync);
        observer.observe(root, { attributes: true, attributeFilter: ['class'] });
        return () => observer.disconnect();
    }, []);

    return isDark;
}

export default function MarketFloorPlan2D({
    stalls = [],
    matchingIds = null,
    selectedStallId = null,
    onSelectStall,
    editable = false,
    savingLayout = false,
    onSaveLayout,
}) {
    const isDark = useIsDarkMode();
    const wrapperRef = useRef(null);
    const svgRef = useRef(null);
    const containerRef = useRef(null);

    const [zoom, setZoom] = useState(1);
    const [pan, setPan] = useState({ x: 0, y: 0 });
    const [isPanning, setIsPanning] = useState(false);
    const panOriginRef = useRef({ x: 0, y: 0, panX: 0, panY: 0 });

    const [legendStatusFilter, setLegendStatusFilter] = useState('');
    const [activeBay, setActiveBay] = useState('');
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [focusedStallId, setFocusedStallId] = useState(null);

    const [hoveredStall, setHoveredStall] = useState(null);
    const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

    // Admin drag-and-drop layout editor state
    const [editMode, setEditMode] = useState(false);
    const [draftPositions, setDraftPositions] = useState({});
    const [draggingId, setDraggingId] = useState(null);
    const dragOffsetRef = useRef({ dx: 0, dy: 0 });

    const autoPositions = useMemo(() => computeAutoPositions(stalls), [stalls]);

    const statusCounts = useMemo(() => {
        const counts = { available: 0, occupied: 0, reserved: 0, under_maintenance: 0 };
        for (const stall of stalls) {
            if (counts[stall.status] !== undefined) {
                counts[stall.status] += 1;
            }
        }
        return counts;
    }, [stalls]);

    const selectedStallObj = useMemo(
        () => stalls.find((s) => s.id === selectedStallId) ?? null,
        [stalls, selectedStallId],
    );

    useEffect(() => {
        if (!editMode) {
            setDraftPositions({});
        }
    }, [stalls, editMode]);

    useEffect(() => {
        if (typeof document === 'undefined') {
            return undefined;
        }
        const handleFsChange = () => {
            setIsFullscreen(Boolean(document.fullscreenElement && document.fullscreenElement === wrapperRef.current));
        };
        document.addEventListener('fullscreenchange', handleFsChange);
        return () => document.removeEventListener('fullscreenchange', handleFsChange);
    }, []);

    const toggleFullscreen = async () => {
        if (typeof document === 'undefined') {
            return;
        }
        const el = wrapperRef.current;
        if (!el) {
            return;
        }
        try {
            if (document.fullscreenElement) {
                await document.exitFullscreen();
            } else if (el.requestFullscreen) {
                await el.requestFullscreen();
            } else {
                setIsFullscreen((prev) => !prev);
            }
        } catch {
            setIsFullscreen((prev) => !prev);
        }
    };

    const getStallPos = useCallback(
        (stall) => {
            if (draftPositions[stall.id]) {
                return draftPositions[stall.id];
            }
            if (stall.map_x !== null && stall.map_x !== undefined && stall.map_y !== null && stall.map_y !== undefined) {
                return { x: Number(stall.map_x), y: Number(stall.map_y) };
            }
            return autoPositions[stall.id] ?? { x: 130, y: 170 };
        },
        [draftPositions, autoPositions],
    );

    const clientToSvgCoords = useCallback(
        (clientX, clientY) => {
            const svg = svgRef.current;
            if (!svg) {
                return { x: 0, y: 0 };
            }
            const rect = svg.getBoundingClientRect();
            const scaleX = CANVAS_W / rect.width;
            const scaleY = CANVAS_H / rect.height;
            const rawX = (clientX - rect.left) * scaleX;
            const rawY = (clientY - rect.top) * scaleY;
            const cx = CANVAS_W / 2;
            const cy = CANVAS_H / 2;
            return {
                x: (rawX - cx - pan.x) / zoom + cx,
                y: (rawY - cy - pan.y) / zoom + cy,
            };
        },
        [pan.x, pan.y, zoom],
    );

    const handleZoomIn = () => setZoom((z) => Math.min(2.2, Number((z + 0.2).toFixed(2))));
    const handleZoomOut = () => setZoom((z) => Math.max(0.75, Number((z - 0.2).toFixed(2))));
    const handleResetView = () => {
        setZoom(1);
        setPan({ x: 0, y: 0 });
        setActiveBay('');
    };

    const handleFocusBay = (zoneCode) => {
        if (!zoneCode || activeBay === zoneCode) {
            handleResetView();
            return;
        }
        const zone = SECTION_ZONES[zoneCode];
        if (!zone) {
            return;
        }
        const targetZoom = 1.45;
        const zoneCenterX = zone.x + zone.w / 2;
        const zoneCenterY = zone.y + zone.h / 2;
        const nextPanX = (CANVAS_W / 2 - zoneCenterX) * targetZoom;
        const nextPanY = (CANVAS_H / 2 - zoneCenterY) * targetZoom;
        setActiveBay(zoneCode);
        setZoom(targetZoom);
        setPan({
            x: Math.max(-460, Math.min(460, Math.round(nextPanX))),
            y: Math.max(-320, Math.min(320, Math.round(nextPanY))),
        });
    };

    const handleWheel = (event) => {
        if (!isFullscreen && !event.ctrlKey && !event.metaKey) {
            return;
        }
        event.preventDefault();
        const delta = event.deltaY < 0 ? 0.15 : -0.15;
        setZoom((z) => Math.min(2.2, Math.max(0.75, Number((z + delta).toFixed(2)))));
    };

    const handleCanvasPointerDown = (event) => {
        if (event.button !== 0 || draggingId !== null) {
            return;
        }
        setIsPanning(true);
        panOriginRef.current = {
            x: event.clientX,
            y: event.clientY,
            panX: pan.x,
            panY: pan.y,
        };
        event.currentTarget.setPointerCapture?.(event.pointerId);
    };

    const handleCanvasPointerMove = (event) => {
        if (containerRef.current) {
            const bounds = containerRef.current.getBoundingClientRect();
            setTooltipPos({
                x: event.clientX - bounds.left,
                y: event.clientY - bounds.top,
            });
        }

        if (draggingId !== null && editMode) {
            const pt = clientToSvgCoords(event.clientX, event.clientY);
            const stall = stalls.find((s) => s.id === draggingId);
            const { w, h } = getStallDimensions(stall);
            const nextX = Math.min(Math.max(96, snapToGrid(pt.x - dragOffsetRef.current.dx)), 1030 - w);
            const nextY = Math.min(Math.max(44, snapToGrid(pt.y - dragOffsetRef.current.dy)), 640 - h);
            setDraftPositions((prev) => ({
                ...prev,
                [draggingId]: { x: nextX, y: nextY },
            }));
            return;
        }

        if (isPanning && svgRef.current) {
            const rect = svgRef.current.getBoundingClientRect();
            const scaleX = CANVAS_W / rect.width;
            const scaleY = CANVAS_H / rect.height;
            const dx = (event.clientX - panOriginRef.current.x) * scaleX;
            const dy = (event.clientY - panOriginRef.current.y) * scaleY;
            setPan({
                x: Math.max(-460, Math.min(460, panOriginRef.current.panX + dx)),
                y: Math.max(-320, Math.min(320, panOriginRef.current.panY + dy)),
            });
        }
    };

    const handleCanvasPointerUp = (event) => {
        if (draggingId !== null) {
            setDraggingId(null);
        }
        if (isPanning) {
            setIsPanning(false);
        }
        event.currentTarget.releasePointerCapture?.(event.pointerId);
    };

    const handleStallPointerDown = (event, stall) => {
        if (!editMode) {
            return;
        }
        event.stopPropagation();
        const pt = clientToSvgCoords(event.clientX, event.clientY);
        const currentPos = getStallPos(stall);
        dragOffsetRef.current = {
            dx: pt.x - currentPos.x,
            dy: pt.y - currentPos.y,
        };
        setDraggingId(stall.id);
        svgRef.current?.setPointerCapture?.(event.pointerId);
    };

    const handleStallActivate = (stall) => {
        if (editMode) {
            return;
        }
        onSelectStall?.(stall);
    };

    const handleResetAutoLayout = () => {
        const resetDraft = {};
        for (const stall of stalls) {
            resetDraft[stall.id] = autoPositions[stall.id] ?? { x: 130, y: 170 };
        }
        setDraftPositions(resetDraft);
    };

    const handleSaveClick = () => {
        if (!onSaveLayout) {
            return;
        }
        const payload = stalls.map((stall) => {
            const pos = getStallPos(stall);
            return {
                id: stall.id,
                map_x: Math.round(pos.x),
                map_y: Math.round(pos.y),
            };
        });
        onSaveLayout(payload, () => {
            setEditMode(false);
            setDraftPositions({});
        });
    };

    const dirtyCount = Object.keys(draftPositions).length;
    const svgTransform = `translate(${CANVAS_W / 2 + pan.x}, ${CANVAS_H / 2 + pan.y}) scale(${zoom}) translate(${-CANVAS_W / 2}, ${-CANVAS_H / 2})`;

    // Adaptive light vs dark architectural blueprint palette
    const palette = isDark
        ? {
              ground: '#0b1512',
              gridLine: '#1e352d',
              road: '#1e293b',
              highway: '#0f172a',
              roadBadge: '#09101d',
              neighborFill: '#172334',
              neighborStroke: '#334155',
              neighborText: '#cbd5e1',
              apronFill: '#0e2822',
              apronStroke: '#14b8a6',
              apronText: '#5eead4',
              apronBoxFill: '#122220',
              apronBoxStroke: '#115e59',
              apronBoxText: '#99f6e4',
              laneFill: '#16202e',
              laneStroke: '#334155',
              laneText: '#cbd5e1',
              forecourtFill: '#111b27',
              forecourtStroke: '#334155',
              forecourtTitle: '#cbd5e1',
              forecourtSub: '#94a3b8',
              shedFill: '#0d332d',
              shedStroke: '#14b8a6',
              shedText: '#99f6e4',
              tricycleFill: '#241d0e',
              tricycleStroke: '#ca8a04',
              tricycleText: '#fde047',
              tricycleBayFill: '#382c10',
              buildingEavesFill: '#0d2922',
              buildingEavesStroke: '#10b981',
              buildingHallFill: '#111923',
              buildingHallStroke: '#475569',
              bayHeaderBg: '#fca5a5',
              bayHeaderText: '#fecaca',
              corridorFill: '#0d2420',
              corridorStroke: '#115e59',
              corridorText: '#5eead4',
              zoneTitleText: '#f1f5f9',
              selectedStroke: '#f8fafc',
              focusRing: '#34d399',
          }
        : {
              ground: '#edf2ee',
              gridLine: '#cbd5e1',
              road: '#475569',
              highway: '#334155',
              roadBadge: '#1e293b',
              neighborFill: '#e2e8f0',
              neighborStroke: '#94a3b8',
              neighborText: '#334155',
              apronFill: '#e6f4f1',
              apronStroke: '#0f766e',
              apronText: '#0f766e',
              apronBoxFill: '#ffffff',
              apronBoxStroke: '#99f6e4',
              apronBoxText: '#115e59',
              laneFill: '#e2e8f0',
              laneStroke: '#94a3b8',
              laneText: '#334155',
              forecourtFill: '#f8fafc',
              forecourtStroke: '#94a3b8',
              forecourtTitle: '#475569',
              forecourtSub: '#64748b',
              shedFill: '#ccfbf1',
              shedStroke: '#0f766e',
              shedText: '#115e59',
              tricycleFill: '#fefce8',
              tricycleStroke: '#ca8a04',
              tricycleText: '#854d0e',
              tricycleBayFill: '#fef08a',
              buildingEavesFill: '#e6f4f1',
              buildingEavesStroke: '#0f766e',
              buildingHallFill: '#ffffff',
              buildingHallStroke: '#1e293b',
              bayHeaderBg: '#7f1d1d',
              bayHeaderText: '#7f1d1d',
              corridorFill: '#f0fdfa',
              corridorStroke: '#99f6e4',
              corridorText: '#0f766e',
              zoneTitleText: '#1e293b',
              selectedStroke: '#0f172a',
              focusRing: '#15803d',
          };

    const statusStyles = isDark ? STATUS_STYLES_DARK : STATUS_STYLES_LIGHT;

    return (
        <div
            ref={wrapperRef}
            className={cn(
                'space-y-3',
                isFullscreen && 'fixed inset-0 z-50 flex flex-col bg-background p-4 overflow-hidden',
            )}>
            {/* Top Interactive Controls & Clickable Legend Filter Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-border bg-surface px-4 py-3 shadow-soft">
                <div className="flex flex-wrap items-center gap-2 text-caption font-medium" role="group" aria-label="Filter map by stall status">
                    <span className="mr-1 font-display text-body-sm font-bold text-foreground">
                        Pamilihang Bayan ng Basista · 2D Map:
                    </span>
                    <button
                        type="button"
                        aria-pressed={legendStatusFilter === ''}
                        onClick={() => setLegendStatusFilter('')}
                        className={cn(
                            'inline-flex min-h-7 items-center gap-1.5 rounded-full border px-2.5 py-1 text-caption font-semibold transition',
                            legendStatusFilter === ''
                                ? 'border-primary bg-primary text-primary-foreground shadow-soft'
                                : 'border-border bg-surface-muted/70 text-muted-foreground hover:text-foreground',
                        )}>
                        All ({stalls.length})
                    </button>
                    {LEGEND_FILTERS.map((item) => {
                        const active = legendStatusFilter === item.key;
                        return (
                            <button
                                key={item.key}
                                type="button"
                                aria-pressed={active}
                                onClick={() => setLegendStatusFilter((cur) => (cur === item.key ? '' : item.key))}
                                className={cn(
                                    'inline-flex min-h-7 items-center gap-1.5 rounded-full border px-2.5 py-1 text-caption font-semibold transition',
                                    active
                                        ? 'border-primary bg-primary-soft text-primary-soft-foreground ring-2 ring-primary/30'
                                        : 'border-border bg-surface text-muted-foreground hover:bg-surface-muted hover:text-foreground',
                                )}>
                                <span className={cn('size-2.5 rounded-full ring-2', item.dot)} aria-hidden="true" />
                                <span>{item.label}</span>
                                <span className="font-mono text-[11px] opacity-80">({statusCounts[item.key] ?? 0})</span>
                            </button>
                        );
                    })}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    {editable && !editMode && (
                        <Button
                            type="button"
                            variant="outline"
                            size="xs"
                            leftIcon={<Move className="size-3.5" />}
                            onClick={() => setEditMode(true)}>
                            Edit 2D Layout
                        </Button>
                    )}

                    {editable && editMode && (
                        <>
                            <Button
                                type="button"
                                variant="primary"
                                size="xs"
                                loading={savingLayout}
                                leftIcon={<Save className="size-3.5" />}
                                onClick={handleSaveClick}>
                                Save Layout{dirtyCount > 0 ? ` (${dirtyCount})` : ''}
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                size="xs"
                                leftIcon={<RotateCcw className="size-3.5" />}
                                onClick={handleResetAutoLayout}>
                                Auto-Arrange
                            </Button>
                            <Button
                                type="button"
                                variant="ghost"
                                size="xs"
                                onClick={() => {
                                    setEditMode(false);
                                    setDraftPositions({});
                                }}>
                                Cancel
                            </Button>
                        </>
                    )}

                    <div className="inline-flex items-center rounded-control border border-border bg-surface-muted p-0.5">
                        <button
                            type="button"
                            onClick={handleZoomOut}
                            className="grid min-h-7 min-w-7 place-items-center rounded p-1.5 text-muted-foreground hover:bg-surface hover:text-foreground"
                            aria-label="Zoom out">
                            <ZoomOut className="size-3.5" />
                        </button>
                        <span className="min-w-[46px] text-center font-mono text-[11px] font-bold text-foreground">
                            {Math.round(zoom * 100)}%
                        </span>
                        <button
                            type="button"
                            onClick={handleZoomIn}
                            className="grid min-h-7 min-w-7 place-items-center rounded p-1.5 text-muted-foreground hover:bg-surface hover:text-foreground"
                            aria-label="Zoom in">
                            <ZoomIn className="size-3.5" />
                        </button>
                        <button
                            type="button"
                            onClick={handleResetView}
                            className="grid min-h-7 min-w-7 place-items-center rounded p-1.5 text-muted-foreground hover:bg-surface hover:text-foreground"
                            aria-label="Reset map view">
                            <Maximize2 className="size-3.5" />
                        </button>
                        <button
                            type="button"
                            aria-pressed={isFullscreen}
                            onClick={toggleFullscreen}
                            className="grid min-h-7 min-w-7 place-items-center rounded p-1.5 text-muted-foreground hover:bg-surface hover:text-foreground"
                            aria-label={isFullscreen ? 'Exit fullscreen map' : 'Open fullscreen map'}>
                            {isFullscreen ? <Minimize2 className="size-3.5" /> : <Expand className="size-3.5" />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Quick Bay / Section Jump Chips */}
            <div className="flex flex-wrap items-center gap-1.5 px-1" role="group" aria-label="Jump to market bay">
                <span className="mr-1 inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    <Compass className="size-3.5 text-primary" aria-hidden="true" />
                    Quick Jump:
                </span>
                <button
                    type="button"
                    aria-pressed={activeBay === ''}
                    onClick={handleResetView}
                    className={cn(
                        'min-h-7 rounded-control border px-2.5 py-1 text-caption font-semibold transition',
                        activeBay === ''
                            ? 'border-primary bg-primary-soft text-primary-soft-foreground'
                            : 'border-border bg-surface text-muted-foreground hover:bg-surface-muted hover:text-foreground',
                    )}>
                    Full Market
                </button>
                {Object.entries(SECTION_ZONES).map(([code, zone]) => (
                    <button
                        key={code}
                        type="button"
                        aria-pressed={activeBay === code}
                        onClick={() => handleFocusBay(code)}
                        className={cn(
                            'min-h-7 rounded-control border px-2.5 py-1 text-caption font-semibold transition',
                            activeBay === code
                                ? 'border-primary bg-primary text-primary-foreground shadow-soft'
                                : 'border-border bg-surface text-muted-foreground hover:bg-surface-muted hover:text-foreground',
                        )}>
                        {zone.shortLabel}
                    </button>
                ))}
            </div>

            {editMode && (
                <div className="flex items-center justify-between gap-3 rounded-control border border-primary/30 bg-primary-soft px-4 py-2.5 text-body-sm text-primary-soft-foreground">
                    <span className="flex items-center gap-2 font-medium">
                        <Move className="size-4 text-primary" aria-hidden="true" />
                        Drag any stall block on the 2D floor plan to reposition it (snaps to 10px grid), then click{' '}
                        <strong>Save Layout</strong>.
                    </span>
                </div>
            )}

            {/* 2D Interactive SVG Viewport + Clean Docked Footer */}
            <div
                ref={containerRef}
                onWheel={handleWheel}
                className={cn(
                    'relative overflow-hidden rounded-card border border-border shadow-card select-none',
                    isFullscreen && 'flex flex-1 flex-col',
                    isDark ? 'bg-[#0b1512]' : 'bg-[#edf2ee]',
                    isPanning ? 'cursor-grabbing' : editMode ? 'cursor-default' : 'cursor-grab',
                )}>
                <svg
                    ref={svgRef}
                    viewBox={`0 0 ${CANVAS_W} ${CANVAS_H}`}
                    role="group"
                    aria-label="Basista Public Market interactive 2D architectural floor plan"
                    className={cn(
                        'block w-full',
                        isFullscreen ? 'h-full flex-1 object-contain' : 'h-auto',
                        isFullscreen || editMode || zoom > 1 ? 'touch-none' : 'touch-pan-y',
                    )}
                    onPointerDown={handleCanvasPointerDown}
                    onPointerMove={handleCanvasPointerMove}
                    onPointerUp={handleCanvasPointerUp}
                    onPointerCancel={handleCanvasPointerUp}>
                    <defs>
                        {/* Architectural 20px blueprint grid */}
                        <pattern id="market-blueprint-grid" width="20" height="20" patternUnits="userSpaceOnUse">
                            <path
                                d="M 20 0 L 0 0 0 20"
                                fill="none"
                                stroke={palette.gridLine}
                                strokeWidth="0.7"
                                strokeOpacity={isDark ? '0.65' : '0.45'}
                            />
                        </pattern>
                        {/* Diagonal stripe pattern for maintenance stalls */}
                        <pattern
                            id="maintenance-hatch"
                            width="8"
                            height="8"
                            patternTransform="rotate(45 0 0)"
                            patternUnits="userSpaceOnUse">
                            <line x1="0" y1="0" x2="0" y2="8" stroke="#f97316" strokeWidth="2" strokeOpacity="0.24" />
                        </pattern>
                        <filter id="stall-shadow" x="-10%" y="-10%" width="120%" height="130%">
                            <feDropShadow
                                dx="0"
                                dy="2"
                                stdDeviation="2"
                                floodColor="#020617"
                                floodOpacity={isDark ? '0.42' : '0.12'}
                            />
                        </filter>
                    </defs>

                    {/* Viewport-wide ground fill so zooming out never exposes a stark border */}
                    <rect x="-1000" y="-1000" width={CANVAS_W + 2000} height={CANVAS_H + 2000} fill={palette.ground} />
                    <rect x="-1000" y="-1000" width={CANVAS_W + 2000} height={CANVAS_H + 2000} fill="url(#market-blueprint-grid)" />

                    <g transform={svgTransform}>
                        {/* Infinite transformed grid plane */}
                        <rect x="-1200" y="-1200" width="3600" height="3200" fill={palette.ground} />
                        <rect x="-1200" y="-1200" width="3600" height="3200" fill="url(#market-blueprint-grid)" />

                        {/* =================================================
                            SURROUNDING REAL STREETS OF BASISTA, PANGASINAN
                           ================================================= */}

                        {/* WEST: Clemencia St (N-S) */}
                        <rect x="14" y="12" width="54" height="740" rx="6" fill={palette.road} />
                        <line x1="41" y1="28" x2="41" y2="736" stroke="#e2e8f0" strokeWidth="1.5" strokeDasharray="12 10" />
                        <text
                            x="41"
                            y="376"
                            textAnchor="middle"
                            fontSize="11"
                            fontWeight="800"
                            letterSpacing="2"
                            fill="#f8fafc"
                            transform="rotate(-90 41 376)">
                            CLEMENCIA ST · TOWARD BASISTA NHS
                        </text>

                        {/* SOUTH: Basista - Urbiztondo Rd (E-W) */}
                        <rect x="14" y="694" width="1122" height="58" rx="6" fill={palette.road} />
                        <line x1="80" y1="722" x2="1044" y2="722" stroke="#facc15" strokeWidth="2" strokeDasharray="14 10" />
                        <rect x="330" y="709" width="320" height="24" rx="4" fill={palette.roadBadge} />
                        <text x="490" y="725" textAnchor="middle" fontSize="11" fontWeight="800" letterSpacing="1.4" fill="#f8fafc">
                            BASISTA – URBIZTONDO RD
                        </text>
                        <text x="150" y="744" fontSize="9.2" fontWeight="700" fill="#cbd5e1">
                            ← Alfamart / Parish Church
                        </text>
                        <text x="860" y="744" fontSize="9.2" fontWeight="700" fill="#cbd5e1">
                            Wellcome Mart / O!Save →
                        </text>

                        {/* EAST: Bayambang - San Carlos Rd / Basista - San Carlos Rd (Main Highway) */}
                        <rect x="1054" y="12" width="82" height="740" rx="6" fill={palette.highway} />
                        <line x1="1095" y1="28" x2="1095" y2="736" stroke="#facc15" strokeWidth="2.5" strokeDasharray="16 12" />
                        <rect x="1081" y="190" width="28" height="360" rx="4" fill={palette.roadBadge} />
                        <text
                            x="1095"
                            y="370"
                            textAnchor="middle"
                            fontSize="11.5"
                            fontWeight="800"
                            letterSpacing="1.8"
                            fill="#f8fafc"
                            transform="rotate(-90 1095 370)">
                            BAYAMBANG – SAN CARLOS RD (HIGHWAY)
                        </text>
                        <text x="1095" y="42" textAnchor="middle" fontSize="9" fontWeight="800" fill="#facc15">
                            ↑ MUNI HALL
                        </text>
                        <text x="1095" y="734" textAnchor="middle" fontSize="9" fontWeight="800" fill="#facc15">
                            ↓ BAYAMBANG
                        </text>

                        {/* East-side highway neighbors */}
                        <g opacity="0.9">
                            <rect x="1144" y="40" width="46" height="90" rx="5" fill={palette.neighborFill} stroke={palette.neighborStroke} strokeWidth="1" />
                            <text x="1167" y="88" textAnchor="middle" fontSize="8.5" fontWeight="700" fill={palette.neighborText} transform="rotate(-90 1167 88)">
                                7-ELEVEN
                            </text>
                            <rect x="1144" y="250" width="46" height="145" rx="5" fill={palette.neighborFill} stroke={palette.neighborStroke} strokeWidth="1" />
                            <text x="1167" y="322" textAnchor="middle" fontSize="8.5" fontWeight="700" fill={palette.neighborText} transform="rotate(-90 1167 322)">
                                ST. JOSEPH DRUG
                            </text>
                            <rect x="1144" y="540" width="46" height="135" rx="5" fill={palette.neighborFill} stroke={palette.neighborStroke} strokeWidth="1" />
                            <text x="1167" y="608" textAnchor="middle" fontSize="8.5" fontWeight="700" fill={palette.neighborText} transform="rotate(-90 1167 608)">
                                WELLCOME MART
                            </text>
                        </g>

                        {/* NORTH: Public Market Satellite Stalls Apron & Mabini St Direction */}
                        <rect x="86" y="18" width="772" height="58" rx="8" fill={palette.apronFill} stroke={palette.apronStroke} strokeWidth="1.5" strokeDasharray="5 3" />
                        <text x="104" y="38" fontSize="10" fontWeight="800" letterSpacing="1" fill={palette.apronText}>
                            NORTH APRON · PUBLIC MARKET SATELLITE STALLS (ALLEY TO MABINI ST)
                        </text>
                        {[
                            { x: 104, w: 175, label: 'Water Bay & Cold Storage' },
                            { x: 292, w: 160, label: 'Public Restrooms' },
                            { x: 466, w: 175, label: 'Satellite / Tiangge Stalls' },
                            { x: 655, w: 186, label: 'Delivery & Service Access' },
                        ].map((box) => (
                            <g key={box.label}>
                                <rect x={box.x} y="45" width={box.w} height="22" rx="4" fill={palette.apronBoxFill} stroke={palette.apronBoxStroke} strokeWidth="1" />
                                <text x={box.x + box.w / 2} y="59" textAnchor="middle" fontSize="9" fontWeight="700" fill={palette.apronBoxText}>
                                    {box.label}
                                </text>
                            </g>
                        ))}

                        {/* SOUTH: Narrow Vehicle / Tricycle Access Lane */}
                        <rect x="86" y="652" width="772" height="32" rx="5" fill={palette.laneFill} stroke={palette.laneStroke} strokeWidth="1" />
                        <line x1="104" y1="668" x2="840" y2="668" stroke="#64748b" strokeWidth="1" strokeDasharray="6 6" />
                        <text x="472" y="672" textAnchor="middle" fontSize="9.5" fontWeight="700" letterSpacing="1.2" fill={palette.laneText}>
                            SOUTH ACCESS LANE (CONNECTING CLEMENCIA ST ↔ BAYAMBANG–SAN CARLOS RD)
                        </text>

                        {/* =================================================
                            EAST FRONTAGE: PAVED FORECOURT, WAITING SHED & TRICYCLE TERMINAL
                           ================================================= */}
                        <rect
                            x="870"
                            y="86"
                            width="174"
                            height="598"
                            rx="10"
                            fill={palette.forecourtFill}
                            stroke={palette.forecourtStroke}
                            strokeWidth="1.5"
                        />
                        <text x="957" y="108" textAnchor="middle" fontSize="9.5" fontWeight="800" letterSpacing="0.8" fill={palette.forecourtTitle}>
                            PAVED FORECOURT
                        </text>
                        <text x="957" y="121" textAnchor="middle" fontSize="8.5" fontWeight="600" fill={palette.forecourtSub}>
                            Drop-off &amp; Loading Area
                        </text>

                        {/* Basista Public Market Waiting Shed (2-line rotated text neatly inside bounds) */}
                        <rect
                            x="968"
                            y="148"
                            width="64"
                            height="284"
                            rx="8"
                            fill={palette.shedFill}
                            stroke={palette.shedStroke}
                            strokeWidth="2.2"
                        />
                        <g transform="translate(1000, 290) rotate(-90)">
                            <text x="0" y="-4" textAnchor="middle" fontSize="9.5" fontWeight="800" letterSpacing="1.2" fill={palette.shedText}>
                                WAITING SHED
                            </text>
                            <text x="0" y="9" textAnchor="middle" fontSize="8.2" fontWeight="700" letterSpacing="0.8" fill={palette.shedText} opacity="0.88">
                                PAMILIHANG BAYAN NG BASISTA
                            </text>
                        </g>

                        {/* Basista Tricycle Terminal */}
                        <rect
                            x="884"
                            y="456"
                            width="148"
                            height="182"
                            rx="8"
                            fill={palette.tricycleFill}
                            stroke={palette.tricycleStroke}
                            strokeWidth="1.5"
                            strokeDasharray="4 3"
                        />
                        <text x="958" y="476" textAnchor="middle" fontSize="9.5" fontWeight="800" fill={palette.tricycleText}>
                            BASISTA TRICYCLE
                        </text>
                        <text x="958" y="489" textAnchor="middle" fontSize="9.5" fontWeight="800" fill={palette.tricycleText}>
                            TERMINAL
                        </text>
                        {[506, 536, 566, 596].map((ty, idx) => (
                            <g key={ty}>
                                <rect x="898" y={ty} width="52" height="20" rx="4" fill={palette.tricycleBayFill} stroke="#eab308" strokeWidth="1" />
                                <rect x="966" y={ty} width="52" height="20" rx="4" fill={palette.tricycleBayFill} stroke="#eab308" strokeWidth="1" />
                                <text x="924" y={ty + 13} textAnchor="middle" fontSize="7.5" fontWeight="700" fill={palette.tricycleText}>
                                    BAY {idx * 2 + 1}
                                </text>
                                <text x="992" y={ty + 13} textAnchor="middle" fontSize="7.5" fontWeight="700" fill={palette.tricycleText}>
                                    BAY {idx * 2 + 2}
                                </text>
                            </g>
                        ))}

                        {/* =================================================
                            MAIN TWIN-BAY COVERED HALL (REAL FOOTPRINT)
                           ================================================= */}
                        <rect
                            x="86"
                            y="86"
                            width="772"
                            height="558"
                            rx="14"
                            fill={palette.buildingEavesFill}
                            stroke={palette.buildingEavesStroke}
                            strokeWidth="3.5"
                        />
                        <rect
                            x="100"
                            y="100"
                            width="744"
                            height="534"
                            rx="10"
                            fill={palette.buildingHallFill}
                            stroke={palette.buildingHallStroke}
                            strokeWidth="2.5"
                        />

                        {/* Twin-Bay Roof Headers */}
                        <rect x="108" y="106" width="330" height="22" rx="5" fill={palette.bayHeaderBg} opacity={isDark ? '0.16' : '0.12'} />
                        <text x="273" y="121" textAnchor="middle" fontSize="10.5" fontWeight="800" letterSpacing="1.2" fill={palette.bayHeaderText}>
                            WEST BAY · WET MARKET &amp; PRODUCE
                        </text>

                        <rect x="512" y="106" width="330" height="22" rx="5" fill={palette.bayHeaderBg} opacity={isDark ? '0.16' : '0.12'} />
                        <text x="677" y="121" textAnchor="middle" fontSize="10.5" fontWeight="800" letterSpacing="1.2" fill={palette.bayHeaderText}>
                            EAST BAY · DRY GOODS, GROCERY &amp; FOOD
                        </text>

                        {/* Central Valley Corridor */}
                        <rect x="444" y="102" width="62" height="530" fill={palette.corridorFill} stroke={palette.corridorStroke} strokeWidth="1" />
                        <line x1="475" y1="148" x2="475" y2="620" stroke={palette.corridorText} strokeWidth="1.5" strokeDasharray="6 6" opacity="0.55" />
                        <text
                            x="475"
                            y="385"
                            textAnchor="middle"
                            fontSize="10.5"
                            fontWeight="800"
                            letterSpacing="2.4"
                            fill={palette.corridorText}
                            transform="rotate(-90 475 385)">
                            CENTRAL CORRIDOR WALKWAY
                        </text>

                        {/* Compass Rose */}
                        <g transform="translate(475, 128)">
                            <circle cx="0" cy="0" r="15" fill={palette.buildingHallFill} stroke={palette.corridorText} strokeWidth="1.2" />
                            <polygon points="0,-10 3.5,0 0,-2.5 -3.5,0" fill="#ef4444" />
                            <polygon points="0,10 3.5,0 0,2.5 -3.5,0" fill="#94a3b8" />
                            <text x="0" y="-17" textAnchor="middle" fontSize="8.5" fontWeight="800" fill={palette.corridorText}>
                                N
                            </text>
                        </g>

                        {/* Main Entrance Archway */}
                        <rect x="840" y="328" width="24" height="110" rx="5" fill="#15803d" />
                        <text
                            x="852"
                            y="383"
                            textAnchor="middle"
                            fontSize="9"
                            fontWeight="800"
                            letterSpacing="1"
                            fill="#ffffff"
                            transform="rotate(-90 852 383)">
                            ◀ MAIN ENTRANCE
                        </text>

                        {/* West Access Gate */}
                        <rect x="82" y="346" width="20" height="74" rx="4" fill="#334155" />
                        <text
                            x="92"
                            y="383"
                            textAnchor="middle"
                            fontSize="7.5"
                            fontWeight="800"
                            fill="#ffffff"
                            transform="rotate(-90 92 383)">
                            WEST GATE
                        </text>

                        {/* Market Section Zones */}
                        {Object.entries(SECTION_ZONES).map(([code, zone]) => {
                            const zTheme = isDark ? zone.dark : zone.light;
                            const isBayFocused = activeBay === code;
                            return (
                                <g key={code}>
                                    <rect
                                        x={zone.x}
                                        y={zone.y}
                                        width={zone.w}
                                        height={zone.h}
                                        rx="8"
                                        fill={zTheme.fill}
                                        stroke={isBayFocused ? palette.focusRing : zTheme.stroke}
                                        strokeWidth={isBayFocused ? '2.4' : '1.5'}
                                    />
                                    <text
                                        x={zone.x + 12}
                                        y={zone.y + 15}
                                        fontSize="9"
                                        fontWeight="800"
                                        letterSpacing="0.8"
                                        fill={zTheme.accent}>
                                        {zone.bay}
                                    </text>
                                    <text
                                        x={zone.x + 12}
                                        y={zone.y + 27}
                                        fontSize="10.5"
                                        fontWeight="700"
                                        fill={palette.zoneTitleText}>
                                        {zone.label}
                                    </text>
                                </g>
                            );
                        })}

                        {/* Interactive 2D Stall Blocks */}
                        {stalls.map((stall) => {
                            const pos = getStallPos(stall);
                            const { w, h } = getStallDimensions(stall);
                            const style = statusStyles[stall.status] ?? statusStyles.reserved;
                            const isSelected = selectedStallId === stall.id;
                            const isFocused = focusedStallId === stall.id;
                            const isHovered = hoveredStall?.id === stall.id;
                            const isDragging = draggingId === stall.id;
                            const matchesParentFilter = !matchingIds || matchingIds.has(stall.id);
                            const matchesLegendFilter = !legendStatusFilter || stall.status === legendStatusFilter;
                            const isMatched = matchesParentFilter && matchesLegendFilter;

                            return (
                                <g
                                    key={stall.id}
                                    transform={`translate(${pos.x}, ${pos.y})`}
                                    role="button"
                                    tabIndex={0}
                                    aria-label={`Stall ${stall.stall_number}, ${stall.section?.name ?? 'Market'}, ${stallStatus(stall.status).label}, ${peso(stall.monthly_rate)} per month`}
                                    opacity={isMatched ? 1 : 0.22}
                                    className={cn(
                                        'outline-none transition-opacity duration-150',
                                        editMode ? 'cursor-move' : 'cursor-pointer',
                                    )}
                                    onFocus={() => setFocusedStallId(stall.id)}
                                    onBlur={() => setFocusedStallId((cur) => (cur === stall.id ? null : cur))}
                                    onPointerDown={(e) => handleStallPointerDown(e, stall)}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleStallActivate(stall);
                                    }}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            e.preventDefault();
                                            handleStallActivate(stall);
                                        } else if (e.key === ' ') {
                                            e.preventDefault();
                                        }
                                    }}
                                    onKeyUp={(e) => {
                                        if (e.key === ' ') {
                                            e.preventDefault();
                                            handleStallActivate(stall);
                                        }
                                    }}
                                    onMouseEnter={() => setHoveredStall(stall)}
                                    onMouseLeave={() => setHoveredStall((cur) => (cur?.id === stall.id ? null : cur))}>
                                    {/* High-contrast 3:1+ keyboard focus indicator ring */}
                                    {isFocused && (
                                        <rect
                                            x="-3.5"
                                            y="-3.5"
                                            width={w + 7}
                                            height={h + 7}
                                            rx="10"
                                            fill="none"
                                            stroke={palette.focusRing}
                                            strokeWidth="2.5"
                                        />
                                    )}

                                    {/* Stall Footprint */}
                                    <rect
                                        x="0"
                                        y="0"
                                        width={w}
                                        height={h}
                                        rx="7"
                                        fill={isHovered || isSelected ? style.hoverFill : style.fill}
                                        stroke={isSelected || isDragging ? palette.selectedStroke : style.stroke}
                                        strokeWidth={isSelected || isDragging ? 2.8 : 1.8}
                                        strokeDasharray={stall.status === 'under_maintenance' ? '4 2' : undefined}
                                        filter="url(#stall-shadow)"
                                    />

                                    {stall.status === 'under_maintenance' && (
                                        <rect x="1" y="1" width={w - 2} height={h - 2} rx="6" fill="url(#maintenance-hatch)" />
                                    )}

                                    {/* Counter / Stall Entrance Edge Indicator */}
                                    <rect x="10" y={h - 4} width={w - 20} height="3" rx="1.5" fill={style.stroke} opacity="0.58" />

                                    {/* Stall Number */}
                                    <text x="8" y="17" fontSize="11" fontWeight="800" fill={style.text}>
                                        {stall.stall_number}
                                    </text>

                                    {/* Widened Status Mini-Pill (50px fits OCCUPIED & RESERVED cleanly) */}
                                    <rect
                                        x={w - 56}
                                        y="5.5"
                                        width="50"
                                        height="14"
                                        rx="7"
                                        fill={style.badgeFill}
                                    />
                                    <text
                                        x={w - 31}
                                        y="15"
                                        textAnchor="middle"
                                        fontSize="7"
                                        fontWeight="800"
                                        letterSpacing="0.2"
                                        fill={style.badgeText}>
                                        {style.short}
                                    </text>

                                    {/* Monthly Rate & Size */}
                                    <text x="8" y="33" fontSize="9.8" fontWeight="700" fill={style.text}>
                                        {peso(stall.monthly_rate).replace('.00', '')}/mo
                                    </text>
                                    <text x="8" y="45" fontSize="8.5" fill={style.text} opacity="0.84">
                                        {stall.size_sqm} m²
                                        {stall.status === 'available' ? ' · Apply →' : stall.current_vendor ? ' · Leased' : ''}
                                    </text>

                                    {/* Live Coordinate Badge when Dragging in Admin Edit Mode */}
                                    {isDragging && (
                                        <g transform={`translate(${w / 2}, -10)`}>
                                            <rect x="-34" y="-14" width="68" height="16" rx="4" fill="#0f172a" />
                                            <text x="0" y="-3" textAnchor="middle" fontSize="9" fontWeight="700" fill="#ffffff">
                                                {pos.x}, {pos.y}
                                            </text>
                                        </g>
                                    )}
                                </g>
                            );
                        })}
                    </g>
                </svg>

                {/* Docked Map Status Footer (never blocks Basista–Urbiztondo Rd label!) */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-surface/95 px-4 py-2.5 text-caption text-muted-foreground">
                    <div className="flex items-center gap-2">
                        <Hand className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
                        <span>
                            {isFullscreen
                                ? 'Drag to pan · Mouse wheel to zoom · Click any stall to inspect · Esc to exit fullscreen'
                                : 'Drag background to pan · Ctrl+Scroll or +/- to zoom · Click any stall to inspect'}
                        </span>
                    </div>

                    <div className="flex items-center gap-3">
                        {legendStatusFilter && (
                            <button
                                type="button"
                                onClick={() => setLegendStatusFilter('')}
                                className="font-semibold text-primary hover:underline">
                                Clear status filter
                            </button>
                        )}
                        {!editable && selectedStallObj?.status === 'available' && (
                            <Link
                                href={`/apply?stall_id=${selectedStallObj.id}`}
                                className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 font-semibold text-primary-foreground shadow-soft transition hover:opacity-95">
                                <FilePenLine className="size-3.5" aria-hidden="true" />
                                Apply for Stall {selectedStallObj.stall_number}
                            </Link>
                        )}
                    </div>
                </div>

                {/* Floating Hover Tooltip */}
                {hoveredStall && !draggingId && (
                    <div
                        className="pointer-events-none absolute z-20 w-60 rounded-card border border-border bg-surface/95 p-3 shadow-elevated backdrop-blur-sm"
                        style={{
                            left: Math.min(tooltipPos.x + 14, (containerRef.current?.clientWidth ?? 600) - 252),
                            top: Math.max(10, tooltipPos.y - 96),
                        }}>
                        <div className="flex items-center justify-between gap-2">
                            <span className="font-display text-body-sm font-extrabold text-foreground">
                                {hoveredStall.stall_number}
                            </span>
                            <span className="rounded-full bg-surface-muted px-2 py-0.5 text-[10px] font-bold uppercase text-foreground">
                                {stallStatus(hoveredStall.status).label}
                            </span>
                        </div>
                        <p className="mt-0.5 text-caption font-medium text-muted-foreground">
                            {hoveredStall.section?.name}
                        </p>
                        <div className="mt-2 flex items-center justify-between border-t border-border pt-2 text-caption">
                            <span className="font-bold text-primary">{peso(hoveredStall.monthly_rate)}/mo</span>
                            <span className="text-muted-foreground">{hoveredStall.size_sqm} m²</span>
                        </div>
                        {hoveredStall.status === 'available' && !editable && (
                            <p className="mt-1.5 text-[11px] font-semibold text-primary">
                                Click stall to inspect &amp; apply online →
                            </p>
                        )}
                        {hoveredStall.current_vendor && (
                            <p className="mt-1 truncate text-[11px] text-foreground">
                                Tenant:{' '}
                                <span className="font-semibold">
                                    {hoveredStall.current_vendor.business_name || hoveredStall.current_vendor.name}
                                </span>
                            </p>
                        )}
                        {hoveredStall.location_notes && (
                            <p className="mt-1 line-clamp-2 text-[11px] italic text-muted-foreground">
                                {hoveredStall.location_notes}
                            </p>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
