import React, { useEffect, useRef, useState } from "react";
import { FaLaptopCode, FaBrain, FaMobileAlt, FaChalkboardTeacher, FaChevronLeft, FaChevronRight } from "react-icons/fa";

const services = [
  {
    icon: <FaLaptopCode />,
    title: "Solutions SaaS",
    description: "Les solutions personnalisables pour répondre aux besoins spécifiques de chaque entreprise.",
    gradient: "from-aditya-primary/20 to-aditya-secondary/10" // Remplacé aditya par des couleurs standards pour le test, remettez vos variables
  },
  {
    icon: <FaBrain />,
    title: "Intelligence Artificielle",
    description: "Les solutions innovantes avec l'intégration de l'intelligence artificielle.",
    gradient: "from-aditya-secondary/20 to-aditya-primary/10"
  },
  {
    icon: <FaMobileAlt />,
    title: "Développement Mobile",
    description: "Développement des applications mobiles cross plateforme avec les dernières technologies.",
    gradient: "from-aditya-primary/20 to-aditya-secondary/10"
  },
  {
    icon: <FaChalkboardTeacher />,
    title: "Formations",
    description: "Les formations professionnelles dans les différents outils de développement.",
    gradient: "from-aditya-secondary/20 to-aditya-primary/10"
  },
];

export default function Services() {
  const cardsRef = useRef([]);
  const [visibleCards, setVisibleCards] = useState([]);
  const [currentSlide, setCurrentSlide] = useState(0);

  // Correction de l'Intersection Observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = parseInt(entry.target.getAttribute("data-index"));
            setVisibleCards((prev) => [...new Set([...prev, index])]);
          }
        });
      },
      { threshold: 0.1 }
    );

    cardsRef.current.forEach((card) => {
      if (card) observer.observe(card);
    });

    return () => observer.disconnect();
  }, []);

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % services.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + services.length) % services.length);

  return (
    <section id="services" className="relative py-16 md:py-24 px-4 overflow-hidden bg-gray-50">
      {/* Background Decor */}

      <div className="relative max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-aditya-primary/10 border border-aditya-primary/20 mb-4">
            <span className="w-2 h-2 bg-aditya-primary rounded-full animate-pulse"></span>
            <span className="text-sm font-bold text-aditya-primary tracking-widest uppercase">Nos Services</span>
          </div>
          <h2 className="text-3xl md:text-5xl font-extrabold text-gray-900 mb-4">
            Solutions <span className="text-aditya-primary">Digitales</span>
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Des solutions innovantes adaptées à vos besoins pour propulser votre activité.
          </p>
        </div>

        {/* --- VERSION DESKTOP (Grille) --- */}
        <div className="hidden md:grid grid-cols-2 lg:grid-cols-4 gap-8">
          {services.map((service, index) => (
            <ServiceCard 
              key={index} 
              service={service} 
              index={index} 
              isVisible={visibleCards.includes(index)}
              refEl={(el) => (cardsRef.current[index] = el)}
            />
          ))}
        </div>

        {/* --- VERSION MOBILE (Carousel) --- */}
        <div className="md:hidden flex flex-col items-center">
          <div className="w-full min-h-[350px] relative">
            {services.map((service, index) => (
              <div
                key={index}
                className={`transition-all duration-500 absolute inset-0 ${
                  index === currentSlide ? "opacity-100 scale-100 z-10" : "opacity-0 scale-95 z-0 pointer-events-none"
                }`}
              >
                <ServiceCard service={service} index={index} isVisible={true} />
              </div>
            ))}
          </div>

          {/* Navigation Mobile */}
          <div className="flex items-center gap-6 mt-8">
            <button onClick={prevSlide} className="p-4 rounded-full bg-white shadow-md text-aditya-primary active:scale-90 transition-transform">
              <FaChevronLeft />
            </button>
            <div className="flex gap-2">
              {services.map((_, i) => (
                <div key={i} className={`h-2 rounded-full transition-all ${i === currentSlide ? "w-6 bg-aditya-primary" : "w-2 bg-gray-300"}`} />
              ))}
            </div>
            <button onClick={nextSlide} className="p-4 rounded-full bg-white shadow-md text-aditya-primary active:scale-90 transition-transform">
              <FaChevronRight />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

// Composant Carte réutilisable pour éviter la duplication de code
const ServiceCard = ({ service, index, isVisible, refEl }) => {
  return (
    <div
      ref={refEl}
      data-index={index}
      className={`relative group bg-white rounded-2xl p-8 shadow-xl border border-gray-100 transition-all duration-700 h-full flex flex-col items-center text-center ${
        isVisible ? "translate-y-0 opacity-100" : "translate-y-10 opacity-0"
      }`}
    >
      <div className={`absolute inset-0 bg-gradient-to-br ${service.gradient} opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl`} />
      
      <div className="relative z-10">
        <div className="w-20 h-20 mb-6 mx-auto rounded-2xl bg-blue-50 flex items-center justify-center text-3xl text-aditya-primary group-hover:bg-aditya-primary group-hover:text-white transition-all duration-500 rotate-3 group-hover:rotate-12 shadow-inner">
          {service.icon}
        </div>
        <h3 className="text-xl font-bold text-gray-800 mb-4 group-hover:text-aditya-primary transition-colors">
          {service.title}
        </h3>
        <p className="text-gray-600 text-sm leading-relaxed">
          {service.description}
        </p>
      </div>
      
      {/* Petits points décoratifs */}
      <div className="absolute top-4 right-4 w-2 h-2 rounded-full bg-blue-200" />
      <div className="absolute bottom-4 left-4 w-2 h-2 rounded-full bg-purple-200" />
    </div>
  );
};