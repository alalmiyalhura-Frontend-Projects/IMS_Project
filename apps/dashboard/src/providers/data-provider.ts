import type { DataProvider } from "@refinedev/core";
import { axiosInstance } from "./axios-instance";

const API_URL =
  import.meta.env.VITE_API_URL || "https://ims.areej.aait-d.com/api/v1";

export const dataProvider: DataProvider = {
  getList: async ({ resource, pagination, filters, sorters }) => {
    const url = `${API_URL}/${resource}`;

    const { currentPage: current = 1, pageSize = 10 } = pagination ?? {};

    const query: Record<string, any> = {
      page: current,
      per_page: pageSize,
    };

    // Handle filters
    if (filters) {
      filters.forEach((filter) => {
        if (filter.operator === "eq") {
          query[filter.field] = filter.value;
        } else if (filter.operator === "contains") {
          query[`${filter.field}_like`] = filter.value;
        } else if (filter.operator === "in") {
          query[filter.field] = filter.value;
        }
      });
    }

    // Handle sorters
    if (sorters && sorters.length > 0) {
      query._sort = sorters.map((sorter) => sorter.field).join(",");
      query._order = sorters.map((sorter) => sorter.order).join(",");
    }

    const { data: response, headers } = await axiosInstance.get(url, {
      params: query,
    });

    // Handle both formats: direct array or wrapped in {success, data, meta}
    const data = response.data || response;
    const meta = response.meta || {};
    const total = meta.total || headers["x-total-count"] || data.length;

    return {
      data: data,
      total: parseInt(total, 10),
    };
  },

  getOne: async ({ resource, id }) => {
    const url = `${API_URL}/${resource}/${id}`;

    const { data: response } = await axiosInstance.get(url);

    // Handle both formats: direct object or wrapped in {success, data}
    const data = response.data || response;

    return {
      data: data,
    };
  },

  create: async ({ resource, variables }) => {
    const url = `${API_URL}/${resource}`;

    const { data: response } = await axiosInstance.post(url, variables);

    // Handle both formats: direct object or wrapped in {success, data}
    const data = response.data || response;

    return {
      data: data,
    };
  },

  update: async ({ resource, id, variables }) => {
    const url = `${API_URL}/${resource}/${id}`;

    const { data: response } = await axiosInstance.put(url, variables);

    // Handle both formats: direct object or wrapped in {success, data}
    const data = response.data || response;

    return {
      data: data,
    };
  },

  deleteOne: async ({ resource, id }) => {
    const url = `${API_URL}/${resource}/${id}`;

    const { data: response } = await axiosInstance.delete(url);

    // Handle both formats: direct object or wrapped in {success, data}
    const data = response.data || response;

    return {
      data: data,
    };
  },

  getApiUrl: () => API_URL,

  custom: async ({ url, method, payload, query, headers }) => {
    let requestUrl = `${API_URL}/${url}`;

    if (method === "get") {
      const { data } = await axiosInstance.get(requestUrl, {
        params: query,
        headers,
      });
      return { data };
    } else if (method === "post") {
      const { data } = await axiosInstance.post(requestUrl, payload, {
        headers,
      });
      return { data };
    } else if (method === "put") {
      const { data } = await axiosInstance.put(requestUrl, payload, {
        headers,
      });
      return { data };
    } else if (method === "patch") {
      const { data } = await axiosInstance.patch(requestUrl, payload, {
        headers,
      });
      return { data };
    } else if (method === "delete") {
      const { data } = await axiosInstance.delete(requestUrl, {
        headers,
      });
      return { data };
    }

    throw new Error(`Unsupported method: ${method}`);
  },
};
