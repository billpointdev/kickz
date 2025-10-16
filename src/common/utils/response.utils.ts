export const buildResponse = (
  success: boolean,
  data: any,
  message: string | null,
  statusCode?: number,
) => {
  return {
    success,
    data,
    message,
    statusCode: statusCode ?? (success ? 200 : 500),
  };
};
