import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import PhotoUploadForm from "@/components/photos/upload-form";

export default async function PhotoUploadPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/");
  }

  return <PhotoUploadForm userId={user.id} />;
}
