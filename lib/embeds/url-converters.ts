import type { TenantPreference } from '@/types/property';

export const TENANT_PREFERENCE_LABELS: Record<TenantPreference, string> = {
  'boys-only': 'Boys Only',
  'girls-only': 'Girls Only',
  'family-only': 'Family Only',
  'students-only': 'Students',
  'working-professionals': 'Working Professionals',
  any: 'Open to All',
};

const DIRECT_VIDEO_EXT_RE = /\.(mp4|mov|webm|m4v|avi|mkv|ogg|ogv|3gp)(\?|#|$)/i;

export interface YouTubeEmbedResult {
  rawUrl: string;
  id: string;
  orientation: 'horizontal' | 'vertical';
  startSeconds: number;
  embedUrl: string;
  thumbnailUrl: string;
  watchUrl: string;
}

export interface YouTubeValidationResult {
  valid: boolean;
  item?: YouTubeEmbedResult;
  error?: string;
}

export interface InstagramEmbedResult {
  valid: boolean;
  embedUrl?: string;
  originalUrl?: string;
  permalink?: string;
  shortcode?: string;
  kind?: 'reel' | 'p' | 'tv';
  orientation?: 'vertical';
  error?: string;
}

/**
 * Allows only safe http(s), data:image/, or relative photo paths.
 */
export function sanitizePhotoUrl(raw: string | undefined | null): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/^(https?:\/\/|data:image\/|\/|\.\/|\.\.\/)/i.test(trimmed)) return trimmed;
  return null;
}

/**
 * Parses YouTube timestamp strings (numeric seconds or "1h2m3s") into integer seconds.
 */
export function parseStartSeconds(value: string | null | undefined): number {
  if (!value) return 0;
  const trimmed = value.trim();
  if (/^\d+$/.test(trimmed)) return parseInt(trimmed, 10);
  const match = trimmed.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/i);
  if (!match) return 0;
  return (
    parseInt(match[1] || '0', 10) * 3600 +
    parseInt(match[2] || '0', 10) * 60 +
    parseInt(match[3] || '0', 10)
  );
}

/**
 * Converts standard YouTube URLs (youtu.be/, /watch?v=, /embed/, /live/, /shorts/)
 * into privacy-enhanced youtube-nocookie embeds with auto orientation detection and start timestamp.
 */
export function parseYouTubeUrl(rawInput: string | undefined | null): YouTubeEmbedResult | null {
  if (typeof rawInput !== 'string') return null;
  const trimmed = rawInput.trim();
  if (!trimmed || DIRECT_VIDEO_EXT_RE.test(trimmed)) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed.startsWith('http://') || trimmed.startsWith('https://') ? trimmed : `https://${trimmed}`);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;

  const host = parsed.hostname.toLowerCase();
  const isYT =
    host === 'youtu.be' ||
    /(^|\.)youtube\.com$/.test(host) ||
    /(^|\.)youtube-nocookie\.com$/.test(host);
  if (!isYT) return null;

  let id = '';
  let isShort = false;

  if (host === 'youtu.be') {
    id = parsed.pathname.split('/').filter(Boolean)[0] || '';
  } else {
    const parts = parsed.pathname.split('/').filter(Boolean);
    if (parts[0] === 'watch') id = parsed.searchParams.get('v') || '';
    else if (parts[0] === 'shorts' && parts[1]) {
      id = parts[1];
      isShort = true;
    } else if ((parts[0] === 'embed' || parts[0] === 'live') && parts[1]) {
      id = parts[1];
    }
  }

  if (!/^[A-Za-z0-9_-]{11}$/.test(id)) return null;

  const startSeconds = parseStartSeconds(parsed.searchParams.get('t') || parsed.searchParams.get('start'));
  const params = new URLSearchParams({ rel: '0', autoplay: '1' });
  if (startSeconds > 0) params.set('start', String(startSeconds));

  const watchUrl = isShort
    ? `https://www.youtube.com/shorts/${id}${startSeconds > 0 ? `?t=${startSeconds}` : ''}`
    : `https://www.youtube.com/watch?v=${id}${startSeconds > 0 ? `&t=${startSeconds}` : ''}`;

  return {
    rawUrl: trimmed,
    id,
    orientation: isShort ? 'vertical' : 'horizontal',
    startSeconds,
    embedUrl: `https://www.youtube-nocookie.com/embed/${id}?${params.toString()}`,
    thumbnailUrl: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    watchUrl,
  };
}

/**
 * Validated wrapper around parseYouTubeUrl for listing intake form errors.
 */
