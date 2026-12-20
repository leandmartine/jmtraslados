import JsonLd from "@/components/JsonLd";
import LandingExperience from "@/components/LandingExperience";
import { buildHomeJsonLd } from "@/data/seoConfig";

export default function HomePage() {
  return (
    <>
      <JsonLd data={buildHomeJsonLd()} />
      <LandingExperience />
    </>
  );
}
