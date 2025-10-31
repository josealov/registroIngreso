import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'io.ionic.starter',
  appName: 'Control Ingreso',
  webDir: 'www',
  server: {
    androidScheme: 'https',
    iosScheme: 'https',
    // Para desarrollo local, puedes habilitar cleartext
    cleartext: true
  },
  plugins: {
    CapacitorHttp: {
      enabled: true,
    },
  },
};

export default config;