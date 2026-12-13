import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
    Hand,
    Maximize2,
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
const CANVAS_H = 760;
const SNAP_GRID = 10;

/**
 * Architectural zones modeled after the real Basista Public Market
 * (Pamilihang Bayan ng Basista, Poblacion, Basista, Pangasinan):
 * Rectangular Twin-Bay Covered Hall (West Bay + East Bay) joined by a
 * green-roofed Central Corridor, with Bayambang–San Carlos Rd & Waiting Shed
 * on the East frontage, Clemencia St on the West, Satellite Stalls on the North,
 * and Basista–Urbiztondo Rd on the South.
 */
const SECTION_ZONES = {
    'WET-MEAT': {
        bay: 'WEST BAY · NORTH',
        label: 'Wet Section — Meat & Poultry',
        x: 118,
        y: 136,
        w: 310,
        h: 158,
        cols: 2,
        fill: '#fef2f2',
        stroke: '#fca5a5',
        accent: '#dc2626',
    },
    'WET-FISH': {
        bay: 'WEST BAY · CENTER',
        label: 'Wet Section — Fish & Seafood',
        x: 118,
        y: 304,
        w: 310,
        h: 158,
        cols: 2,
        fill: '#f0f9ff',
        stroke: '#7dd3fc',
        accent: '#0284c7',
    },
    'VEG-FRUIT': {
        bay: 'WEST BAY · SOUTH',
        label: 'Vegetables, Spices & Fruits',
        x: 118,
        y: 472,
        w: 310,
        h: 156,
        cols: 2,
        fill: '#f0fdf4',
        stroke: '#86efac',
        accent: '#15803d',
    },
    GROCERY: {
        bay: 'EAST BAY · NORTH',
        label: 'Rice, Grains & Grocery',
        x: 522,
        y: 136,
        w: 310,
        h: 158,
        cols: 2,
        fill: '#fffbeb',
        stroke: '#fcd34d',
        accent: '#b45309',
    },
    'DRY-GOODS': {
        bay: 'EAST BAY · CENTER',
        label: 'Dry Goods, RTW & Footwear',
        x: 522,
        y: 304,
        w: 310,
        h: 158,
        cols: 2,
        fill: '#f5f3ff',
        stroke: '#c4b5fd',
        accent: '#6d28d9',
    },
    'FOOD-COURT': {
        bay: 'EAST BAY · SOUTH',
        label: 'Food Court, Carinderia & Snacks',
        x: 522,
        y: 472,
        w: 310,
        h: 156,
        cols: 2,
        fill: '#fff7ed',
        stroke: '#fdba74',
        accent: '#c2410c',
    },
};

const FALLBACK_ZONE = {
    bay: 'NORTH SATELLITE APRON',
    label: 'Public Market Satellite Stalls',
    x: 118,
    y: 42,
    w: 714,
    h: 58,
    cols: 6,
    fill: '#f8fafc',
    stroke: '#cbd5e1',
    accent: '#475569',
};

const STATUS_STYLES = {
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

function getStallDimensions(stall) {
    const sqm = Number(stall?.size_sqm ?? 8);
    if (sqm >= 11) {
        return { w: 126, h: 56 };
    }
    if (sqm >= 9.5) {
        return { w: 118, h: 54 };
    }
    return { w: 114, h: 52 };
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
        const padX = 16;
        const padTop = 34;
        const gapX = 14;
        const gapY = 10;

        group.forEach((stall, index) => {
            const { w, h } = getStallDimensions(stall);
            const col = index % zone.cols;
            const row = Math.floor(index / zone.cols);
            const x = zone.x + padX + col * (w + gapX);
            const y = zone.y + padTop + row * (h + gapY);
            result[stall.id] = {
                x: Math.min(Math.max(96, Math.round(x)), 848 - w),
                y: Math.min(Math.max(96, Math.round(y)), 634 - h),
            };
        });
    }

    return result;
}

const snapToGrid = (value) => Math.round(value / SNAP_GRID) * SNAP_GRID;

