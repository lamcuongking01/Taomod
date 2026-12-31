import {IconMotif} from '../types/mod';

const MOTIF_PATTERNS: Record<IconMotif, string[]> = {
  sword: [
    '0000000000001110',
    '0000000000012210',
    '0000000000123210',
    '0000000001232100',
    '0000000012321000',
    '0000000123210000',
    '0000001232100000',
    '0011012321000000',
    '0012123210000000',
    '0001222100000000',
    '0000122100000000',
    '0001441210000000',
    '0014410110000000',
    '0144100000000000',
    '1441000000000000',
    '1110000000000000',
  ],
  block: [
    '0000001111000000',
    '0000113333110000',
    '0011333333331100',
    '1133333333333311',
    '1233333333333321',
    '1222333333332221',
    '1222223333222221',
    '1222222112222221',
    '1224222112222221',
    '1222222112242221',
    '1222222112222221',
    '1242222112222221',
    '1122222112222211',
    '0011222112221100',
    '0000112112110000',
    '0000001111000000',
  ],
  crystal: [
    '0000000110000000',
    '0000001331000000',
    '0000012332100000',
    '0000123333210000',
    '0001233333221000',
    '0012333222222100',
    '0123332222222210',
    '0123322222224210',
    '0122222222244210',
    '0012222222422100',
    '0001222222221000',
    '0000122222210000',
    '0000012222100000',
    '0000001221000000',
    '0000000110000000',
    '0000000000000000',
  ],
  pickaxe: [
    '0000111111100000',
    '0001233333210000',
    '0012333322321000',
    '0012211111232100',
    '0001100001423210',
    '0000000014412321',
    '0000000144101221',
    '0000001441000110',
    '0000014410000000',
    '0000144100000000',
    '0001441000000000',
    '0014410000000000',
    '0144100000000000',
    '1441000000000000',
    '1110000000000000',
    '0000000000000000',
  ],
  shield: [
    '0011111111111100',
    '0144444444444410',
    '0142222332222410',
    '0142333333332410',
    '0142332222332410',
    '0142322222232410',
    '0142222222222410',
    '0142222222222410',
    '0142222222222410',
    '0014222222224100',
    '0014222222224100',
    '0001422222241000',
    '0000142222410000',
    '0000014224100000',
    '0000001441000000',
    '0000000110000000',
  ],
  bolt: [
    '0000000111111000',
    '0000001333331000',
    '0000012333310000',
    '0000123333100000',
    '0001233331000000',
    '0012333331111100',
    '0123333333333100',
    '0111111222331000',
    '0000001222310000',
    '0000012223100000',
    '0000122231000000',
    '0001222310000000',
    '0012223100000000',
    '0012210000000000',
    '0011100000000000',
    '0000000000000000',
  ],
};

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [16, 185, 129];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function clamp(v: number): number {
  return Math.max(0, Math.min(255, Math.round(v)));
}

function shiftColor(hex: string, factor: number): string {
  const [r, g, b] = hexToRgb(hex);
  if (factor >= 0) {
    return `rgb(${clamp(r + (255 - r) * factor)}, ${clamp(g + (255 - g) * factor)}, ${clamp(
      b + (255 - b) * factor,
    )})`;
  }
  const f = 1 + factor;
  return `rgb(${clamp(r * f)}, ${clamp(g * f)}, ${clamp(b * f)})`;
}

