import type { AuditLogProvider } from "@refinedev/core";
import { axiosInstance } from "./axios-instance";
import { AUDIT_ENDPOINTS } from "@/constants/api.constant";

export const auditLogProvider: AuditLogProvider = {
  create: async (params) => {
    try {
      const { resource, action, data, previousData, meta, author } = params;

      await axiosInstance.post(AUDIT_ENDPOINTS.CREATE, {
        resource,
        action,
        data,
        previous_data: previousData,
        meta,
        author: author || {},
        timestamp: new Date().toISOString(),
      });

      return params;
    } catch (error: Error | any) {
      console.error("Error creating audit log:", error);
      throw error;
    }
  },

  get: async ({ resource, action, meta, author }) => {
    try {
      const params: Record<string, any> = {};

      if (resource) params.resource = resource;
      if (action) params.action = action;
      if (author?.name) params.author = author.name;
      if (meta?.id) params.resource_id = meta.id;

      const response = await axiosInstance.get(AUDIT_ENDPOINTS.LIST, { params });

      return {
        data: response.data,
      };
    } catch (error: Error | any) {
      console.error("Error fetching audit logs:", error);
      return { data: [] };
    }
  },

  update: async (params) => {
    try {
      const { id, name } = params;

      await axiosInstance.put(`/audit-logs/${id}`, {
        name,
      });

      return params;
    } catch (error: Error | any) {
      console.error("Error updating audit log:", error);
      throw error;
    }
  },
};
