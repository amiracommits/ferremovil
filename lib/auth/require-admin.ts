import { cache } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";

import { createClient } from "@/lib/supabase/server";

export const requireAdmin = cache(async () => {
  // Supabase Auth consulta el reloj para validar y renovar el JWT. Esta lógica
  // depende de una petición real y no debe ejecutarse durante el prerender.
  await connection();

  const supabase = await createClient();
  const { data: claimsData, error: claimsError } = await supabase.auth.getClaims();
  const userId = claimsData?.claims.sub;

  if (claimsError || !userId) {
    redirect("/login");
  }

  const { data: profile, error: profileError } = await supabase
    .from("user_profiles")
    .select("id, name, role")
    .eq("id", userId)
    .maybeSingle();

  if (profileError || profile?.role !== "admin") {
    redirect("/");
  }

  return {
    id: profile.id,
    name: profile.name,
    role: profile.role,
  };
});
