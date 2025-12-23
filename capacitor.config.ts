import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.lovable.22072deb9dd34559ad6229fe1304cc95',
  appName: 'easy-nfc-cards',
  webDir: 'dist',
  server: {
    url: 'https://22072deb-9dd3-4559-ad62-29fe1304cc95.lovableproject.com?forceHideBadge=true',
    cleartext: true
  }
};

export default config;
