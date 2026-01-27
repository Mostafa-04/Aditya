import React, { useEffect, useState } from "react";

export default function Hero() {
  const [isVisible, setIsVisible] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    setIsVisible(true);

    const handleMouseMove = (e) => {
      setMousePosition({
        x: (e.clientX / window.innerWidth - 0.5) * 20,
        y: (e.clientY / window.innerHeight - 0.5) * 20,
      });
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <section id="accueil" className="relative min-h-screen flex flex-col-reverse md:flex-row items-center justify-between px-6 sm:px-8 lg:px-20 bg-gradient-to-br from-aditya-light via-white to-aditya-light/50 overflow-hidden ">

      {/* Background Orbs */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-gradient-to-r from-aditya-primary/10 to-aditya-secondary/10 rounded-full blur-3xl animate-pulse-slow"></div>
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-gradient-to-l from-aditya-primary/5 to-aditya-secondary/5 rounded-full blur-3xl animate-float"></div>
      </div>

      {/* Texte + CTA */}
      <div className="flex-1 z-10 text-center md:text-left space-y-8 md:space-y-10 mt-12 md:mt-0 px-4 lg:px-0">
        {/* Badge */}
        <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-aditya-primary/10 to-aditya-secondary/10 backdrop-blur-sm border border-aditya-primary/20 transform transition-all duration-1000 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
          <span className="w-2 h-2 bg-gradient-to-r from-aditya-primary to-aditya-secondary rounded-full animate-pulse"></span>
          <span className="text-sm font-medium text-aditya-primary tracking-wider">SOLUTIONS INNOVANTES</span>
        </div>

        {/* Titre */}
        <h1 className={`text-4xl sm:text-5xl lg:text6xl xl:text-7xl font-bold leading-tight transform transition-all duration-1000 delay-200 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
          <span className="bg-gradient-to-r from-aditya-primary via-aditya-secondary to-aditya-primary bg-clip-text text-transparent bg-size-200 animate-gradient">
            Développement SaaS
          </span>
          <br />
          <span className="text-gray-900 mt-2 block">
            & Intelligence <span className="relative inline-block">
              Artificielle
              <span className="absolute -bottom-2 left-0 w-full h-1 bg-gradient-to-r from-aditya-primary to-aditya-secondary rounded-full"></span>
            </span>
          </span>
        </h1>


        {/* CTA Buttons */}
        <div className={`flex flex-col sm:flex-row gap-4 md:gap-6 transform transition-all duration-1000 delay-600 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
          <a href="#--propos" className="group px-8 py-4 rounded-xl text-lg font-semibold border-2 border-aditya-primary/30 hover:border-aditya-primary text-aditya-secondary hover:text-aditya-primary transition-all duration-500 hover:shadow-lg">
            Voir la Démo
          </a>
        </div>

      </div>

      {/* Hero Image 3D */}
      <div className="flex-1 z-10 flex justify-center md:justify-end perspective-1000">
        <div
          className="relative w-full max-w-lg lg:max-w-2xl transform transition-transform duration-100"
          style={{
            transform: `perspective(1000px) rotateY(${mousePosition.x}deg) rotateX(${-mousePosition.y}deg)`,
          }}
        >
          <div className="relative bg-gradient-to-br from-white to-gray-50 rounded-2xl p-8 shadow-2xl shadow-aditya-primary/20 border border-white/20 backdrop-blur-sm overflow-hidden group">
            <img
              src="/hero.png"
              alt="Interface SaaS moderne avec IA"
              className="w-full h-auto transform transition-all duration-700 hover:scale-105"
            />
            {/* Floating elements */}
            <div className="absolute -top-4 -right-4 w-20 h-20 bg-gradient-to-r from-aditya-primary to-aditya-secondary rounded-full blur-md opacity-30 animate-float"></div>
            <div className="absolute -bottom-6 -left-6 w-32 h-32 bg-gradient-to-r from-aditya-secondary to-aditya-primary rounded-full blur-md opacity-20 animate-float delay-1000"></div>
            <div className="absolute top-1/4 left-1/4 w-3 h-3 bg-gradient-to-r from-aditya-primary to-aditya-secondary rounded-full animate-ping"></div>
            <div className="absolute bottom-1/3 right-1/3 w-2 h-2 bg-aditya-secondary rounded-full animate-pulse"></div>
          </div>
        </div>
      </div>

    </section>
  );
}
