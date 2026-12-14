import { Hero } from "@/components/Hero";
import { DateBlock } from "@/components/DateBlock";
import { HowWeGoRed } from "@/components/HowWeGoRed";
import { Lineup } from "@/components/Lineup";
import { ProductShowcase } from "@/components/ProductShowcase";
import { NoodleCollage } from "@/components/NoodleCollage";
import { BigBanner } from "@/components/BigBanner";
import { Footer } from "@/components/Footer";
import { ScrollUI } from "@/components/ScrollUI";
import { Nav } from "@/components/Nav";

export default function Home() {
  return (
    <>
      <Nav />
      <ScrollUI />
      <main>
        <Hero />
        <DateBlock />
        <HowWeGoRed />
        <Lineup />
        <ProductShowcase />
        <NoodleCollage />
        <BigBanner />
      </main>
      <Footer />
    </>
  );
}
