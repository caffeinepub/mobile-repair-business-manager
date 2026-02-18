import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { RepairJob, RepairStatus, BusinessInfo, Service, CustomerRepairRequest } from '../backend';

export function useGetAllRepairJobs() {
  const { actor, isFetching } = useActor();

  return useQuery<RepairJob[]>({
    queryKey: ['repairJobs'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllRepairJobs();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetRepairJobsByStatus(status: RepairStatus) {
  const { actor, isFetching } = useActor();

  return useQuery<RepairJob[]>({
    queryKey: ['repairJobs', status],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getRepairJobsByStatus(status);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddRepairJob() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      customerName: string;
      phoneNumber: string;
      phoneModel: string;
      issueDescription: string;
      estimatedCost: bigint;
      notes: string;
      category: string;
    }) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.addRepairJob(
        data.customerName,
        data.phoneNumber,
        data.phoneModel,
        data.issueDescription,
        data.estimatedCost,
        data.notes,
        data.category
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['repairJobs'] });
    },
  });
}

export function useEditRepairJob() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      id: bigint;
      customerName: string;
      phoneNumber: string;
      phoneModel: string;
      issueDescription: string;
      estimatedCost: bigint;
      notes: string;
      category: string;
    }) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.editRepairJob(
        data.id,
        data.customerName,
        data.phoneNumber,
        data.phoneModel,
        data.issueDescription,
        data.estimatedCost,
        data.notes,
        data.category
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['repairJobs'] });
    },
  });
}

export function useDeleteRepairJob() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.deleteRepairJob(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['repairJobs'] });
    },
  });
}

export function useUpdateRepairStatus() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { id: bigint; status: RepairStatus }) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.updateRepairStatus(data.id, data.status);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['repairJobs'] });
    },
  });
}

export function useGetBusinessInfo() {
  const { actor, isFetching } = useActor();

  return useQuery<BusinessInfo | null>({
    queryKey: ['businessInfo'],
    queryFn: async () => {
      if (!actor) return null;
      try {
        return await actor.getBusinessInfo();
      } catch (error) {
        return null;
      }
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSetBusinessInfo() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      businessName: string;
      ownerName: string;
      contactEmail: string;
      contactPhone: string;
      address: string;
      services: Service[];
      additionalInfo: string;
    }) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.setBusinessInfo(
        data.businessName,
        data.ownerName,
        data.contactEmail,
        data.contactPhone,
        data.address,
        data.services,
        data.additionalInfo
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['businessInfo'] });
    },
  });
}

export function useUpdateSmallBusinessServices() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (services: Service[]) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.updateSmallBusinessServices(services);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['businessInfo'] });
    },
  });
}

// Customer Repair Request Hooks

export function useGetAllRepairRequests() {
  const { actor, isFetching } = useActor();

  return useQuery<CustomerRepairRequest[]>({
    queryKey: ['repairRequests'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllRepairRequests();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetRepairRequestsByStatus(status: string) {
  const { actor, isFetching } = useActor();

  return useQuery<CustomerRepairRequest[]>({
    queryKey: ['repairRequests', status],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getRepairRequestsByStatus(status);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetActiveRepairRequestCount() {
  const { actor, isFetching } = useActor();

  return useQuery<bigint>({
    queryKey: ['activeRepairRequestCount'],
    queryFn: async () => {
      if (!actor) return BigInt(0);
      return actor.getActiveRepairRequestCount();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useIsRequestFormAvailable() {
  const { actor, isFetching } = useActor();

  return useQuery<boolean>({
    queryKey: ['requestFormAvailable'],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isRequestFormAvailable();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSubmitRepairRequest() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      name: string;
      phoneModel: string;
      issue: string;
      pickupAddress: string;
    }) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.submitRepairRequest(
        data.name,
        data.phoneModel,
        data.issue,
        data.pickupAddress
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['repairRequests'] });
      queryClient.invalidateQueries({ queryKey: ['activeRepairRequestCount'] });
      queryClient.invalidateQueries({ queryKey: ['requestFormAvailable'] });
    },
  });
}

export function useUpdateRepairRequestStatus() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { id: bigint; status: string }) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.updateRepairRequestStatus(data.id, data.status);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['repairRequests'] });
      queryClient.invalidateQueries({ queryKey: ['activeRepairRequestCount'] });
      queryClient.invalidateQueries({ queryKey: ['requestFormAvailable'] });
    },
  });
}

export function useDeleteRepairRequest() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.deleteRepairRequest(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['repairRequests'] });
      queryClient.invalidateQueries({ queryKey: ['activeRepairRequestCount'] });
      queryClient.invalidateQueries({ queryKey: ['requestFormAvailable'] });
    },
  });
}
