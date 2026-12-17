const LETTERS = 'abcdefghijkmnpqrstuvwxyz';

function pickSegment(seed, length, offset) {
  let out = '';
  let state = seed + offset * 7919;
  for (let i = 0; i < length; i += 1) {
    state = (state * 1103515245 + 12345 + i * 31) >>> 0;
    out += LETTERS[state % LETTERS.length];
  }
  return out;
}

export function generateMeetLink(aptId = 'APT-9000') {
  const str = String(aptId || 'APT-9000');
  let seed = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    seed ^= str.charCodeAt(i);
    seed = Math.imul(seed, 16777619) >>> 0;
  }
  const p1 = pickSegment(seed, 3, 1);
  const p2 = pickSegment(seed, 4, 2);
  const p3 = pickSegment(seed, 3, 3);
  return `https://meet.google.com/${p1}-${p2}-${p3}`;
}

export function getAppointmentMeetLink(appointment) {
  if (appointment?.meetLink) return appointment.meetLink;
  return generateMeetLink(appointment?.id || 'APT-9000');
}

export function copyMeetLinkToClipboard(link, onCopied) {
  if (!link) return;
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(link).catch(() => {});
  } else {
    const input = document.createElement('input');
    input.value = link;
    document.body.appendChild(input);
    input.select();
    try {
      document.execCommand('copy');
    } catch {
      // Ignore fallback copy restriction
    }
    document.body.removeChild(input);
  }
  onCopied?.(`Google Meet link copied: ${link}`);
}
