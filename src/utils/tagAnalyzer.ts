/**
 * NFC Tag Analyzer Utility
 * Parses and identifies NFC tag specifications
 */

export interface TagSpecification {
  technology: string;
  manufacturer: string;
  capacity: number;
  capacityFormatted: string;
  isWritable: boolean;
  securityLevel: 'none' | 'low' | 'medium' | 'high';
  compatibilityNotes: string;
}

export interface ScanQualityMetrics {
  durationMs: number;
  retryCount: number;
  signalStrength: 'weak' | 'moderate' | 'strong';
  qualityScore: number; // 0-100
}

// Known NFC tag prefixes and their manufacturers/types
const TAG_IDENTIFIERS: Record<string, { manufacturer: string; technology: string; capacity: number }> = {
  // NXP NTAG Series
  '04': { manufacturer: 'NXP', technology: 'NTAG', capacity: 137 }, // NTAG213
  '044': { manufacturer: 'NXP', technology: 'NTAG213', capacity: 144 },
  '045': { manufacturer: 'NXP', technology: 'NTAG215', capacity: 504 },
  '046': { manufacturer: 'NXP', technology: 'NTAG216', capacity: 888 },
  
  // NXP Mifare Series
  '08': { manufacturer: 'NXP', technology: 'Mifare Classic 1K', capacity: 1024 },
  '09': { manufacturer: 'NXP', technology: 'Mifare Classic Mini', capacity: 320 },
  '18': { manufacturer: 'NXP', technology: 'Mifare Classic 4K', capacity: 4096 },
  '88': { manufacturer: 'NXP', technology: 'Mifare Ultralight', capacity: 64 },
  '98': { manufacturer: 'NXP', technology: 'Mifare Ultralight C', capacity: 192 },
  
  // ST Microelectronics
  '02': { manufacturer: 'ST Micro', technology: 'ST25', capacity: 256 },
  
  // Sony
  '01': { manufacturer: 'Sony', technology: 'FeliCa', capacity: 2048 },
  
  // Texas Instruments
  '07': { manufacturer: 'Texas Instruments', technology: 'Tag-it', capacity: 256 },
};

/**
 * Analyze NFC tag from its serial number
 */
export function analyzeTag(serialNumber: string): TagSpecification {
  const cleanSerial = serialNumber.replace(/[:\-\s]/g, '').toUpperCase();
  
  // Try to match by prefix (longest match first)
  let bestMatch = null;
  for (const prefix of Object.keys(TAG_IDENTIFIERS).sort((a, b) => b.length - a.length)) {
    if (cleanSerial.startsWith(prefix)) {
      bestMatch = TAG_IDENTIFIERS[prefix];
      break;
    }
  }

  if (bestMatch) {
    return {
      technology: bestMatch.technology,
      manufacturer: bestMatch.manufacturer,
      capacity: bestMatch.capacity,
      capacityFormatted: formatCapacity(bestMatch.capacity),
      isWritable: true,
      securityLevel: getSecurityLevel(bestMatch.technology),
      compatibilityNotes: getCompatibilityNotes(bestMatch.technology),
    };
  }

  // Default unknown tag
  return {
    technology: 'Unknown',
    manufacturer: 'Unknown',
    capacity: 0,
    capacityFormatted: 'Unknown',
    isWritable: true,
    securityLevel: 'none',
    compatibilityNotes: 'Tag type could not be identified. May have limited compatibility.',
  };
}

/**
 * Format capacity in human-readable form
 */
function formatCapacity(bytes: number): string {
  if (bytes >= 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${bytes} bytes`;
}

/**
 * Get security level based on tag technology
 */
function getSecurityLevel(technology: string): 'none' | 'low' | 'medium' | 'high' {
  if (technology.includes('Ultralight C') || technology.includes('DESFire')) {
    return 'high';
  }
  if (technology.includes('Classic') || technology.includes('FeliCa')) {
    return 'medium';
  }
  if (technology.includes('NTAG')) {
    return 'low';
  }
  return 'none';
}

/**
 * Get compatibility notes for tag type
 */
function getCompatibilityNotes(technology: string): string {
  if (technology.includes('NTAG')) {
    return 'Excellent compatibility with all NFC-enabled smartphones. Recommended for business cards.';
  }
  if (technology.includes('Mifare Classic')) {
    return 'Good compatibility with Android. Limited iOS support due to security restrictions.';
  }
  if (technology.includes('Ultralight')) {
    return 'Good compatibility. Lower capacity but widely supported.';
  }
  if (technology.includes('FeliCa')) {
    return 'Primarily used in Japan. Limited global support.';
  }
  return 'Standard NFC tag with typical compatibility.';
}

/**
 * Calculate scan quality score based on metrics
 */
export function calculateQualityScore(durationMs: number, retryCount: number): ScanQualityMetrics {
  // Base score starts at 100
  let score = 100;
  
  // Deduct for slow scans (>1000ms is considered slow)
  if (durationMs > 1000) {
    score -= Math.min(30, (durationMs - 1000) / 100);
  } else if (durationMs < 300) {
    // Bonus for fast scans
    score = Math.min(100, score + 5);
  }
  
  // Deduct for retries (20 points per retry)
  score -= retryCount * 20;
  
  // Ensure score is within bounds
  score = Math.max(0, Math.min(100, score));
  
  // Determine signal strength
  let signalStrength: 'weak' | 'moderate' | 'strong';
  if (score >= 80) {
    signalStrength = 'strong';
  } else if (score >= 50) {
    signalStrength = 'moderate';
  } else {
    signalStrength = 'weak';
  }

  return {
    durationMs,
    retryCount,
    signalStrength,
    qualityScore: Math.round(score),
  };
}

/**
 * Compare two tags for similarity
 */
export function compareTags(tag1: TagSpecification, tag2: TagSpecification): {
  isSameType: boolean;
  isSameManufacturer: boolean;
  capacityDifference: number;
  recommendation: string;
} {
  const isSameType = tag1.technology === tag2.technology;
  const isSameManufacturer = tag1.manufacturer === tag2.manufacturer;
  const capacityDifference = Math.abs(tag1.capacity - tag2.capacity);

  let recommendation = '';
  if (isSameType && isSameManufacturer) {
    recommendation = 'Tags are identical. Perfect for batch programming.';
  } else if (isSameManufacturer) {
    recommendation = 'Same manufacturer but different types. May have different capabilities.';
  } else {
    recommendation = 'Different tag types. Ensure compatibility before bulk operations.';
  }

  return {
    isSameType,
    isSameManufacturer,
    capacityDifference,
    recommendation,
  };
}

/**
 * Estimate URL capacity for tag
 */
export function estimateUrlCapacity(tag: TagSpecification): {
  maxUrlLength: number;
  canFitUrl: (url: string) => boolean;
} {
  // NDEF record overhead is typically ~10 bytes for URL records
  const overhead = 10;
  const maxUrlLength = Math.max(0, tag.capacity - overhead);

  return {
    maxUrlLength,
    canFitUrl: (url: string) => new TextEncoder().encode(url).length <= maxUrlLength,
  };
}
