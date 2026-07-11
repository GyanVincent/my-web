import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { SITE } from "@/lib/site";
import type { AdminRole } from "./rbac";

const OWNER_EMAIL = SITE.email.trim().toLowerCase();

async function loadRoles(userId: string): Promise<AdminRole[]> {
  const { data } = await supabase.from("user_roles").select("role").eq("user_id", userId);
  return ((data ?? []) as { role: string }[])
    .map((r) => r.role as AdminRole)
    .filter((r) => r === "admin" || r === "editor" || r === "moderator");
}

export function useAdminRoles() {
  const [roles, setRoles] = useState<AdminRole[] | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (cancelled) return;
      if (!user) {
        setUserId(null);
        setRoles([]);
        return;
      }
      setUserId(user.id);

      let list = await loadRoles(user.id);
      if (cancelled) return;

      // Owner override: the site owner is always treated as admin on the
      // client so the dashboard's edit/delete controls are visible. The
      // matching server-side RLS (is_site_owner) lets the writes persist.
      if (!!user.email && user.email.trim().toLowerCase() === OWNER_EMAIL) {
        if (!list.includes("admin")) list = ["admin", ...list];
      }
      if (cancelled) return;

      setRoles(list);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return { roles, userId, loading: roles === null };
}
