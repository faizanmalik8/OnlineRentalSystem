import { supabase } from "@/lib/supabase";
import ClientSettings from "./ClientSettings";

export default async function SettingsPage() {
  const { data, error } = await supabase
    .from("settings")
    .select("*")
    .single();

  return <ClientSettings initialSettings={data || {}} />;
}
