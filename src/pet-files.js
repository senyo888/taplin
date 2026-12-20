// Narrow, offline two-file contract. All messages are local constants.
class PetInputError extends Error {}

function requirePet(ok, message) {
  if (!ok) throw new PetInputError(message);
}

function readPetName(buffer) {
  let text, data;
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(buffer);
    data = JSON.parse(text);
  } catch {
    throw new PetInputError('pet.json must contain valid UTF-8 JSON.');
  }
  requirePet(data && typeof data === 'object' && !Array.isArray(data), 'Expected one JSON object.');

  // JSON.parse checks syntax but silently replaces repeated keys. Walk only
  // string and structural tokens in the validated text, including nested data.
  const stack = [];
  let previous;
  for (const [token] of text.matchAll(/"(?:[^"\\]|\\.)*"|[{}:]/g)) {
    if (token === '{') stack.push(new Set());
    if (token === '}') stack.pop();
    if (token === ':') {
      const key = JSON.parse(previous);
      const keys = stack.at(-1);
      requirePet(!keys.has(key), 'Remove duplicate keys from pet.json.');
      keys.add(key);
    }
    previous = token;
  }

  requirePet(data.spriteVersionNumber === 2, 'Choose a version 2 pet.');
  requirePet(data.spritesheetPath === 'spritesheet.webp', 'The pet must reference spritesheet.webp directly.');
  return checkedPetName(data.displayName);
}

function checkedPetName(value) {
  const raw = typeof value === 'string' ? value : '';
  const name = raw.trim();
  requirePet([...name].length <= 64 && /[^\p{White_Space}\p{Default_Ignorable_Code_Point}\u2800]/u.test(name) &&
    !/[\p{Cc}\p{Cs}\p{Bidi_Control}\p{Zl}\p{Zp}]/u.test(raw),
    'Use a visible display name of 1–64 characters.');
  return name;
}

const cellWidth = 192;
const cellHeight = 208;
// Desktop v2 frame lengths in milliseconds. The neutral cell and the
// clockwise look cells are single poses, not extensions of the idle loop.
const petRows = {
  idle: [1680, 660, 660, 840, 840, 1920],
  right: [120, 120, 120, 120, 120, 120, 120, 220],
  left: [120, 120, 120, 120, 120, 120, 120, 220],
  wave: [140, 140, 140, 280],
  jump: [140, 140, 140, 140, 280],
  failed: [140, 140, 140, 140, 140, 140, 140, 240],
  waiting: [150, 150, 150, 150, 150, 260],
  running: [120, 120, 120, 120, 120, 220],
  review: [150, 150, 150, 150, 150, 280]
};
const extraPoses = [
  ...Object.entries(petRows).slice(1).map(([name, times], i) => [name, i + 1, 0, times.length]),
  ['rest', 0, 6, 1],
  ...Array.from({ length: 16 }, (_, i) => ['look' + i, 9 + Math.floor(i / 8), i % 8, 1])
];
const idleFrames = petRows.idle.length;
const stripWidth = cellWidth * idleFrames;
function idleStrip() {
  const strip = document.createElement('canvas');
  strip.width = stripWidth;
  strip.height = cellHeight;
  strip.setAttribute('aria-hidden', 'true');
  return strip;
}

function usableFrames(data, count) {
  if (!(data instanceof Uint8ClampedArray) || data.length !== count * cellWidth * cellHeight * 4 ||
      data.buffer.byteLength !== data.length) return false;
  for (let frame = 0; frame < count; frame++) {
    let visible = 0, transparent = 0;
    for (let y = 0; y < cellHeight; y++) {
      const start = (y * count + frame) * cellWidth * 4;
      for (let i = start + 3; i < start + cellWidth * 4; i += 4) {
        if (data[i] >= 32) visible++;
        if (data[i] === 0) transparent++;
      }
      if (visible >= 32 && transparent) break;
    }
    if (visible < 32 || !transparent) return false;
  }
  return true;
}

// Display hints only. Older adoptions contain pixels but no catalogue ID.
// FNV-1a over the alpha channel is independent of canvas colour conversions.
function silhouette(pixels) {
  let hash = 2166136261;
  for (let i = 3; i < pixels.length; i += 4) hash = Math.imul(hash ^ pixels[i], 16777619);
  return hash >>> 0;
}

// Match the original idle colours too. A recolour can have the same outline.
// Use only opaque pixels to avoid rounding from premultiplied alpha.
function originalBubble(pixels) {
  if (silhouette(pixels) !== 0xc7d0fb81) return false;
  let hash = 2166136261;
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i + 3] !== 255) continue;
    for (let j = i; j < i + 3; ++j) hash = Math.imul(hash ^ pixels[j], 16777619);
  }
  return (hash >>> 0) === 0x7ba68779;
}

