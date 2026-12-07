"use client";
import { useState } from "react";
import { ContentProvider } from "./ContentContext";
import Header from "./Header";
import Hero from "./Hero";
import Benefits from "./Benefits";
import CategoryBento from "./CategoryBento";
import ProductGrid from "./ProductGrid";
import BrochureSection from "./BrochureSection";
import LocationBand from "./LocationBand";
import BottomNav from "./BottomNav";
import Footer from "./Footer";
import About from "./About";
import Careers from "./Careers";
import WhatsAppFab from "./WhatsAppFab";
import Tracker from "./Tracker";
import Feedback from "./Feedback";
import { ListProvider } from "./ListContext";
import ListSheet from "./ListSheet";

export default function Home({ content }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const pickCategory = (id) => {
    setCategory(id);
    setTimeout(() => document.getElementById("firsatlar")?.scrollIntoView({ behavior: "smooth" }), 50);
  };
  return (
    <ContentProvider value={content}>
      <ListProvider>
      <a href="#top" className="sr-only z-50 rounded-full bg-white px-4 py-2 font-bold focus:not-sr-only focus:fixed focus:left-3 focus:top-3">İçeriğe geç</a>
      <Tracker />
      <Header query={query} setQuery={setQuery} />
      <main id="top">
        <Hero />
        <Benefits />
        <CategoryBento onSelect={pickCategory} />
        <ProductGrid query={query} category={category} setCategory={setCategory} />
        <BrochureSection />
        <About />
        <Careers />
        <Feedback />
        <LocationBand />
      </main>
      <Footer />
      <WhatsAppFab />
      <ListSheet />
      <BottomNav />
    </ListProvider>
    </ContentProvider>
  );
}
