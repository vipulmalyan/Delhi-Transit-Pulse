export type VehicleStatus =
  | "ACTIVE"
  | "IDLE"
  | "LONG_STATIONARY";

export interface Bus {
  vehicleId: string;
  latitude: number;
  longitude: number;
  timestamp: number;
  lastMovementTime: number;
  status: VehicleStatus;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
