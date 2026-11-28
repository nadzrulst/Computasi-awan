import { CLIENT_PROFILE_DEMO } from "@/types";
import { ProfileContent } from "./profile-content";

export default function Page() {
  return <ProfileContent initialProfile={CLIENT_PROFILE_DEMO} />;
}
