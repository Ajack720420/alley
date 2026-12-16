import { useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Download,
  Layers,
  Loader2,
  Package,
  Sun,
} from 'lucide-react';
import {
  BowlingLightingPreset,
  BowlingSectionMode,
  BowlingVenueMetrics,
  BowlingVisibilityOptions,
} from '../bowling/bowlingAlleySpecs';

interface BowlingInspectorProps {
  options: BowlingVisibilityOptions;
  metrics: BowlingVenueMetrics | null;
  onChangeOptions: (updater: (prev: BowlingVisibilityOptions) => BowlingVisibilityOptions) => void;
  onExportGlb: (mode: BowlingSectionMode) => void;
  onExportUnityZip: () => void;
  exportingGlb: boolean;
  exportingZip: boolean;
}

const BOWLING_LIGHTING_PRESETS: Array<{ id: BowlingLightingPreset; label: string; desc: string }> = [
  { id: 'league_night', label: 'Detroit League Night', desc: 'Twilight neon marquee, warm maple lanes & amber bar glow' },
  { id: 'cosmic_bowl', label: 'Cosmic Bowl UV', desc: 'Indigo blacklight, fluorescent carpet, glowing gutters & pins' },
  { id: 'detroit_daylight', label: 'Woodward Daylight', desc: 'Crisp Michigan afternoon sun on brick, teal tile & lot' },
  { id: 'work_inspection', label: 'Work Inspection', desc: 'Bright neutral studio visibility across all interior zones' },
  { id: 'bake_clay', label: 'Bake Clay GI', desc: 'Clay lightmap bounce & Unity 6 light anchor verification' },
];

