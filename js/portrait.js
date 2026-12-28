// The character's picture. It is kept inside the sheet as a small JPEG, so every saved version
// has its own picture and it stays behind the same sign-in as the rest of the sheet.
const LONGEST = 480; // pixels
export const MOST = 120_000; // characters of text; a Firestore record holds about a million in all

// Only a picture stored in the sheet itself is accepted, never a link to somewhere else.
export const isPortrait = (s) => typeof s === 'string' && s.length <= MOST && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(s);

export function fit(width, height, longest = LONGEST) {
  const scale = Math.min(1, longest / Math.max(width, height));
  return [Math.max(1, Math.round(width * scale)), Math.max(1, Math.round(height * scale))];
}

// Turns a picture file into a small JPEG. Redrawing it also drops hidden details such as where a photo was taken.
export async function readPortrait(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    try { await img.decode(); } catch { throw new Error('This file could not be opened as a picture. Try a JPG, PNG or WebP file.'); }
    const canvas = document.createElement('canvas');
    for (const longest of [LONGEST, 360, 240]) {
      [canvas.width, canvas.height] = fit(img.naturalWidth || longest, img.naturalHeight || longest, longest);
      const pen = canvas.getContext('2d');
      pen.fillStyle = '#fff'; // see-through parts become white
      pen.fillRect(0, 0, canvas.width, canvas.height);
      pen.drawImage(img, 0, 0, canvas.width, canvas.height);
      for (const quality of [0.85, 0.7]) {
        const text = canvas.toDataURL('image/jpeg', quality);
        if (isPortrait(text)) return text;
      }
    }
    throw new Error('This picture could not be made small enough. Try another one.');
  } finally { URL.revokeObjectURL(url); }
}
