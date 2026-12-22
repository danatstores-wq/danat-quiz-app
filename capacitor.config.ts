import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  // Keep the arcade build separate from the original Danat Quiz installation.
  appId: process.env.CAPACITOR_APP_ID || 'com.danat.quiz.arcade',
  appName: 'Danat Quiz Arcade',
  webDir: 'dist',
  android: {
    allowMixedContent: false
  }
};

export default config;
