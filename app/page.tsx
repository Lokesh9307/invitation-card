import { ReceptionExperience } from "@/components/invitation/reception/ReceptionExperience";
import { receptionConfig } from "@/config/reception.config";

export default function HomePage() {
  return <ReceptionExperience config={receptionConfig} />;
}
