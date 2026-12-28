// Equipment that is not a weapon or armor: [name, credits, kg, note]
export const GEAR = {
  'Core rulebook': [
    ['All-temperature cloak', 100, 1.5], ['Aquata breather', 350, 0.2], ['Atmosphere canister or filter', 25, 1], ['Bacta, 1 liter', 100, 2, '300 liters fill a tank'], ['Bacta tank', 100000, 500],
    ['Breath mask', 200, 2], ['Code cylinder', 500, 0.1], ['Comlink', 200, 0.1], ['Credit chip', 100, 0.1], ['Datacard, 1 program', 300, 0.1], ['Datacards, blank (10)', 10, 0.2],
    ['Datapad', 1000, 3], ['Datapad, mastercraft (+1)', 2000, 3], ['Electrobinoculars', 1000, 1], ['Energy cell', 10, 0], ['Field kit', 1000, 10], ['Flight suit', 250, 3], ['Fusion lantern', 25, 2], ['Glow rod', 10, 1],
    ['Grappling spike launcher', 50, 0.3], ['Holoprojector, personal', 1000, 0.5], ['Holorecorder', 3000, 1], ['Liquid cable dispenser', 25, 0.2], ['Macrobinoculars', 600, 0.8], ['Medical kit', 25, 1], ['Medpac', 100, 1],
    ['Medpac, mastercraft (+1)', 200, 1.2], ['Power pack', 25, 0.1], ['Recording rod', 500, 1], ['Security kit', 750, 1], ['Security kit, mastercraft (+1)', 1500, 1.2], ['Sensor pack', 1500, 9], ['Sensor pack, mastercraft (+1)', 3000, 9],
    ['Surgery kit', 1000, 1], ['Tool kit', 250, 1, '+2 Repair'],
  ],
  'Breathing and survival': [
    ['Easy Breathing mask', 50, 1], ['Organic Gill', 200, 0.1], ['Oxidizer', 350, 0.25], ['Roamer-6 breath mask', 400, 0.5], ['Bubble cloak', 800, 1], ['Coolth backpack', 200, 1.5], ['DuraShelter', 500, 0.5],
    ['PED-21 distress beacon', 200, 2], ['Ration pack', 5, 0.1], ['Syntherope, 20 m', 5, 0.5, '+2 Climb'], ['Water JugFilter', 100, 0.5],
  ],
  Communications: [
    ['3-Mal comlink', 250, 0.1], ['C1 comlink', 200, 0.1], ['Communications scanner', 4500, 1, '+5 Computer Use when listening in'], ['CS-Mark 12 hologram projector', 10000, 500], ['Hologram projection pod', 250000, 100], ['Hush-98 comlink', 4000, 0.5], ['Imagecaster', 1000, 0.5],
    ['Military comlink', 900, 0.1, 'Hero\u2019s Guide'], ['MultiNode comm link', 75, 0.1], ['OmniNode comm set', 300, 2], ['PAC20 wrist comm', 1500, 0.1], ['Pocket scrambler', 400, 0.5], ['Secure-A3 comlink', 900, 0.05], ['SW-95 transceiver', 400, 0.5], ['Tagger', 450, 0.1], ['VDV-100', 800, 1], ['Voxbox', 75, 0.5],
  ],
  'Sensors and spying': [
    ['9320 sensor pack', 1200, 0.5], ['BX-333 biorecorder', 5000, 1.5], ['ChemDetect analyzer', 1500, 0.5], ['EnhanceScan', 2000, 8], ['Ez! analyzer', 250, 0.5], ['Heads-Up macrobinoculars', 900, 0.3], ['Holorecording macrobinoculars', 1500, 1], ['ILF-5000 life scanner', 2900, 1],
    ['Peer macrobinoculars', 800, 0.5], ['PX-7 heat sensor', 250, 0.25], ['SDS-632 sensor', 450, 0.5], ['SureSnoop', 3000, 1, 'Extra tags 500 each'], ['TeleSonic pickup', 750, 0.5], ['Veridicator', 4000, 0.1, '+2 Sense Motive'],
  ],
  'Stealth and security': [
    ['Binder cuffs', 50, 0.5], ['CN-15 netting', 3500, 5], ['ComTech jammer', 3400, 0.5], ['Holographic image disguiser', 25000, 0.5], ['MagnaCuffs', 600, 0.5], ['Monofilament screen guard', 250, 2], ['No-Show', 5000, 0.1], ['Security collar', 1000, 1], ['Silence bubble generator', 3000, 1],
  ],
  Medical: [
    ['Athakam II Med Unit', 3000, 20], ['ECM-598 medical backpack', 600, 5], ['FastFlesh medpac', 600, 0.5, '+4 Treat Injury'], ['Field cauterizer', 200, 0.5], ['MDS-50 vital signs monitor', 75, 0.1, '+1 Treat Injury'], ['RFX/K Medisensor', 1100, 0.5], ['Shock cloth', 250, 1],
  ],
  'Tools and computers': [
    ['Blaster repair kit', 125, 2], ['DCD-4800 coder', 2000, 1], ['Dedicated terminal', 400, 4.5, 'Hero\u2019s Guide'], ['Droid diagnostic unit', 200, 2, '+2 Repair on droids'], ['Handheld computer', 1500, 3.3, '+4 on Computer Use when downloading information'], ['Mainframe', 8500, 10, '+4 on Computer Use when downloading information'],
    ['Pocket Secretary', 2000, 0.5], ['Private computer', 1200, 5.5, '+4 on Computer Use when downloading information'], ['Vennoc-X chronometer', 50, 0.1], ['Vibrosaw', 400, 10],
  ],
  'Weapon accessories': [
    ['Power recharger, Ramtek', 750, 2], ['Silencer', 900, 0.5, 'Takes two steps off the longest range'],
  ],
};
const byName = new Map(Object.entries(GEAR).flatMap(([group, list]) => list.map(([name, cost, weight, note = '']) => [name, { name, cost, weight, note, group }])));
export const findGear = (name) => byName.get(name) || null;

// ---------- starting credits above level 1 (Hero's Guide, pages 117 to 120) ----------

const CREDITS = [2000, 3000, 4500, 6500, 10000, 14000, 20000, 27500, 39000, 54500, 70800, 92000, 119700, 155500, 186600, 224000, 268800, 322500, 387000];
// rows: [{name, level}]. Before the Empire, anyone with a Jedi class gets a fifth.
export function startingCredits(rows, oldRepublic) {
  const level = rows.reduce((t, r) => t + (Number(r.level) || 0), 0);
  if (level < 2) return null;
  const base = CREDITS[Math.min(level, 20) - 2];
  const noble = rows.reduce((t, r) => t + (r.name === 'Noble' ? Number(r.level) || 0 : 0), 0);
  const jedi = oldRepublic && rows.some((r) => ['Jedi Consular', 'Jedi Guardian'].includes(r.name) && Number(r.level) > 0);
  const factor = (jedi ? 0.2 : 1) * (!noble ? 1 : noble === level ? 1.5 : noble >= level / 2 ? 1.25 : 1.1);
  const credits = Math.round(base * factor);
  return { credits, bank: credits * 2, shark: credits * 3 };
}