function dataUrlToUint8Array(dataUrl: string): Uint8Array {
  const base64 = dataUrl.split(',')[1] || '';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export interface GeneratedPng {
  bytes: Uint8Array;
  dataUrl: string;
}

export function generatePackIconPng(
  motif: IconMotif,
  accentHex: string,
  size = 256,
): GeneratedPng {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return {bytes: new Uint8Array(), dataUrl: ''};
  }

  ctx.imageSmoothingEnabled = false;

  // Deep obsidian background with subtle diagonal pixel grain
  ctx.fillStyle = '#0f141c';
  ctx.fillRect(0, 0, size, size);

  const cell = size / 16;
  const [r, g, b] = hexToRgb(accentHex);

  for (let y = 0; y < 16; y += 1) {
    for (let x = 0; x < 16; x += 1) {
      const dist = Math.hypot(x - 7.5, y - 7.5);
      const glow = Math.max(0, 1 - dist / 10);
      const checker = (x + y) % 2 === 0 ? 1 : 0.94;
      const cr = clamp((17 + glow * r * 0.24) * checker);
      const cg = clamp((23 + glow * g * 0.24) * checker);
      const cb = clamp((32 + glow * b * 0.24) * checker);
      ctx.fillStyle = `rgb(${cr}, ${cg}, ${cb})`;
      ctx.fillRect(Math.floor(x * cell), Math.floor(y * cell), Math.ceil(cell), Math.ceil(cell));
    }
  }

  // Crisp inner voxel frame
  ctx.strokeStyle = shiftColor(accentHex, -0.35);
  ctx.lineWidth = Math.max(2, Math.floor(size / 32));
  ctx.strokeRect(
    ctx.lineWidth / 2,
    ctx.lineWidth / 2,
    size - ctx.lineWidth,
    size - ctx.lineWidth,
  );

  // Draw 16x16 motif centered at 75% scale
  const pattern = MOTIF_PATTERNS[motif] || MOTIF_PATTERNS.sword;
  const pad = size * 0.14;
  const innerSize = size - pad * 2;
  const px = innerSize / 16;

  const palette: Record<string, string> = {
    '1': '#090c10',
    '2': accentHex,
    '3': shiftColor(accentHex, 0.45),
    '4': '#9a6b3e',
  };

  for (let y = 0; y < 16; y += 1) {
    const row = pattern[y];
    for (let x = 0; x < 16; x += 1) {
      const code = row[x];
      if (code === '0') continue;
      ctx.fillStyle = palette[code] || accentHex;
      ctx.fillRect(
        Math.floor(pad + x * px),
        Math.floor(pad + y * px),
        Math.ceil(px),
        Math.ceil(px),
      );
    }
  }

  const dataUrl = canvas.toDataURL('image/png');
  return {bytes: dataUrlToUint8Array(dataUrl), dataUrl};
}

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function generateItemTexturePng(id: string, accentHex: string): GeneratedPng {
  const size = 16;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return {bytes: new Uint8Array(), dataUrl: ''};

  const lower = id.toLowerCase();
  let motif: IconMotif = 'crystal';
  if (lower.includes('sword') || lower.includes('blade') || lower.includes('katana') || lower.includes('kiem')) {
    motif = 'sword';
  } else if (lower.includes('pick') || lower.includes('axe') || lower.includes('cup')) {
    motif = 'pickaxe';
  } else if (lower.includes('shield') || lower.includes('khien')) {
    motif = 'shield';
  } else if (lower.includes('bolt') || lower.includes('wand') || lower.includes('staff')) {
    motif = 'bolt';
  } else if (lower.includes('block') || lower.includes('ore') || lower.includes('stone')) {
    motif = 'block';
  }

  const pattern = MOTIF_PATTERNS[motif];
  const palette: Record<string, string> = {
    '1': '#090c10',
    '2': accentHex,
    '3': shiftColor(accentHex, 0.48),
    '4': '#a37141',
  };

  for (let y = 0; y < 16; y += 1) {
    const row = pattern[y];
    for (let x = 0; x < 16; x += 1) {
      const code = row[x];
      if (code === '0') continue;
      ctx.fillStyle = palette[code] || accentHex;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  const dataUrl = canvas.toDataURL('image/png');
  return {bytes: dataUrlToUint8Array(dataUrl), dataUrl};
}

export function generateBlockTexturePng(id: string, accentHex: string): GeneratedPng {
  const size = 16;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return {bytes: new Uint8Array(), dataUrl: ''};

  const seed = hashString(id);
  const [r, g, b] = hexToRgb(accentHex);

  for (let y = 0; y < 16; y += 1) {
    for (let x = 0; x < 16; x += 1) {
      const isEdge = x === 0 || y === 0 || x === 15 || y === 15;
      const noise = ((seed + x * 37 + y * 91 + x * y * 13) % 11) - 5;
      if (isEdge) {
        ctx.fillStyle = `rgb(${clamp(r * 0.52 + noise * 2)}, ${clamp(g * 0.52 + noise * 2)}, ${clamp(
          b * 0.52 + noise * 2,
        )})`;
      } else {
        const spark = (seed + x * 17 + y * 29) % 19 === 0;
        if (spark) {
          ctx.fillStyle = shiftColor(accentHex, 0.55);
        } else {
          ctx.fillStyle = `rgb(${clamp(r * 0.85 + noise * 4)}, ${clamp(g * 0.85 + noise * 4)}, ${clamp(
            b * 0.85 + noise * 4,
          )})`;
        }
      }
      ctx.fillRect(x, y, 1, 1);
    }
  }

  const dataUrl = canvas.toDataURL('image/png');
  return {bytes: dataUrlToUint8Array(dataUrl), dataUrl};
}

export function customDataUrlToBytes(dataUrl: string): Uint8Array {
  return dataUrlToUint8Array(dataUrl);
}

export const ICON_COLORS = [
  {name: 'Emerald', hex: '#10B981'},
  {name: 'Diamond', hex: '#38BDF8'},
  {name: 'Redstone', hex: '#EF4444'},
  {name: 'Gold', hex: '#F59E0B'},
  {name: 'Amethyst', hex: '#A78BFA'},
  {name: 'Copper', hex: '#F97316'},
];