export function toYouTubeEmbedUrl(rawInput: string | undefined | null): YouTubeValidationResult {
  const trimmed = (rawInput ?? '').trim();
  if (!trimmed) {
    return { valid: false, error: 'Enter a YouTube video or Shorts URL.' };
  }
  if (DIRECT_VIDEO_EXT_RE.test(trimmed)) {
    return {
      valid: false,
      error: 'Direct video files (.mp4, .mov, .webm, etc.) are not allowed. Paste a YouTube or Instagram link instead.',
    };
  }
  const item = parseYouTubeUrl(trimmed);
  if (!item) {
    return {
      valid: false,
      error: 'Enter a valid YouTube link (watch?v=, youtu.be/, /shorts/, /live/, or /embed/) with an 11-character video ID.',
    };
  }
  return { valid: true, item };
}

/**
 * Converts standard Instagram Reel / Post / TV URLs (including optional /username/ prefix)
 * into safe /embed/ URLs. Explicitly rejects /stories/, profiles, and direct video files.
 */
export function toInstagramEmbedUrl(rawInput: string | undefined | null): InstagramEmbedResult {
  const trimmed = (rawInput ?? '').trim();
  if (!trimmed) {
    return { valid: false, error: 'Enter an Instagram reel, post, or TV URL.' };
  }

  if (DIRECT_VIDEO_EXT_RE.test(trimmed)) {
    return {
      valid: false,
      error:
        'Direct video files (.mp4, .mov, .webm, etc.) are not allowed. Paste an Instagram reel or post link instead.',
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed.startsWith('http://') || trimmed.startsWith('https://') ? trimmed : `https://${trimmed}`);
  } catch {
    return {
      valid: false,
      error: 'Please enter a valid Instagram URL (for example, https://www.instagram.com/reel/...).',
    };
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return { valid: false, error: 'Only http(s) Instagram links are supported.' };
  }

  const host = parsed.hostname.toLowerCase();
  if (!/(^|\.)instagram\.com$/.test(host)) {
    return {
      valid: false,
      error: 'Only Instagram links (instagram.com/reel/, /reels/, /p/, or /tv/) are supported. Direct video uploads are disabled.',
    };
  }

  if (/^\/stories\//i.test(parsed.pathname)) {
    return {
      valid: false,
      error: 'Instagram Stories cannot be embedded. Paste a /reel/, /p/, or /tv/ link instead.',
    };
  }

  // Matches /reel/CODE, /reels/CODE, /p/CODE, /tv/CODE with optional /username/ prefix and optional trailing /embed/
  const match = parsed.pathname.match(/^\/(?:[^/]+\/)?(reel|reels|p|tv)\/([A-Za-z0-9_-]+)(?:\/embed)?\/?$/i);
  if (!match) {
    return {
      valid: false,
      error: 'Could not find a reel or post ID. Use a URL like https://www.instagram.com/reel/SHORTCODE/ (Stories and profile links are not supported).',
    };
  }

  const rawKind = match[1].toLowerCase();
  const kind: 'reel' | 'p' | 'tv' = rawKind === 'reels' ? 'reel' : (rawKind as 'reel' | 'p' | 'tv');
  const shortcode = match[2];
  const canonicalPath = `/${kind}/${shortcode}/`;
  const permalink = `https://www.instagram.com${canonicalPath}`;

  return {
    valid: true,
    kind,
    shortcode,
    orientation: 'vertical',
    originalUrl: permalink,
    permalink,
    embedUrl: `${permalink}embed/`,
  };
}

export interface GoogleMapsEmbedResult {
  embedUrl: string;
  openUrl: string;
  isValidInput: boolean;
  isShortLinkFallback: boolean;
  source: 'iframe-src' | 'coords' | 'query' | 'short-link-fallback' | 'locality-fallback';
}

/**
 * Converts standard Google Maps URLs (place, search, @lat,lng, ?q=, embed iframe HTML)
 * into an iframe-safe Google Maps embed URL with locality fallback for short links.
 */
