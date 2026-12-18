import { createServerFn } from "@tanstack/react-start";
import { supabase } from "./client";

export const getCurrentUser = createServerFn({ method: "GET" })
  .handler(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    return user;
  });
