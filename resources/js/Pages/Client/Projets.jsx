"use client";

import React, { useEffect, useRef, useState } from "react";
import { FiChevronLeft, FiChevronRight, FiExternalLink, FiGithub } from "react-icons/fi";
import { motion } from "framer-motion";

export default function Projects({ projets = [] }) {
  const carouselRef = useRef(null);

  /* =========================
     Responsive config
  ========================== */
  const getItemsPerView = () => {
    if (typeof window === "undefined") return 3;
    if (window.innerWidth < 640) return 1;
    if (window.innerWidth < 1024) return 2;
    return 3;
  };

  const GAP = 32;

  const [itemsPerPage, setItemsPerPage] = useState(getItemsPerView());
  const [currentIndex, setCurrentIndex] = useState(0);
  const [cardWidth, setCardWidth] = useState(350);

  /* =========================
     Resize handler
  ========================== */
  useEffect(() => {
    const handleResize = () => {
      const ipp = getItemsPerView();
      setItemsPerPage(ipp);

      if (carouselRef.current) {
        const containerWidth = carouselRef.current.offsetWidth;
        const width =
          (containerWidth - GAP * (ipp - 1)) / ipp;
        setCardWidth(width);
      }

      setCurrentIndex(0);
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const maxIndex = Math.max(0, projets.length - itemsPerPage);

  /* =========================
     Navigation
  ========================== */
  const nextSlide = () =>
    setCurrentIndex((prev) => Math.min(prev + 1, maxIndex));

  const prevSlide = () =>
    setCurrentIndex((prev) => Math.max(prev - 1, 0));

  /* =========================
     Swipe mobile
  ========================== */
  const [touchStart, setTouchStart] = useState(null);
  const [touchEnd, setTouchEnd] = useState(null);

  const handleTouchStart = (e) =>
    setTouchStart(e.targetTouches[0].clientX);

  const handleTouchMove = (e) =>
    setTouchEnd(e.targetTouches[0].clientX);

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;

    if (distance > 50) nextSlide();
    if (distance < -50) prevSlide();

    setTouchStart(null);
    setTouchEnd(null);
  };

  const translateX = currentIndex * (cardWidth + GAP);

  const getImageUrl = (img) =>
    img ? (img.startsWith("http") ? img : `/storage/${img}`) : "/images/placeholder.png";

  /* =========================
     Render
  ========================== */
  return (
    <section id="projets" className="py-20 bg-aditya-light">
      <div className="max-w-7xl mx-auto px-4">
        {/* Title */}
        <div className="text-center mb-14">
                    <div 
            className='inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-aditya-primary/10 to-aditya-secondary/10 backdrop-blur-sm border border-aditya-primary/20 mb-4 transition-all duration-1000'
            
          >
            <span className="w-2 h-2 bg-gradient-to-r from-aditya-primary to-aditya-secondary rounded-full animate-pulse"></span>
            <span className="text-sm font-semibold text-aditya-primary tracking-wider">
              NOTRE PROJETS
            </span>
          </div>
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 transition-all duration-1000 delay-200">
            Nos <span className="text-aditya-primary">Projets</span>
          </h2>
          <p className="text-gray-600 mt-3">
            Découvrez quelques-unes de nos réalisations.
          </p>
        </div>

        {projets.length === 0 ? (
          <div className="text-center py-10 text-gray-500">
            Aucun projet disponible
          </div>
        ) : (
          <div className="relative">
            {/* ===== Carousel ===== */}
            <div
              ref={carouselRef}
              className="overflow-hidden"
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
            >
              <div
                className="flex transition-transform duration-500 ease-out"
                style={{
                  transform: `translateX(-${translateX}px)`,
                  gap: `${GAP}px`,
                }}
              >
                {projets.map((project) => (
                  <motion.div
                    key={project.id}
                    className="flex-shrink-0"
                    style={{ width: cardWidth }}
                    whileHover={{ scale: 1.03 }}
                  >
                    <div className="bg-white rounded-2xl shadow-lg h-full flex flex-col overflow-hidden border border-aditya-light hover:border-aditya-primary/30 transition-colors">
                      {/* Image */}
                      <div className="h-56 overflow-hidden relative">
                        <img
                          src={getImageUrl(project.image)}
                          alt={project.nom}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-3 left-3">
                          <span className="px-3 py-1 bg-aditya-primary text-white text-xs font-semibold rounded-full">
                            {project.categorie || "Projet"}
                          </span>
                        </div>
                      </div>

                      {/* Content */}
                      <div className="p-5 flex flex-col flex-grow">
                        <h3 className="text-xl font-bold mb-2 text-aditya-dark">
                          {project.nom}
                        </h3>
                        <p className="text-gray-600 text-sm flex-grow line-clamp-3">
                          {project.description}
                        </p>

                        {project.technologies && (
                          <div className="flex flex-wrap gap-2 mt-4">
                            {project.technologies
                              .split(",")
                              .slice(0, 3)
                              .map((t, i) => (
                                <span
                                  key={i}
                                  className="px-2 py-1 text-xs bg-aditya-light text-aditya-primary font-medium rounded"
                                >
                                  {t.trim()}
                                </span>
                              ))}
                          </div>
                        )}

                        {/* Footer */}
                        <div className="mt-5 flex justify-between items-center">

                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* ===== Buttons ===== */}
            {projets.length > itemsPerPage && (
              <>
                <button
                  onClick={prevSlide}
                  className="absolute top-1/2 left-0 -translate-y-1/2 bg-white shadow-lg p-3 rounded-full z-10 hover:bg-aditya-light transition-colors text-aditya-dark hover:text-aditya-primary"
                >
                  <FiChevronLeft size={22} />
                </button>

                <button
                  onClick={nextSlide}
                  className="absolute top-1/2 right-0 -translate-y-1/2 bg-white shadow-lg p-3 rounded-full z-10 hover:bg-aditya-light transition-colors text-aditya-dark hover:text-aditya-primary"
                >
                  <FiChevronRight size={22} />
                </button>
              </>
            )}

            {/* ===== Dots Indicator ===== */}
            {projets.length > itemsPerPage && (
              <div className="flex justify-center mt-8 space-x-2">
                {Array.from({ length: Math.ceil(projets.length / itemsPerPage) }).map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentIndex(i * itemsPerPage)}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      Math.floor(currentIndex / itemsPerPage) === i
                        ? 'w-8 bg-gradient-to-r from-aditya-primary to-aditya-secondary'
                        : 'w-2 bg-gray-300 hover:bg-gray-400'
                    }`}
                    aria-label={`Aller au groupe ${i + 1}`}
                  />
                ))}
              </div>
            )}
          </div>
        )}

      </div>
    </section>
  );
}