function checkedIdleName(ctx, name) {
  const pixels = ctx.getImageData(0, 0, stripWidth, cellHeight).data;
  requirePet(usableFrames(pixels, idleFrames),
    'Each of the six idle frames needs artwork and transparency.');
  // Recognise pet 010 across all six frames, including idle-only saves.
  return name === 'Floaty' && originalBubble(pixels) ? 'Bubble' : name;
}

// Copy only complete, recognised rows and individual looks. Each pass
// reuses the same one-row scratch surface, including partially filled atlases.
function readMotions(bitmap) {
  const scratch = document.createElement('canvas');
  scratch.width = 8 * cellWidth;
  scratch.height = cellHeight;
  const ctx = scratch.getContext('2d', { willReadFrequently: true });
  const motions = {};
  try {
    for (const [name, row, column, count] of extraPoses) {
      const width = count * cellWidth;
      ctx.clearRect(0, 0, width, cellHeight);
      ctx.drawImage(bitmap, column * cellWidth, row * cellHeight, width, cellHeight, 0, 0, width, cellHeight);
      const pixels = ctx.getImageData(0, 0, width, cellHeight).data;
      if (usableFrames(pixels, count)) motions[name] = pixels;
    }
    return motions;
  } finally {
    scratch.width = 0;
  }
}

const dimensions = 'Use a 1536 × 2288 sprite sheet.';
const invalidImage = 'Select pet.json together with a static WebP sprite sheet.';

function checkSize(width, height) {
  requirePet(width === 8 * cellWidth && height === 11 * cellHeight, dimensions);
}

function checkWebP(buffer) {
  const view = new DataView(buffer);
  const byte = i => view.getUint8(i);
  const uint = i => view.getUint32(i, true);
  const tagAt = i => String.fromCharCode(...new Uint8Array(buffer, i, 4));
  const check = ok => requirePet(ok, invalidImage);
  check(buffer.byteLength >= 20 && tagAt(0) === 'RIFF' && tagAt(8) === 'WEBP' &&
    uint(4) === buffer.byteLength - 8);

  // Check both the optional extended canvas and the actual compressed image.
  // A small declared canvas cannot make a larger inner payload acceptable.
  let extended = false, alpha = false, image = false;
  const metadata = new Set();
  for (let i = 12; i < buffer.byteLength;) {
    check(i + 8 <= buffer.byteLength);
    const type = tagAt(i);
    const length = uint(i + 4);
    const start = i + 8;
    const end = start + length + (length % 2);
    check(length && end <= buffer.byteLength);
    if (type === 'VP8X') {
      check(i === 12 && length === 10 && (uint(start) & ~0x3c) === 0);
      checkSize(1 + (uint(start + 4) & 0xffffff), 1 + (uint(start + 6) >>> 8));
      extended = true;
    } else if (type === 'ALPH') {
      check(extended && !alpha && !image);
      alpha = true;
    } else if (type === 'VP8L') {
      check(!image && !alpha && length >= 5 && byte(start) === 0x2f);
      const bits = uint(start + 1);
      check((bits >>> 29) === 0);
      checkSize(1 + (bits & 0x3fff), 1 + ((bits >>> 14) & 0x3fff));
      image = true;
    } else if (type === 'VP8 ') {
      check(!image && length >= 10 && !(byte(start) & 1) && (uint(start + 2) >>> 8) === 0x2a019d);
      checkSize(view.getUint16(start + 6, true), view.getUint16(start + 8, true));
      image = true;
    } else {
      check(extended && ['ICCP', 'EXIF', 'XMP '].includes(type) && !metadata.has(type));
      metadata.add(type);
    }
    i = end;
  }
  check(image);
}

async function decodePet(files, current) {
  const manifest = files.find(file => file.name === 'pet.json');
  const sheet = files.find(file => file.name === 'spritesheet.webp');
  requirePet(files.length === 2 && manifest && sheet, 'Select pet.json and spritesheet.webp together.');
  requirePet(manifest.size > 0 && manifest.size <= 65536, 'pet.json must be nonempty and at most 64 KiB.');
  requirePet(sheet.size > 0 && sheet.size <= 12 * 1024 * 1024, 'The image must be nonempty and at most 12 MiB.');
  const name = readPetName(await manifest.arrayBuffer());
  if (!current()) return;
  const bytes = await sheet.arrayBuffer();
  if (!current()) return;
  checkWebP(bytes);
  const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/webp' }));
  try {
    if (!current()) return;
    checkSize(bitmap.width, bitmap.height);
    const strip = idleStrip();
    const ctx = strip.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(bitmap, 0, 0, strip.width, strip.height, 0, 0, strip.width, strip.height);
    return { name: checkedIdleName(ctx, name), strip, motions: readMotions(bitmap), pace: 'normal' };
  } finally {
    bitmap.close();
  }
}
