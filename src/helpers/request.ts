"use client";
import axios, { AxiosRequestConfig, AxiosResponse, AxiosError } from "axios";

const client = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE,
  withCredentials: true,
});

const request = async <T>(config: AxiosRequestConfig) => {
  const onSuccess = (response: AxiosResponse) => response.data as T;
  const onError = (error: AxiosError) => Promise.reject(error);
  return client(config).then(onSuccess).catch(onError);
};

export default request;
