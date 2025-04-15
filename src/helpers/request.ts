
import { useAuthStore } from "@/stores/auth-store";
import axios, {
    AxiosRequestConfig,
    AxiosResponse,
    AxiosError,
  } from "axios";
  
  const client = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_BASE,
    headers: {
      Authorization: `Bearer ${useAuthStore.getState().token}`,
    },
    withCredentials: true,
  });
  

  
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
  