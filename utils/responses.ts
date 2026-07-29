export function sendSuccess(res: any, data: any = {}, statusCode: number = 200) {
  res.setHeader('Content-Type', 'application/json');
  return res.status(statusCode).json({
    success: true,
    data,
    ...data
  });
}

export function sendError(res: any, message: string = 'An error occurred', statusCode: number = 400, details?: any) {
  res.setHeader('Content-Type', 'application/json');
  return res.status(statusCode).json({
    success: false,
    message,
    ...(details ? { details } : {})
  });
}
