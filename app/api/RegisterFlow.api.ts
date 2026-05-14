import mqtt from "mqtt";
import request, { API_URL } from "./_request";

const MQTT_URL =
  (typeof window !== "undefined"
    ? window.ENV?.MQTT_URL
    : process.env.MQTT_URL) ?? "wss://mqtt.nectia-sercor.click:9001";

export const mqttClient = mqtt.connect(`${MQTT_URL}`, {
  rejectUnauthorized: false,
  clean: true,
  connectTimeout: 4000,
  reconnectPeriod: 1000,
});

mqttClient.on("connect", () => {
  console.log("Connected to MQTT");
  mqttClient.publish("hello", "from front");
});

mqttClient.on("error", (error) => {
  console.log(error);
});

export const useVerifyRut = request({
  method: "GET",
  url: `${API_URL}/users/verify-rut`,
});

export const useGetQRSovo = request({
  method: "GET",
  url: `${API_URL}/users/get-sovos-qr`,
});

export const useVerifyEmail = request({
  method: "GET",
  url: `${API_URL}/users/verify-existent-email`,
});

export const useCreateEnlistment = request({
  method: "POST",
  url: `${API_URL}/users/enlistment`,
});

export const useGetEnlistment = request({
  method: "GET",
  url: `${API_URL}/users/get-enlistment`,
});

export const useFinishEnlistment = request({
  method: "POST",
  url: `${API_URL}/users/finish-enlistment`,
});

export const useGetSovoSession = request({
  method: "GET",
  url: `${API_URL}/users/get-sovos-session`,
});

export const usePostCallback = request({
  method: "POST",
  url: `${API_URL}/users/callback`,
});
