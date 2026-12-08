import axios from "axios";
import { apiBaseUrl } from "./api-config";

export function createApiClient() {
  return axios.create({
    baseURL: apiBaseUrl,
    adapter: "fetch",
    timeout: 12_000,
    withCredentials: false,
    withXSRFToken: false,
    headers: { Accept: "application/json" },
    fetchOptions: { cache: "no-store", redirect: "error" },
  });
}
