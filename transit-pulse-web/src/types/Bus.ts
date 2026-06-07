export interface Bus {
  vehicleId: string;
  latitude: number;
  longitude: number;
  timestamp: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}