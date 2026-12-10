export function respond(body: unknown, status = 200): Response {
  return Response.json(body, { status });
}

export function fail(error: string, status: number): Response {
  return respond({ success: false, error }, status);
}