export function BowlingInspector({
  options,
  metrics,
  onChangeOptions,
  onExportGlb,
  onExportUnityZip,
  exportingGlb,
  exportingZip,
}: BowlingInspectorProps) {
  const [hierarchyOpen, setHierarchyOpen] = useState(false);

  const toggleBool = (
    key:
      | 'roofCutaway'
      | 'frontWallCutaway'
      | 'showLanesAndGear'
      | 'showBarAndLounge'
      | 'showArcadeAndDesk'
      | 'showExteriorContext',
  ) => {
    onChangeOptions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <aside className="w-[312px] shrink-0 h-full overflow-y-auto bg-[#12161f] border-l border-zinc-800/90 text-zinc-200 flex flex-col divide-y divide-zinc-800/80">
      {/* 1. Unity 6 Baked-Lighting Export */}
      <section className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Package className="w-4 h-4 text-amber-400" />
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-100">
              Unity 6 Baked GI Export
            </h2>
          </div>
          <span className="text-[11px] font-mono text-zinc-400">1u = 1m</span>
        </div>

        <p className="text-[11px] leading-relaxed text-zinc-400">
          Exports Woodward Lanes Detroit with 12 oiled maple lanes, Googie exterior signage,
          40 baked light anchors, and a Unity 6 Lightmap UV2 C# Editor script.
        </p>

        <button
          type="button"
          onClick={onExportUnityZip}
          disabled={exportingZip || exportingGlb}
          data-testid="bowling-export-zip-btn"
          className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded text-xs font-semibold bg-amber-600 hover:bg-amber-500 disabled:opacity-60 text-zinc-950 transition-colors cursor-pointer"
        >
          {exportingZip ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Package className="w-3.5 h-3.5" />
          )}
          <span>Download Unity 6 Baked-Lighting ZIP</span>
        </button>

        <div className="space-y-1.5">
          <div className="text-[11px] font-medium text-zinc-400">Single .GLB Export</div>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { mode: 'interior', label: 'Interior' },
                { mode: 'exterior', label: 'Exterior' },
                { mode: 'full', label: 'Full' },
              ] as Array<{ mode: BowlingSectionMode; label: string }>
            ).map((item) => (
              <button
                key={item.mode}
                type="button"
                onClick={() => onExportGlb(item.mode)}
                disabled={exportingGlb || exportingZip}
                data-testid={`bowling-export-glb-${item.mode}-btn`}
                className="flex items-center justify-center gap-1 py-1.5 px-2 rounded text-[11px] font-medium bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 text-zinc-200 disabled:opacity-50 transition-colors cursor-pointer"
              >
                <Download className="w-3 h-3 text-amber-400 shrink-0" />
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Bowling Alley Architecture & Props Layers */}
      <section className="p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-amber-400" />
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-100">
            Alley Layers &amp; Cutaways
          </h2>
        </div>

        <div className="space-y-1.5">
          {(
            [
              { key: 'roofCutaway', label: 'Roof Deck & Ceiling Baffles Cutaway' },
              { key: 'frontWallCutaway', label: 'Woodward Googie Facade Cutaway' },
              { key: 'showLanesAndGear', label: 'Pins, Ball Returns & Bowler Pit' },
              { key: 'showBarAndLounge', label: 'Detroit Bar & Grille Lounge' },
              { key: 'showArcadeAndDesk', label: 'Front Shoe Desk, Arcade & Pool' },
              { key: 'showExteriorContext', label: 'Googie Pylon Sign, Lot & Cars' },
            ] as const
          ).map((item) => {
            const checked = options[item.key];
            return (
              <label
                key={item.key}
                className="flex items-center justify-between py-1 text-xs text-zinc-300 cursor-pointer hover:text-white"
              >
                <span>{item.label}</span>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleBool(item.key)}
                  data-testid={`bowling-toggle-${item.key}`}
                  className="h-3.5 w-3.5 accent-amber-500 rounded cursor-pointer"
                />
              </label>
            );
          })}
        </div>
      </section>

      {/* 3. Lighting & Cosmic Bowl Preview */}
      <section className="p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Sun className="w-4 h-4 text-amber-400" />
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-100">
            Lighting &amp; Atmosphere
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-1.5">
          {BOWLING_LIGHTING_PRESETS.map((preset) => {
            const active = options.lightingPreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onChangeOptions((p) => ({ ...p, lightingPreset: preset.id }))}
                data-testid={`bowling-lighting-${preset.id}`}
                className={`text-left px-2.5 py-1.5 rounded border transition-colors cursor-pointer ${
                  active
                    ? 'bg-amber-500/15 border-amber-500/50 text-amber-100'
                    : 'bg-zinc-900/70 border-zinc-800/90 text-zinc-300 hover:border-zinc-700'
                }`}
              >
                <div className="text-xs font-medium">{preset.label}</div>
                <div className="text-[10px] text-zinc-400">{preset.desc}</div>
              </button>
            );
          })}
        </div>

        <div className="space-y-1 pt-1">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-zinc-400">Neon &amp; Lane Output</span>
            <span className="font-mono tabular-nums text-zinc-200">
              {Math.round(options.neonIntensity * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={0.5}
            max={1.6}
            step={0.05}
            value={options.neonIntensity}
            onChange={(e) =>
              onChangeOptions((p) => ({ ...p, neonIntensity: Number(e.target.value) }))
            }
            className="w-full accent-amber-500 cursor-pointer"
          />
        </div>
      </section>

      {/* 4. Collapsible Unity Static Hierarchy */}
      <section className="p-4">
        <button
          type="button"
          onClick={() => setHierarchyOpen((o) => !o)}
          className="w-full flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-zinc-300 hover:text-white cursor-pointer"
        >
          <span>Unity Static Hierarchy ({metrics?.groups.length ?? 0})</span>
          {hierarchyOpen ? (
            <ChevronDown className="w-3.5 h-3.5" />
          ) : (
            <ChevronRight className="w-3.5 h-3.5" />
          )}
        </button>

        {hierarchyOpen && metrics && (
          <div className="mt-2.5 space-y-1">
            {metrics.groups.map((grp) => (
              <div
                key={grp.name}
                className="flex items-center justify-between text-[11px] py-1 border-b border-zinc-800/60 last:border-b-0"
              >
                <span className="truncate text-zinc-300 pr-2" title={grp.name}>
                  {grp.name}
                </span>
                <span className="font-mono tabular-nums text-zinc-400 shrink-0">
                  {grp.triangles.toLocaleString()} △
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </aside>
  );
}
