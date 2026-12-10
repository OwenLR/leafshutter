import { FunctionsHttpError } from "@supabase/supabase-js";

import { supabase } from "./supabase";

type FunctionResponse<T> = { success: true; data: T } | { success: false; error: string };

export async function invokeFunction<T>(name: string, body: object): Promise<T> {
  const { data, error } = await supabase.functions.invoke<FunctionResponse<T>>(name, { body });

  if (error instanceof FunctionsHttpError) throw new Error(await readFunctionError(error));
  if (error) throw error;
  if (!data?.success) throw new Error(data?.error ?? "Request failed");
  return data.data;
}

// The default message is generic; the function's own message is in the response body.
async function readFunctionError(error: FunctionsHttpError): Promise<string> {
  const body = (await error.context.json()) as { error?: string };
  return body.error ?? error.message;
}