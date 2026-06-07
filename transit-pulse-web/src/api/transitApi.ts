import axios from "axios";
import type { ApiResponse, Bus } from "../types/Bus";

const api = axios.create({
  baseURL: "http://localhost:8080/api/v1",
});

export const getLiveBuses = async (): Promise<Bus[]> => {
  const response =
    await api.get<ApiResponse<Bus[]>>("/buses");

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