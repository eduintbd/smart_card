/**
 * Device Fingerprinting Utility
 * Captures detailed device information for analytics
 */

export interface DeviceFingerprint {
  browserName: string;
  browserVersion: string;
  osName: string;
  osVersion: string;
  deviceLanguage: string;
  screenWidth: number;
  screenHeight: number;
  devicePixelRatio: number;
  timezone: string;
  touchSupport: boolean;
  cookiesEnabled: boolean;
  doNotTrack: boolean;
  platform: string;
  userAgent: string;
}

export interface LocationData {
  latitude: number;
  longitude: number;
  accuracy: number;
}

/**
 * Parse browser name and version from user agent
 */
function parseBrowser(userAgent: string): { name: string; version: string } {
  const browsers = [
    { name: 'Edge', regex: /Edg(?:e|A|iOS)?\/(\d+(?:\.\d+)*)/ },
    { name: 'Chrome', regex: /Chrome\/(\d+(?:\.\d+)*)/ },
    { name: 'Firefox', regex: /Firefox\/(\d+(?:\.\d+)*)/ },
    { name: 'Safari', regex: /Version\/(\d+(?:\.\d+)*).*Safari/ },
    { name: 'Opera', regex: /OPR\/(\d+(?:\.\d+)*)/ },
    { name: 'Samsung Browser', regex: /SamsungBrowser\/(\d+(?:\.\d+)*)/ },
    { name: 'UC Browser', regex: /UCBrowser\/(\d+(?:\.\d+)*)/ },
    { name: 'Internet Explorer', regex: /MSIE (\d+(?:\.\d+)*)|Trident.*rv:(\d+(?:\.\d+)*)/ },
  ];

  for (const browser of browsers) {
    const match = userAgent.match(browser.regex);
    if (match) {
      return { name: browser.name, version: match[1] || match[2] || 'Unknown' };
    }
  }

  return { name: 'Unknown', version: 'Unknown' };
}

/**
 * Parse OS name and version from user agent
 */
function parseOS(userAgent: string): { name: string; version: string } {
  const osPatterns = [
    { name: 'iOS', regex: /iPhone|iPad|iPod/, versionRegex: /OS (\d+(?:_\d+)*)/ },
    { name: 'Android', regex: /Android/, versionRegex: /Android (\d+(?:\.\d+)*)/ },
    { name: 'Windows', regex: /Windows/, versionRegex: /Windows NT (\d+(?:\.\d+)*)/ },
    { name: 'macOS', regex: /Mac OS X|macOS/, versionRegex: /Mac OS X (\d+(?:[._]\d+)*)/ },
    { name: 'Linux', regex: /Linux/, versionRegex: null },
    { name: 'Chrome OS', regex: /CrOS/, versionRegex: null },
  ];

  for (const os of osPatterns) {
    if (os.regex.test(userAgent)) {
      let version = 'Unknown';
      if (os.versionRegex) {
        const match = userAgent.match(os.versionRegex);
        if (match) {
          version = match[1].replace(/_/g, '.');
        }
      }
      return { name: os.name, version };
    }
  }

  return { name: 'Unknown', version: 'Unknown' };
}

/**
 * Get comprehensive device fingerprint
 */
export function getDeviceFingerprint(): DeviceFingerprint {
  const userAgent = navigator.userAgent;
  const browser = parseBrowser(userAgent);
  const os = parseOS(userAgent);

  return {
    browserName: browser.name,
    browserVersion: browser.version,
    osName: os.name,
    osVersion: os.version,
    deviceLanguage: navigator.language || 'Unknown',
    screenWidth: window.screen.width,
    screenHeight: window.screen.height,
    devicePixelRatio: window.devicePixelRatio || 1,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    touchSupport: 'ontouchstart' in window || navigator.maxTouchPoints > 0,
    cookiesEnabled: navigator.cookieEnabled,
    doNotTrack: navigator.doNotTrack === '1',
    platform: navigator.platform || 'Unknown',
    userAgent,
  };
}

/**
 * Get device location with permission
 */
export function getDeviceLocation(): Promise<LocationData | null> {
  return new Promise((resolve) => {
    if (!('geolocation' in navigator)) {
      resolve(null);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
        });
      },
      () => {
        resolve(null);
      },
      {
        enableHighAccuracy: false,
        timeout: 5000,
        maximumAge: 300000, // 5 minutes cache
      }
    );
  });
}

/**
 * Anonymize IP address by removing last octet
 * This function expects the IP to be passed from an edge function
 */
export function anonymizeIp(ip: string): string {
  if (!ip) return '';
  
  // IPv4
  if (ip.includes('.')) {
    const parts = ip.split('.');
    if (parts.length === 4) {
      return `${parts[0]}.${parts[1]}.${parts[2]}.0`;
    }
  }
  
  // IPv6 - truncate to first 4 segments
  if (ip.includes(':')) {
    const parts = ip.split(':');
    if (parts.length >= 4) {
      return `${parts.slice(0, 4).join(':')}::`;
    }
  }
  
  return ip;
}

/**
 * Generate a simple device ID for offline queue tracking
 */
export function generateDeviceId(): string {
  const stored = localStorage.getItem('device_id');
  if (stored) return stored;
  
  const id = `dev_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
  localStorage.setItem('device_id', id);
  return id;
}
