import { useAuthStore } from "@/stores/auth-store";
import axios, { AxiosRequestConfig, AxiosResponse, AxiosError } from "axios";

const client = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE,
  withCredentials: true,
});

// ✅ Set the token dynamically through an interceptor
client.interceptors.request.use((config)=> {
    const token = useAuthStore.getState().token;

    if (token && config.headers) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);
const request = async <T>(config: AxiosRequestConfig): Promise<T> => {
  try {
    const response: AxiosResponse<T> = await client(config);
    return response.data;
  } catch (error) {
    // You can customize global error handling here
    const err = error as AxiosError;
    console.error("API Error:", err.message);
    throw err;
  }
};

export default request;