export default function MarketFloorPlan2D({
    stalls = [],
    matchingIds = null,
    selectedStallId = null,
    onSelectStall,
    editable = false,
    savingLayout = false,
    onSaveLayout,
}) {
    const svgRef = useRef(null);
    const containerRef = useRef(null);

    const [zoom, setZoom] = useState(1);
    const [pan, setPan] = useState({ x: 0, y: 0 });
    const [isPanning, setIsPanning] = useState(false);
    const panOriginRef = useRef({ x: 0, y: 0, panX: 0, panY: 0 });

    const [hoveredStall, setHoveredStall] = useState(null);
    const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

    // Admin drag-and-drop layout editor state
    const [editMode, setEditMode] = useState(false);
    const [draftPositions, setDraftPositions] = useState({});
    const [draggingId, setDraggingId] = useState(null);
    const dragOffsetRef = useRef({ dx: 0, dy: 0 });

    const autoPositions = useMemo(() => computeAutoPositions(stalls), [stalls]);

    useEffect(() => {
        if (!editMode) {
            setDraftPositions({});
        }
    }, [stalls, editMode]);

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
    };

    const handleWheel = (event) => {
        if (!event.ctrlKey && !event.metaKey) {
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
                x: Math.max(-420, Math.min(420, panOriginRef.current.panX + dx)),
                y: Math.max(-280, Math.min(280, panOriginRef.current.panY + dy)),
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

    return (
        <div className="space-y-3">
            {/* Top Interactive Controls Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-border bg-surface px-4 py-3 shadow-soft">
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-caption font-medium">
                    <span className="font-display text-body-sm font-bold text-foreground">
                        Pamilihang Bayan ng Basista · 2D Map:
                    </span>
                    {[
                        { label: 'Available', color: 'bg-emerald-500 ring-emerald-500/30' },
                        { label: 'Occupied', color: 'bg-sky-600 ring-sky-600/30' },
                        { label: 'Reserved', color: 'bg-amber-500 ring-amber-500/30' },
                        { label: 'Maintenance', color: 'bg-orange-600 ring-orange-600/30' },
                    ].map((item) => (
                        <span key={item.label} className="inline-flex items-center gap-1.5 text-muted-foreground">
                            <span className={cn('size-2.5 rounded-full ring-2', item.color)} aria-hidden="true" />
                            {item.label}
                        </span>
                    ))}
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
                            className="rounded p-1.5 text-muted-foreground hover:bg-surface hover:text-foreground"
                            aria-label="Zoom out">
                            <ZoomOut className="size-3.5" />
                        </button>
                        <span className="min-w-[46px] text-center font-mono text-[11px] font-bold text-foreground">
                            {Math.round(zoom * 100)}%
                        </span>
                        <button
                            type="button"
                            onClick={handleZoomIn}
                            className="rounded p-1.5 text-muted-foreground hover:bg-surface hover:text-foreground"
                            aria-label="Zoom in">
                            <ZoomIn className="size-3.5" />
                        </button>
                        <button
                            type="button"
                            onClick={handleResetView}
                            className="rounded p-1.5 text-muted-foreground hover:bg-surface hover:text-foreground"
                            aria-label="Reset map view"
                            title="Reset view">
                            <Maximize2 className="size-3.5" />
                        </button>
                    </div>
                </div>
            </div>

            {editMode && (
                <div className="flex items-center justify-between gap-3 rounded-control border border-primary/30 bg-primary/5 px-4 py-2.5 text-body-sm text-primary-900">
                    <span className="flex items-center gap-2 font-medium">
                        <Move className="size-4 text-primary" aria-hidden="true" />
                        Drag any stall block on the 2D floor plan to reposition it (snaps to 10px grid), then click{' '}
                        <strong>Save Layout</strong>.
                    </span>
                </div>
            )}

            {/* 2D Interactive SVG Viewport */}
            <div
                ref={containerRef}
                onWheel={handleWheel}
                className={cn(
                    'relative overflow-hidden rounded-card border border-border bg-[#f4f6f4] shadow-card select-none',
                    isPanning ? 'cursor-grabbing' : editMode ? 'cursor-default' : 'cursor-grab',
                )}>
                <svg
                    ref={svgRef}
                    viewBox={`0 0 ${CANVAS_W} ${CANVAS_H}`}
                    role="img"
                    aria-label="Basista Public Market interactive 2D architectural floor plan"
                    className="block h-auto w-full touch-none"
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
                                stroke="#cbd5e1"
                                strokeWidth="0.6"
                                strokeOpacity="0.45"
                            />
                        </pattern>
                        {/* Diagonal stripe pattern for maintenance stalls */}
                        <pattern
                            id="maintenance-hatch"
                            width="8"
                            height="8"
                            patternTransform="rotate(45 0 0)"
                            patternUnits="userSpaceOnUse">
                            <line x1="0" y1="0" x2="0" y2="8" stroke="#f97316" strokeWidth="2" strokeOpacity="0.22" />
                        </pattern>
                        <filter id="stall-shadow" x="-10%" y="-10%" width="120%" height="130%">
                            <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#0f172a" floodOpacity="0.12" />
                        </filter>
                    </defs>

                    <g transform={svgTransform}>
                        {/* Ground & Blueprint Grid */}
                        <rect x="0" y="0" width={CANVAS_W} height={CANVAS_H} fill="#edf2ee" />
                        <rect x="0" y="0" width={CANVAS_W} height={CANVAS_H} fill="url(#market-blueprint-grid)" />

                        {/* =================================================
                            SURROUNDING REAL STREETS OF BASISTA, PANGASINAN
                           ================================================= */}

                        {/* WEST: Clemencia St (N-S) */}
                        <rect x="14" y="12" width="54" height="736" rx="6" fill="#475569" />
                        <line x1="41" y1="28" x2="41" y2="732" stroke="#e2e8f0" strokeWidth="1.5" strokeDasharray="12 10" />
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
                        <rect x="14" y="692" width="1122" height="56" rx="6" fill="#475569" />
                        <line x1="80" y1="720" x2="1044" y2="720" stroke="#facc15" strokeWidth="2" strokeDasharray="14 10" />
                        <rect x="330" y="707" width="320" height="24" rx="4" fill="#334155" />
                        <text x="490" y="723" textAnchor="middle" fontSize="11" fontWeight="800" letterSpacing="1.4" fill="#f8fafc">
                            BASISTA – URBIZTONDO RD
                        </text>
                        <text x="150" y="741" fontSize="9" fontWeight="700" fill="#cbd5e1">
                            ← Alfamart / Parish Church
                        </text>
                        <text x="860" y="741" fontSize="9" fontWeight="700" fill="#cbd5e1">
                            Wellcome Mart / O!Save →
                        </text>

                        {/* EAST: Bayambang - San Carlos Rd / Basista - San Carlos Rd (Main Highway) */}
                        <rect x="1054" y="12" width="82" height="736" rx="6" fill="#334155" />
                        <line x1="1095" y1="28" x2="1095" y2="732" stroke="#facc15" strokeWidth="2.5" strokeDasharray="16 12" />
                        <rect x="1081" y="190" width="28" height="360" rx="4" fill="#1e293b" />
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
                        <text x="1095" y="732" textAnchor="middle" fontSize="9" fontWeight="800" fill="#facc15">
                            ↓ BAYAMBANG
                        </text>

                        {/* East-side highway neighbors */}
                        <g opacity="0.85">
                            <rect x="1144" y="40" width="46" height="90" rx="5" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1" />
                            <text x="1167" y="88" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#334155" transform="rotate(-90 1167 88)">
                                7-ELEVEN
                            </text>
                            <rect x="1144" y="250" width="46" height="145" rx="5" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1" />
                            <text x="1167" y="322" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#334155" transform="rotate(-90 1167 322)">
                                ST. JOSEPH DRUG
                            </text>
                            <rect x="1144" y="540" width="46" height="135" rx="5" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1" />
                            <text x="1167" y="608" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#334155" transform="rotate(-90 1167 608)">
                                WELLCOME MART
                            </text>
                        </g>

                        {/* NORTH: Public Market Satellite Stalls Apron & Mabini St Direction */}
                        <rect x="86" y="18" width="772" height="58" rx="8" fill="#e6f4f1" stroke="#0f766e" strokeWidth="1.5" strokeDasharray="5 3" />
                        <text x="104" y="38" fontSize="10" fontWeight="800" letterSpacing="1" fill="#0f766e">
                            NORTH APRON · PUBLIC MARKET SATELLITE STALLS (ALLEY TO MABINI ST)
                        </text>
                        <rect x="104" y="45" width="175" height="22" rx="4" fill="#ffffff" stroke="#99f6e4" strokeWidth="1" />
                        <text x="191" y="59" textAnchor="middle" fontSize="9" fontWeight="700" fill="#115e59">
                            Water Bay &amp; Cold Storage
                        </text>
                        <rect x="292" y="45" width="160" height="22" rx="4" fill="#ffffff" stroke="#99f6e4" strokeWidth="1" />
                        <text x="372" y="59" textAnchor="middle" fontSize="9" fontWeight="700" fill="#115e59">
                            Public Restrooms
                        </text>
                        <rect x="466" y="45" width="175" height="22" rx="4" fill="#ffffff" stroke="#99f6e4" strokeWidth="1" />
                        <text x="553" y="59" textAnchor="middle" fontSize="9" fontWeight="700" fill="#115e59">
                            Satellite / Tiangge Stalls
                        </text>
                        <rect x="655" y="45" width="186" height="22" rx="4" fill="#ffffff" stroke="#99f6e4" strokeWidth="1" />
                        <text x="748" y="59" textAnchor="middle" fontSize="9" fontWeight="700" fill="#115e59">
                            Delivery &amp; Service Access
                        </text>

                        {/* SOUTH: Narrow Vehicle / Tricycle Access Lane */}
                        <rect x="86" y="652" width="772" height="32" rx="5" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1" />
                        <line x1="104" y1="668" x2="840" y2="668" stroke="#64748b" strokeWidth="1" strokeDasharray="6 6" />
                        <text x="472" y="672" textAnchor="middle" fontSize="9.5" fontWeight="700" letterSpacing="1.2" fill="#334155">
                            SOUTH ACCESS LANE (CONNECTING CLEMENCIA ST ↔ BAYAMBANG–SAN CARLOS RD)
                        </text>

                        {/* =================================================
                            EAST FRONTAGE: PAVED FORECOURT, WAITING SHED & TRICYCLE TERMINAL
                           ================================================= */}
                        <rect
                            x="870"
                            y="86"
                            width="174"
                            height="596"
                            rx="10"
                            fill="#f8fafc"
                            stroke="#94a3b8"
                            strokeWidth="1.5"
                        />
                        <text x="957" y="108" textAnchor="middle" fontSize="9.5" fontWeight="800" letterSpacing="0.8" fill="#475569">
                            PAVED FORECOURT
                        </text>
                        <text x="957" y="121" textAnchor="middle" fontSize="8.5" fontWeight="600" fill="#64748b">
                            Drop-off &amp; Loading Area
                        </text>

                        {/* Basista Public Market Waiting Shed (Green-roofed rectangular arcade facing Highway) */}
                        <rect
                            x="972"
                            y="150"
                            width="60"
                            height="280"
                            rx="8"
                            fill="#ccfbf1"
                            stroke="#0f766e"
                            strokeWidth="2.2"
                        />
                        <text
                            x="1002"
                            y="290"
                            textAnchor="middle"
                            fontSize="10"
                            fontWeight="800"
                            letterSpacing="1"
                            fill="#115e59"
                            transform="rotate(-90 1002 290)">
                            WAITING SHED · PAMILIHANG BAYAN NG BASISTA
                        </text>

                        {/* Basista Tricycle Terminal */}
                        <rect
                            x="884"
                            y="456"
                            width="148"
                            height="182"
                            rx="8"
                            fill="#fefce8"
                            stroke="#ca8a04"
                            strokeWidth="1.5"
                            strokeDasharray="4 3"
                        />
                        <text x="958" y="476" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#854d0e">
                            BASISTA TRICYCLE
                        </text>
                        <text x="958" y="489" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#854d0e">
                            TERMINAL
                        </text>
                        {[506, 536, 566, 596].map((ty, idx) => (
                            <g key={ty}>
                                <rect x="898" y={ty} width="52" height="20" rx="4" fill="#fef08a" stroke="#eab308" strokeWidth="1" />
                                <rect x="966" y={ty} width="52" height="20" rx="4" fill="#fef08a" stroke="#eab308" strokeWidth="1" />
                                <text x="924" y={ty + 13} textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#854d0e">
                                    BAY {idx * 2 + 1}
                                </text>
                                <text x="992" y={ty + 13} textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#854d0e">
                                    BAY {idx * 2 + 2}
                                </text>
                            </g>
                        ))}

                        {/* =================================================
                            MAIN TWIN-BAY COVERED HALL (REAL FOOTPRINT)
                           ================================================= */}
                        {/* Green/Teal Perimeter Eaves Apron */}
                        <rect
                            x="86"
                            y="86"
                            width="772"
                            height="558"
                            rx="14"
                            fill="#e6f4f1"
                            stroke="#0f766e"
                            strokeWidth="3.5"
                        />
                        {/* Inner Main Building Footprint */}
                        <rect
                            x="100"
                            y="100"
                            width="744"
                            height="534"
                            rx="10"
                            fill="#ffffff"
                            stroke="#1e293b"
                            strokeWidth="2.5"
                        />

                        {/* Twin-Bay Roof Headers (West Bay & East Bay) */}
                        <rect x="108" y="106" width="330" height="22" rx="5" fill="#7f1d1d" opacity="0.12" />
                        <text x="273" y="121" textAnchor="middle" fontSize="10.5" fontWeight="800" letterSpacing="1.2" fill="#7f1d1d">
                            WEST BAY · WET MARKET &amp; PRODUCE
                        </text>

                        <rect x="512" y="106" width="330" height="22" rx="5" fill="#7f1d1d" opacity="0.12" />
                        <text x="677" y="121" textAnchor="middle" fontSize="10.5" fontWeight="800" letterSpacing="1.2" fill="#7f1d1d">
                            EAST BAY · DRY GOODS, GROCERY &amp; FOOD
                        </text>

                        {/* Green/Teal Central Valley Corridor between West Bay and East Bay */}
                        <rect x="444" y="102" width="62" height="530" fill="#f0fdfa" stroke="#99f6e4" strokeWidth="1" />
                        <line x1="475" y1="145" x2="475" y2="620" stroke="#0f766e" strokeWidth="1.5" strokeDasharray="6 6" opacity="0.55" />
                        <text
                            x="475"
                            y="385"
                            textAnchor="middle"
                            fontSize="10.5"
                            fontWeight="800"
                            letterSpacing="2.4"
                            fill="#0f766e"
                            transform="rotate(-90 475 385)">
                            CENTRAL CORRIDOR WALKWAY
                        </text>

                        {/* Compass Rose inside North End of Central Corridor */}
                        <g transform="translate(475, 128)">
                            <circle cx="0" cy="0" r="15" fill="#ffffff" stroke="#0f766e" strokeWidth="1.2" />
                            <polygon points="0,-10 3.5,0 0,-2.5 -3.5,0" fill="#dc2626" />
                            <polygon points="0,10 3.5,0 0,2.5 -3.5,0" fill="#94a3b8" />
                            <text x="0" y="-17" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#0f766e">
                                N
                            </text>
                        </g>

                        {/* Main Entrance Archway on East Wall facing Forecourt & Highway */}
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

                        {/* West Access Gate to Clemencia St */}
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

                        {/* Render Market Section Zones inside West Bay & East Bay */}
                        {Object.entries(SECTION_ZONES).map(([code, zone]) => (
                            <g key={code}>
                                <rect
                                    x={zone.x}
                                    y={zone.y}
                                    width={zone.w}
                                    height={zone.h}
                                    rx="8"
                                    fill={zone.fill}
                                    stroke={zone.stroke}
                                    strokeWidth="1.5"
                                />
                                <text
                                    x={zone.x + 12}
                                    y={zone.y + 15}
                                    fontSize="9"
                                    fontWeight="800"
                                    letterSpacing="0.8"
                                    fill={zone.accent}>
                                    {zone.bay}
                                </text>
                                <text
                                    x={zone.x + 12}
                                    y={zone.y + 27}
                                    fontSize="10.5"
                                    fontWeight="700"
                                    fill="#1e293b">
                                    {zone.label}
                                </text>
                            </g>
                        ))}

                        {/* Interactive 2D Stall Blocks */}
                        {stalls.map((stall) => {
                            const pos = getStallPos(stall);
                            const { w, h } = getStallDimensions(stall);
                            const style = STATUS_STYLES[stall.status] ?? STATUS_STYLES.reserved;
                            const isSelected = selectedStallId === stall.id;
                            const isHovered = hoveredStall?.id === stall.id;
                            const isDragging = draggingId === stall.id;
                            const isMatched = !matchingIds || matchingIds.has(stall.id);

                            return (
                                <g
                                    key={stall.id}
                                    transform={`translate(${pos.x}, ${pos.y})`}
                                    role="button"
                                    tabIndex={0}
                                    aria-label={`Stall ${stall.stall_number}, ${stall.section?.name ?? 'Market'}, ${stallStatus(stall.status).label}, ${peso(stall.monthly_rate)} per month`}
                                    opacity={isMatched ? 1 : 0.28}
                                    className={cn(
                                        'outline-none transition-opacity duration-150',
                                        editMode ? 'cursor-move' : 'cursor-pointer',
                                    )}
                                    onPointerDown={(e) => handleStallPointerDown(e, stall)}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleStallActivate(stall);
                                    }}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' || e.key === ' ') {
                                            e.preventDefault();
                                            handleStallActivate(stall);
                                        }
                                    }}
                                    onMouseEnter={() => setHoveredStall(stall)}
                                    onMouseLeave={() => setHoveredStall((cur) => (cur?.id === stall.id ? null : cur))}>
                                    {/* Stall Footprint */}
                                    <rect
                                        x="0"
                                        y="0"
                                        width={w}
                                        height={h}
                                        rx="7"
                                        fill={isHovered || isSelected ? style.hoverFill : style.fill}
                                        stroke={isSelected || isDragging ? '#0f172a' : style.stroke}
                                        strokeWidth={isSelected || isDragging ? 2.8 : 1.8}
                                        strokeDasharray={stall.status === 'under_maintenance' ? '4 2' : undefined}
                                        filter="url(#stall-shadow)"
                                    />

                                    {stall.status === 'under_maintenance' && (
                                        <rect x="1" y="1" width={w - 2} height={h - 2} rx="6" fill="url(#maintenance-hatch)" />
                                    )}

                                    {/* Counter / Stall Entrance Edge Indicator */}
                                    <rect x="10" y={h - 4} width={w - 20} height="3" rx="1.5" fill={style.stroke} opacity="0.55" />

                                    {/* Stall Number */}
                                    <text x="8" y="17" fontSize="11" fontWeight="800" fill={style.text}>
                                        {stall.stall_number}
                                    </text>

                                    {/* Status Mini-Pill */}
                                    <rect
                                        x={w - 46}
                                        y="6"
                                        width="40"
                                        height="13"
                                        rx="6.5"
                                        fill={style.badgeFill}
                                    />
                                    <text
                                        x={w - 26}
                                        y="15.2"
                                        textAnchor="middle"
                                        fontSize="7"
                                        fontWeight="800"
                                        fill={style.badgeText}>
                                        {style.short}
                                    </text>

                                    {/* Monthly Rate & Size */}
                                    <text x="8" y="33" fontSize="9.8" fontWeight="700" fill={style.text}>
                                        {peso(stall.monthly_rate).replace('.00', '')}/mo
                                    </text>
                                    <text x="8" y="45" fontSize="8.5" fill={style.text} opacity="0.82">
                                        {stall.size_sqm} m²
                                        {stall.current_vendor ? ' · Occupied' : ''}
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

                {/* Bottom-Left Helper Hint */}
                <div className="pointer-events-none absolute bottom-3 left-3 hidden items-center gap-2 rounded-full border border-border/80 bg-surface/90 px-3 py-1 text-[11px] font-medium text-muted-foreground shadow-sm backdrop-blur-sm sm:inline-flex">
                    <Hand className="size-3.5 text-primary" aria-hidden="true" />
                    <span>Drag background to pan · Ctrl+Scroll or +/- to zoom · Click any stall to inspect</span>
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
