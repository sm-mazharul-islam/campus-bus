import { busesService, BusesService } from "./buses.service";
import type { UpdateBusLocationDTO, SetBusTrackingStatusDTO, CreateBusDTO, UpdateBusDTO } from "./buses.types";

/**
 * Controller for Bus Fleet & Telemetry endpoints and Server Actions.
 */
export class BusesController {
  constructor(private service: BusesService = busesService) {}

  async getAllBuses() {
    console.log("🎮 [Controller: BusesController] Handling getAllBuses request");
    const result = await this.service.getAllBuses();
    if (!result.success) {
      throw new Error(result.error);
    }
    return result.data;
  }

  async getBusByNumber(busNumber: string) {
    console.log(`🎮 [Controller: BusesController] Handling getBusByNumber('${busNumber}')`);
    const result = await this.service.getBusByNumber(busNumber);
    if (!result.success) return null;
    return result.data;
  }

  async updateLocation(dto: UpdateBusLocationDTO, currentUser?: { role?: string; busNumber?: string | null }) {
    console.log(`🎮 [Controller: BusesController] Handling updateLocation for '${dto.busNumber}'`);
    const result = await this.service.updateLocation(dto, currentUser);
    if (!result.success) {
      return { error: result.error };
    }
    return { success: true, bus: result.data };
  }

  async setTrackingStatus(dto: SetBusTrackingStatusDTO, currentUser?: { role?: string; busNumber?: string | null }) {
    console.log(`🎮 [Controller: BusesController] Handling setTrackingStatus for '${dto.busNumber}'`);
    const result = await this.service.setTrackingStatus(dto, currentUser);
    if (!result.success) {
      return { error: result.error };
    }
    return { success: true, isTracking: dto.isTracking, trackingStatus: result.data.trackingStatus, bus: result.data };
  }

  async createBus(dto: CreateBusDTO) {
    console.log(`🎮 [Controller: BusesController] Handling createBus('${dto.busNumber}')`);
    const result = await this.service.createBus(dto);
    if (!result.success) {
      return { error: result.error };
    }
    return { success: true, bus: result.data };
  }

  async updateBus(busNumber: string, dto: UpdateBusDTO) {
    console.log(`🎮 [Controller: BusesController] Handling updateBus('${busNumber}')`);
    const result = await this.service.updateBus(busNumber, dto);
    if (!result.success) {
      return { error: result.error };
    }
    return { success: true, bus: result.data };
  }

  async assignDriver(busNumber: string, driverId: string | null) {
    console.log(`🎮 [Controller: BusesController] Handling assignDriver('${busNumber}', '${driverId || 'None'}')`);
    const result = await this.service.assignDriver(busNumber, driverId);
    if (!result.success) {
      return { error: result.error };
    }
    return { success: true, bus: result.data };
  }

  async triggerEmergencySos(busNumber: string, issue: string) {
    console.log(`🎮 [Controller: BusesController] Handling triggerEmergencySos('${busNumber}')`);
    const result = await this.service.triggerEmergencySos(busNumber, issue);
    if (!result.success) {
      return { error: result.error };
    }
    return { success: true, ...result.data };
  }

  async withdrawEmergencySos(busNumber: string) {
    console.log(`🎮 [Controller: BusesController] Handling withdrawEmergencySos('${busNumber}')`);
    const result = await this.service.withdrawEmergencySos(busNumber);
    if (!result.success) {
      return { error: result.error };
    }
    return { success: true, ...result.data };
  }

  async deleteBus(busNumber: string) {
    console.log(`🎮 [Controller: BusesController] Handling deleteBus('${busNumber}')`);
    const result = await this.service.deleteBus(busNumber);
    if (!result.success) {
      return { error: result.error };
    }
    return { success: true };
  }
}

export const busesController = new BusesController();
