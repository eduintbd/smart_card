/**
 * Generates a unique referral ID for an employee
 * Format: EDU-{FIRST_4_LETTERS}-{3_RANDOM_DIGITS}
 */
export function generateReferralId(firstName: string): string {
  const namePart = firstName
    .toUpperCase()
    .replace(/[^A-Z]/g, '')
    .substring(0, 4)
    .padEnd(4, 'X');
  
  const randomPart = Math.floor(Math.random() * 900 + 100).toString(); // 100-999
  
  return `EDU-${namePart}-${randomPart}`;
}

/**
 * Validates a referral ID format
 */
export function isValidReferralId(id: string): boolean {
  return /^EDU-[A-Z]{4}-\d{3}$/.test(id);
}

/**
 * Generates the referral URL for eduintbd.ai/login with tracking parameters
 */
export function generateReferralUrl(referralId: string, source: 'qr' | 'nfc' = 'qr'): string {
  return `https://eduintbdwebsitebackup.lovable.app/login?ref=${encodeURIComponent(referralId)}&source=${source}`;
}

/**
 * Generates the NFC-specific referral URL
 */
export function generateNfcReferralUrl(referralId: string): string {
  return generateReferralUrl(referralId, 'nfc');
}

/**
 * Generates the QR-specific referral URL
 */
export function generateQrReferralUrl(referralId: string): string {
  return generateReferralUrl(referralId, 'qr');
}
