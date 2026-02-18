import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Service {
    name: string;
    description: string;
    price: bigint;
}
export type Time = bigint;
export interface RepairJob {
    id: bigint;
    customerName: string;
    status: RepairStatus;
    issueDescription: string;
    createdTime: Time;
    phoneModel: string;
    notes: string;
    category: string;
    phoneNumber: string;
    estimatedCost: bigint;
}
export interface CustomerRepairRequest {
    id: bigint;
    status: string;
    name: string;
    createdTime: Time;
    phoneModel: string;
    pickupAddress: string;
    issue: string;
}
export interface BusinessInfo {
    additionalInfo: string;
    ownerName: string;
    businessName: string;
    address: string;
    contactEmail: string;
    services: Array<Service>;
    contactPhone: string;
}
export enum RepairStatus {
    pending = "pending",
    completed = "completed",
    inProgress = "inProgress"
}
export interface backendInterface {
    addRepairJob(customerName: string, phoneNumber: string, phoneModel: string, issueDescription: string, estimatedCost: bigint, notes: string, category: string): Promise<RepairJob>;
    deleteRepairJob(id: bigint): Promise<void>;
    deleteRepairRequest(id: bigint): Promise<void>;
    editRepairJob(id: bigint, customerName: string, phoneNumber: string, phoneModel: string, issueDescription: string, estimatedCost: bigint, notes: string, category: string): Promise<RepairJob>;
    getActiveRepairRequestCount(): Promise<bigint>;
    getAllRepairJobs(): Promise<Array<RepairJob>>;
    getAllRepairRequests(): Promise<Array<CustomerRepairRequest>>;
    getBusinessInfo(): Promise<BusinessInfo>;
    getRepairJob(id: bigint): Promise<RepairJob>;
    getRepairJobsByCost(): Promise<Array<RepairJob>>;
    getRepairJobsByStatus(status: RepairStatus): Promise<Array<RepairJob>>;
    getRepairRequest(id: bigint): Promise<CustomerRepairRequest>;
    getRepairRequestsByStatus(status: string): Promise<Array<CustomerRepairRequest>>;
    isRequestFormAvailable(): Promise<boolean>;
    setBusinessInfo(businessName: string, ownerName: string, contactEmail: string, contactPhone: string, address: string, services: Array<Service>, additionalInfo: string): Promise<BusinessInfo>;
    submitRepairRequest(name: string, phoneModel: string, issue: string, pickupAddress: string): Promise<CustomerRepairRequest>;
    updateAdditionalInfo(additionalInfo: string): Promise<void>;
    updateRepairRequestStatus(id: bigint, status: string): Promise<CustomerRepairRequest>;
    updateRepairStatus(id: bigint, status: RepairStatus): Promise<RepairJob>;
    updateSmallBusinessServices(services: Array<Service>): Promise<void>;
}