export function toGoogleMapsEmbedUrl(
  rawInput: string | undefined | null,
  fallbackLocality: string
): GoogleMapsEmbedResult {
  const safeFallbackQuery = encodeURIComponent(fallbackLocality.trim() || 'Gujarat, India');
  const fallbackEmbed = `https://maps.google.com/maps?q=${safeFallbackQuery}&t=&z=14&ie=UTF8&iwloc=&output=embed`;
  const fallbackOpen = `https://www.google.com/maps/search/?api=1&query=${safeFallbackQuery}`;

  let cleaned = (rawInput ?? '').trim();
  if (!cleaned) {
    return {
      embedUrl: fallbackEmbed,
      openUrl: fallbackOpen,
      isValidInput: false,
      isShortLinkFallback: false,
      source: 'locality-fallback',
    };
  }

  // If user pasted a full <iframe src="..."> snippet, extract its src attribute safely
  const srcMatch = cleaned.match(/src=["']([^"']+)["']/i);
  if (srcMatch?.[1]) {
    cleaned = srcMatch[1].trim();
  }

  let parsed: URL;
  try {
    parsed = new URL(cleaned.startsWith('http://') || cleaned.startsWith('https://') ? cleaned : `https://${cleaned}`);
  } catch {
    const encoded = encodeURIComponent(cleaned);
    return {
      embedUrl: `https://maps.google.com/maps?q=${encoded}&t=&z=14&ie=UTF8&iwloc=&output=embed`,
      openUrl: `https://www.google.com/maps/search/?api=1&query=${encoded}`,
      isValidInput: false,
      isShortLinkFallback: false,
      source: 'query',
    };
  }

  const host = parsed.hostname.toLowerCase();
  const isMapsHost =
    host === 'maps.google.com' ||
    host === 'www.google.com' ||
    host === 'google.com' ||
    host === 'www.google.co.in' ||
    host === 'google.co.in' ||
    host === 'maps.app.goo.gl' ||
    host === 'goo.gl';

  if (!isMapsHost) {
    return {
      embedUrl: fallbackEmbed,
      openUrl: fallbackOpen,
      isValidInput: false,
      isShortLinkFallback: false,
      source: 'locality-fallback',
    };
  }

  // Already a valid Google Maps embed URL
  if (parsed.pathname.includes('/maps/embed') || parsed.searchParams.get('output') === 'embed') {
    return {
      embedUrl: parsed.toString(),
      openUrl: parsed.toString().replace(/([?&])output=embed(&|$)/, '$1'),
      isValidInput: true,
      isShortLinkFallback: false,
      source: 'iframe-src',
    };
  }

  // Shortened links (maps.app.goo.gl / goo.gl/maps) cannot be resolved client-side due to CORS
  if (host === 'maps.app.goo.gl' || (host === 'goo.gl' && parsed.pathname.startsWith('/maps'))) {
    return {
      embedUrl: fallbackEmbed,
      openUrl: parsed.toString(),
      isValidInput: true,
      isShortLinkFallback: true,
      source: 'short-link-fallback',
    };
  }

  // Look for explicit coordinates in @lat,lng path segment
  const atCoords = parsed.pathname.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
  if (atCoords) {
    const q = encodeURIComponent(`${atCoords[1]},${atCoords[2]}`);
    return {
      embedUrl: `https://maps.google.com/maps?q=${q}&t=&z=15&ie=UTF8&iwloc=&output=embed`,
      openUrl: parsed.toString(),
      isValidInput: true,
      isShortLinkFallback: false,
      source: 'coords',
    };
  }

  // Look for ?q= / ?query= / ?destination= / ?ll=
  const qParam =
    parsed.searchParams.get('q') ??
    parsed.searchParams.get('query') ??
    parsed.searchParams.get('destination') ??
    parsed.searchParams.get('ll');
  if (qParam) {
    const encoded = encodeURIComponent(qParam);
    return {
      embedUrl: `https://maps.google.com/maps?q=${encoded}&t=&z=15&ie=UTF8&iwloc=&output=embed`,
      openUrl: parsed.toString(),
      isValidInput: true,
      isShortLinkFallback: false,
      source: 'query',
    };
  }

  // Look for /maps/place/<Place Name>
  const placeMatch = parsed.pathname.match(/\/maps\/place\/([^/]+)/i);
  if (placeMatch?.[1]) {
    const placeName = decodeURIComponent(placeMatch[1].replace(/\+/g, ' '));
    const encoded = encodeURIComponent(placeName);
    return {
      embedUrl: `https://maps.google.com/maps?q=${encoded}&t=&z=15&ie=UTF8&iwloc=&output=embed`,
      openUrl: parsed.toString(),
      isValidInput: true,
      isShortLinkFallback: false,
      source: 'query',
    };
  }

  return {
    embedUrl: fallbackEmbed,
    openUrl: parsed.toString(),
    isValidInput: true,
    isShortLinkFallback: false,
    source: 'locality-fallback',
  };
}

/**
 * Formats an ISO date string into a human-friendly relative label anchored to a reference date.
 */
export function formatRelativeUploadDate(
  isoDate: string | undefined | null,
  referenceDateIso = '2026-12-31'
): string {
  if (!isoDate) return 'Recently';
  const target = new Date(`${isoDate.slice(0, 10)}T00:00:00Z`);
  const ref = new Date(`${referenceDateIso.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(target.getTime()) || Number.isNaN(ref.getTime())) {
    return isoDate;
  }
  const diffDays = Math.round((ref.getTime() - target.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays <= 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;
  if (diffDays < 14) return '1w ago';
  if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`;
  const months = Math.floor(diffDays / 30);
  return months === 1 ? '1mo ago' : `${months}mo ago`;
}
