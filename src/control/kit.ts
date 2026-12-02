// Google Meet ISO's additions to the shared UI kit: the ZoomISO v3 icons and pictures kept in static/re-assets.
// Everything else comes from @neriftafu/app-core, so import from here and get both.
import { addImageIcons, ICONS } from '@neriftafu/app-core/ui/kit';

export * from '@neriftafu/app-core/ui/kit';

export const RE_ASSET_BASE = 're-assets';
export const RE_ICON_FILES: Record<string, string> = {
  audio: 'audio.svg',
  'camera.outline': 'camera.outline.svg',
  'camera.slash.outline': 'camera.slash.outline.svg',
  'chat.outline': 'chat.outline.svg',
  'mic.outline': 'mic.outline.svg',
  'mic.slash.outline': 'mic.slash.outline.svg',
  osc: 'osc.svg',
  'slash.commands': 'slash.commands.svg',
  'speaker.outline': 'speaker.outline.svg',
  'headset.fill': 'headset.fill@2x.png',
  'profile.small.fill': 'profile.small.fill@2x.png',
  'record.large.fill': 'record.large.fill@2x.png',
  'screenshare.fill': 'screenshare.fill@2x.png',
  'speaker.fill': 'speaker.fill@2x.png',
  'spotlight.fill': 'spotlight.fill@2x.png',
  'events.fill': 'zoom.events.fill@2x.png',
  'video.fill': 'zoom.video.fill@2x.png',
};
/** Full-colour RE images (use as <img src>): test card, watermark, placeholders, frame guide. */
export const RE_IMAGES = {
  testcard: `${RE_ASSET_BASE}/images/testcard.png`,
  colourbars: `${RE_ASSET_BASE}/images/colourbars.png`,
  watermark: `${RE_ASSET_BASE}/images/watermark.png`,
  profilePlaceholder: `${RE_ASSET_BASE}/images/profile-placeholder.png`,
  videoLoss: `${RE_ASSET_BASE}/images/video-loss.png`,
  frameGuide: `${RE_ASSET_BASE}/images/frame-guide.png`,
} as const;

export function reIconUrl(name: string): string | null {
  const f = RE_ICON_FILES[name];
  return f ? `${RE_ASSET_BASE}/icons/${f}` : null;
}

// The 'osc' key was a hand-drawn glyph; the RE asset replaces it (the old one stays as 'oscGlyph').
ICONS.oscGlyph = ICONS.osc;
addImageIcons(Object.fromEntries(Object.keys(RE_ICON_FILES).map((name) => [name, reIconUrl(name)!])));
