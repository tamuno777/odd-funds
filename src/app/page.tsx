"use client";

// import { useSession, signIn, signOut } from "next-auth/react";
import HeroCarousel from "./components/carousel";
import HowWeWork from "./components/landingpage/howitworks";
import PopularCampaigns from "./components/landingpage/popularcampaings";
import Aboutsection from "./components/landingpage/aboutus";
import Createsection from "./components/landingpage/createsection";
import GallerySection from "./components/landingpage/gallary";
import StatsSection from "./components/countdown/countdown";
import { useEffect } from "react";
import { trackEvent } from "@/lib/mixpanel";

export default function Home() {
  // tracking page view event i.e when users land on the page
  useEffect(() => {
    trackEvent("landing_page_viewed", { page: "/" });
  }, []);
  return (

    <div className="w-full overflow-x-hidden">

      <section className="w-full overflow-hidden shadow-sm">
        <HeroCarousel />
      </section>

      <section className="w-full">
        <Aboutsection />
      </section>

      <section className="w-full">
        <HowWeWork />
      </section>

      <section className="w-full">
        <StatsSection />
      </section>

      <section className="w-full">
        <PopularCampaigns />
      </section>

      <section className="w-full">
        <Createsection />
      </section>

      <section className="w-full">
        <GallerySection />
      </section>

    </div>
  );
}