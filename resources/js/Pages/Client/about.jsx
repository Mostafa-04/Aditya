import React, { useEffect, useRef, useState } from "react";

export default function About() {
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.2 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const values = [
    {
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      ),
      title: "Innovation Continue",
      description: "Nous repoussons les limites technologiques"
    },
    {
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      title: "Qualité Premium",
      description: "Excellence dans chaque détail"
    },
    {
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5 1.197h-6" />
        </svg>
      ),
      title: "Satisfaction Client",
      description: "Votre succès est notre priorité"
    },
    {
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
      ),
      title: "Expertise Certifiée",
      description: "Des professionnels qualifiés"
    }
  ];

  return (
    <section
      id="a-propos"
      ref={sectionRef}
      className="relative px-4 sm:px-6 lg:px-20 bg-gradient-to-b from-white to-aditya-light/30 overflow-hidden"
    >
      {/* Background Elements - Version corrigée */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-1/4 -left-20 w-80 h-80 bg-gradient-to-r from-aditya-primary/5 to-aditya-secondary/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-gradient-to-l from-aditya-primary/5 to-aditya-secondary/5 rounded-full blur-3xl"></div>
        <div className="absolute inset-0 bg-dots opacity-20"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div 
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-aditya-primary/10 to-aditya-secondary/10 backdrop-blur-sm border border-aditya-primary/20 mb-4 transition-all duration-1000 ${
              isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'
            }`}
          >
            <span className="w-2 h-2 bg-gradient-to-r from-aditya-primary to-aditya-secondary rounded-full animate-pulse"></span>
            <span className="text-sm font-semibold text-aditya-primary tracking-wider">
              NOTRE HISTOIRE
            </span>
          </div>

          <h2 className={`text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 transition-all duration-1000 delay-200 ${
            isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'
          }`}>
            <span className="bg-gradient-to-r from-aditya-primary via-aditya-secondary to-aditya-primary bg-clip-text text-transparent bg-size-200 animate-gradient">
              À propos de
            </span>{" "}
            <span className="text-gray-900">ADITYA</span>
          </h2>

          <div 
            className={`h-1 bg-gradient-to-r from-aditya-primary to-aditya-secondary rounded-full mx-auto transition-all duration-800 delay-300 ${
              isVisible ? 'w-24 opacity-100' : 'w-0 opacity-0'
            }`}
          ></div>
        </div>

        <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-20">
          {/* Image Container with Animations */}
          <div className={`flex-1 relative transition-all duration-800 delay-200 ${
            isVisible ? 'translate-x-0 opacity-100' : '-translate-x-10 opacity-0'
          }`}>
            <div className="relative group">
              {/* Glow Effect */}
              <div className="absolute -inset-4 bg-gradient-to-r from-aditya-primary/20 to-aditya-secondary/20 rounded-3xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              
              {/* Main Image */}
              <div className="relative rounded-2xl overflow-hidden border-4 border-white shadow-2xl shadow-aditya-primary/10 backdrop-blur-sm transform transition-all duration-700 group-hover:-translate-y-2 group-hover:shadow-aditya-primary/20">
                <img
                  src="services.png"
                  alt="Équipe ADITYA au travail"
                  className="w-full h-100 transform transition-transform duration-700 group-hover:scale-110"
                />
                
                {/* Overlay Gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                
                {/* Floating Elements */}
                <div className="absolute top-4 right-4 w-16 h-16 bg-gradient-to-r from-aditya-primary to-aditya-secondary rounded-full flex items-center justify-center transform transition-all duration-500 group-hover:scale-110 group-hover:rotate-12 shadow-lg">
                  <span className="text-white font-bold text-xl">A+</span>
                </div>
              </div>

              {/* Decorative Elements */}
              <div className="absolute -bottom-6 -left-6 w-32 h-32 bg-gradient-to-r from-aditya-primary/10 to-aditya-secondary/10 rounded-full blur-2xl"></div>
              <div className="absolute -top-6 -right-6 w-24 h-24 bg-gradient-to-r from-aditya-secondary/10 to-aditya-primary/10 rounded-full blur-2xl"></div>
            </div>

            {/* Stats Card */}
            <div className={`absolute -bottom-8 right-8 bg-white/90 backdrop-blur-md rounded-xl p-4 shadow-2xl border border-white/20 transition-all duration-600 delay-500 ${
              isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'
            }`}>
              <div className="text-center">
                <div className="text-3xl font-bold bg-gradient-to-r from-aditya-primary to-aditya-secondary bg-clip-text text-transparent">
                  50+
                </div>
                <div className="text-sm text-gray-600 font-medium">
                  Projets Réussis
                </div>
              </div>
            </div>
          </div>

          {/* Content Container */}
          <div className={`flex-1 transition-all duration-800 delay-400 ${
            isVisible ? 'translate-x-0 opacity-100' : 'translate-x-10 opacity-0'
          }`}>
            <p className={`text-lg md:text-xl text-gray-700 leading-relaxed mb-8 transition-all duration-600 delay-600 ${
              isVisible ? 'opacity-100' : 'opacity-0'
            }`}>
              <span className="font-bold text-aditya-primary">ADITYA</span> est une société de développement innovante qui fournit des solutions informatiques de pointe aux entreprises et aux particuliers. Notre engagement : transformer vos idées en réalité numérique.
            </p>

            <p className={`text-gray-600 leading-relaxed mb-10 transition-all duration-600 delay-700 ${
              isVisible ? 'opacity-100' : 'opacity-0'
            }`}>
              Notre équipe d'experts possède une grande expérience dans le développement des solutions SaaS, la gestion de projets informatiques, l'intelligence artificielle et l'analyse des données. Nous offrons également des services de support technique et de maintenance pour garantir la fiabilité de nos solutions.
            </p>

            {/* Values Grid */}
            <div className={`grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10 transition-all duration-600 delay-800 ${
              isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'
            }`}>
              {values.map((value, index) => (
                <div
                  key={index}
                  className={`group bg-white/70 backdrop-blur-sm rounded-xl p-4 border border-gray-200 hover:border-aditya-primary/30 hover:shadow-xl hover:shadow-aditya-primary/10 transition-all duration-300 transform hover:-translate-y-1 ${
                    isVisible ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
                  }`}
                  style={{ transitionDelay: `${900 + index * 100}ms` }}
                >
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-gradient-to-r from-aditya-primary/10 to-aditya-secondary/10 rounded-lg group-hover:scale-110 transition-transform duration-300">
                      <div className="text-aditya-primary">
                        {value.icon}
                      </div>
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 group-hover:text-aditya-primary transition-colors duration-300">
                        {value.title}
                      </h4>
                      <p className="text-sm text-gray-600 mt-1">
                        {value.description}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

          </div>
        </div>
      </div>
    </section>
  );
}