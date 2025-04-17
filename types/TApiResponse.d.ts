type ApiResponse<T> = {
    statusCode: number;
    success: boolean;
    message: string | null;
    code: number;
    data: T;
  };