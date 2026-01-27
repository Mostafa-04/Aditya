import React from "react";
import Navbar from "./navbar";
import Hero from "./home";
import About from "./about";
import Services from "./services";
import Projects from "./projets";
import Contact from "./contacts";
import Footer from "./footer";
import { usePage } from '@inertiajs/react';
export default function Page() {
    const { projets } = usePage().props;
  return (
    <>  
    <Navbar />
    <Hero />
    <About />
    <Services />
    <Projects projets={projets} />
    <Contact />
    <Footer />
    </>
  );
}