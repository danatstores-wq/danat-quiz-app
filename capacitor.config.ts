import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  // Preserve the original Danat Quiz app identity.
  appId: process.env.CAPACITOR_APP_ID || 'com.danat.quiz',
  appName: 'Danat Quiz',
  webDir: 'dist',
  android: {
    allowMixedContent: false
  }
};

export default config;
