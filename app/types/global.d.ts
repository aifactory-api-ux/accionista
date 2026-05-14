declare global {
  interface Window {
    ENV: {
      PUBLIC_SECRET_KEY: string;
      API_URL: string;
      MQTT_URL: string;
    };
  }
}

export {};
