import axios from "axios";
import type { ApiResponse, Bus } from "../types/Bus";
import type { Location } from "../types/location.ts";
import keycloak from "../auth/keycloak";

const api = axios.create({
  baseURL: "http://localhost:8080/api/v1",
});

api.interceptors.request.use(
  async (config) => {

    if (keycloak.authenticated) {

      await keycloak.updateToken(30);

      config.headers.Authorization =
        `Bearer ${keycloak.token}`;
    }

    return config;
  }
);

export default api;

export const getLiveBuses = async (): Promise<Bus[]> => {
  const response =
    await api.get<ApiResponse<Bus[]>>("/buses");

  return response.data.data;
};

export const searchLocation =
  async (
    query: string
  ): Promise<Location[]> => {

    const response =
      await api.get(
        `/location/search?q=${query}`
      );

    return response.data.data;
};

export const getBusByVehicleId =
  async (
    vehicleId: string
  ): Promise<Bus> => {

    const response =
      await api.get<ApiResponse<Bus>>(
        `/buses/${vehicleId}`
      );

    return response.data.data;
};

export const getCurrentUser =
  async () => {

    const response =
      await api.get("/user/me");

    return response.data;
  };
