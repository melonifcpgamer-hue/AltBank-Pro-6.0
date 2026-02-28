import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.altbank.pro',
  appName: 'AltBank Pro',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  }
};

export default config;
