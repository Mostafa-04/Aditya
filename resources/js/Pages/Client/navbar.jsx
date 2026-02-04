import React, { useState, useEffect } from "react";
import { FaPhoneAlt, FaEnvelope, FaMapMarkerAlt } from "react-icons/fa";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeLink, setActiveLink] = useState("accueil");
  const [hoveredLink, setHoveredLink] = useState(null);

  const navItems = [
    { name: "Accueil", icon: "" },
    { name: "À propos", icon: "" },
    { name: "Services", icon: "" },
    { name: "Projets", icon: "" },
    { name: "Contact", icon: "" }
  ];

  
  const contactInfo = [
    { icon: <FaPhoneAlt />, text: "+212 6 23 45 67 89", type: "tel" },
    { icon: <FaEnvelope />, text: " contact@aditya.international", type: "email" },
    { icon: <FaMapMarkerAlt />, text: "Casablanca, Maroc", location: "Boulevard Ghandi, Espace Ranime etage 2 numéro 2", type: "location" }
  ];

  
  const scrollToSection = (id) => {
    const element = document.getElementById(id);
    if (!element) return;

    const navbarHeight = scrolled ? 70 : 90;
    const topPosition = element.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({
      top: topPosition - navbarHeight,
      behavior: "smooth",
    });

    setActiveLink(id);
    setOpen(false);
  };

  
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);

      const sections = document.querySelectorAll("section[id]");
      const scrollY = window.scrollY;

      sections.forEach((section) => {
        const sectionTop = section.offsetTop - 100;
        const sectionHeight = section.offsetHeight;
        const sectionId = section.getAttribute("id");

        if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
          setActiveLink(sectionId);
        }
      });
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const getLinkId = (item) => item.toLowerCase().replace(/[à]/g, "a").replace(/[^a-z0-9]/g, "-");

  return (
    <>
      
      <div className="hidden lg:block bg-linear-to-r from-aditya-primary to-aditya-secondary text-white">
        <div className="max-w-7xl mx-auto px-6 py-2">
          <div className="flex justify-center font-medium items-center text-sm">
            <div className="flex items-center gap-6">
              {contactInfo.map((info, index) => {
                let href = "#";
                if (info.type === "tel") href = `tel:${info.text.replace(/\s+/g, "")}`;
                else if (info.type === "email") href = `mailto:${info.text.trim()}`;
                else if (info.type === "location") {
                  const query = encodeURIComponent(info.location.trim());
                  href = `https://www.google.com/maps?q=${query}`;
                }

                return (
                  <a
                    key={index}
                    href={href}
                    target={info.type === "location" ? "_blank" : undefined}
                    rel={info.type === "location" ? "noopener noreferrer" : undefined}
                    className="flex items-center gap-2 hover:text-aditya-light transition-colors duration-300"
                  >
                    <span className="text-xs">{info.icon}</span>
                    <span className="text-xs">{info.text}</span>
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      
      <nav
        className={`sticky top-0 z-50 transition-all duration-700 ${
          scrolled
            ? "bg-white/97 backdrop-blur-xl shadow-2xl shadow-aditya-primary/20 py-2"
            : "bg-white/95 backdrop-blur-lg py-4"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            
            <div 
              className="flex items-center cursor-pointer group"
              onClick={() => scrollToSection("accueil")}
            >
              <div className="relative">
                <img
                  src="/logo.png"
                  alt="Logo Aditya"
                  className={`w-14 h-14 object-contain transition-all duration-500 ${
                    scrolled ? "scale-90" : "scale-100"
                  } group-hover:scale-110`}
                />
                <div className="absolute inset-0 rounded-full bg-linear-to-r from-aditya-primary to-aditya-secondary opacity-0 group-hover:opacity-20 blur-md transition-opacity duration-500"></div>
              </div>
              <div className="ml-3">
                <h1 className="text-2xl font-bold bg-linear-to-r from-aditya-primary to-aditya-secondary bg-clip-text text-transparent">
                  Aditya
                </h1>
               
              </div>
            </div>

            
            <ul className="hidden lg:flex items-center gap-1">
              {navItems.map((item, index) => {
                const id = getLinkId(item.name);
                console.log(id);
                const isActive = activeLink === id;
                const isHovered = hoveredLink === index;

                return (
                  <li key={item.name}>
                    <button
                      onClick={() => scrollToSection(id)}
                      onMouseEnter={() => setHoveredLink(index)}
                      onMouseLeave={() => setHoveredLink(null)}
                      className={`relative px-6 py-3 transition-all duration-500 ${
                        isActive 
                          ? "text-aditya-primary" 
                          : "text-gray-700 hover:text-aditya-secondary"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-sm transition-transform duration-300 group-hover:scale-110">
                          {item.icon}
                        </span>
                        <span className="font-medium tracking-wide relative z-10">
                          {item.name}
                        </span>
                      </div>

                      
                      <div className={`
                        absolute inset-0 -z-10 rounded-xl transition-all duration-500
                        ${isActive 
                          ? 'bg-linear-to-r from-aditya-primary/10 to-aditya-secondary/10' 
                          : isHovered 
                            ? 'bg-linear-to-r from-aditya-primary/5 to-aditya-secondary/5' 
                            : ''
                        }
                      `}></div>

                      
                      <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2">
                        <div className={`
                          w-0 h-1 bg-linear-to-r from-aditya-primary to-aditya-secondary 
                          rounded-full transition-all duration-500
                          ${isActive || isHovered ? 'w-full' : ''}
                          ${isHovered ? 'scale-110' : ''}
                        `}></div>
                      </div>

                      
                      {isHovered && (
                        <div className="absolute -top-1 -right-1 w-2 h-2 bg-aditya-primary rounded-full animate-ping"></div>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>

            
            <button
              className="lg:hidden relative w-12 h-12 flex flex-col items-center justify-center group"
              onClick={() => setOpen(!open)}
              aria-label="Menu mobile"
            >
              
              <div className={`
                absolute w-10 h-10 rounded-full transition-all duration-500
                ${open 
                  ? 'bg-linear-to-r from-aditya-primary/20 to-aditya-secondary/20 scale-100' 
                  : 'group-hover:bg-linear-to-r from-aditya-primary/10 to-aditya-secondary/10 scale-0 group-hover:scale-100'
                }
              `}></div>

              
              <span
                className={`absolute w-6 h-0.5 bg-linear-to-r from-aditya-primary to-aditya-secondary rounded-full transform transition-all duration-500 ${
                  open ? "rotate-45 translate-y-0" : "-translate-y-2"
                }`}
              />
              <span
                className={`absolute w-6 h-0.5 bg-linear-to-r from-aditya-primary to-aditya-secondary rounded-full transition-all duration-300 ${
                  open ? "opacity-0 scale-0" : "opacity-100 scale-100"
                }`}
              />
              <span
                className={`absolute w-6 h-0.5 bg-linear-to-r from-aditya-primary to-aditya-secondary rounded-full transform transition-all duration-500 ${
                  open ? "-rotate-45 translate-y-0" : "translate-y-2"
                }`}
              />
            </button>
          </div>

          
          <div
            className={`lg:hidden transition-all duration-700 ease-in-out ${
              open ? "max-h-[500px] opacity-100 pb-4" : "max-h-0 opacity-0 overflow-hidden"
            }`}
          >
            <div className=" backdrop-blur-xl rounded-2xl shadow-2xl shadow-aditya-primary/20 mt-4 p-2 border border-aditya-primary/10">

              
              <ul className="flex flex-col gap-2">
                {navItems.map((item, index) => {
                  const id = getLinkId(item.name);
                  const isActive = activeLink === id;

                  return (
                    <li key={item.name}>
                      <button
                        onClick={() => scrollToSection(id)}
                        className={`flex items-center gap-4 px-5 py-4 rounded-xl transition-all duration-300 w-full text-left
                          ${isActive
                            ? "bg-linear-to-r from-aditya-primary/15 to-aditya-secondary/15 text-aditya-primary shadow-lg"
                            : "text-gray-700 hover:text-aditya-primary hover:bg-linear-to-r hover:from-aditya-primary/5 hover:to-aditya-secondary/5"
                          }`}
                        style={{ transitionDelay: `${index * 50}ms` }}
                      >
                        <span className={`text-lg ${isActive ? "scale-110" : ""} transition-transform duration-300`}>
                          {item.icon}
                        </span>
                        <div className="flex-1">
                          <span className={`font-medium ${isActive ? "font-semibold" : ""}`}>
                            {item.name}
                          </span>
                          {isActive && (
                            <div className="text-xs text-gray-500 mt-1">Section active</div>
                          )}
                        </div>
                        {isActive && (
                          <div className="w-2 h-2 bg-linear-to-r from-aditya-primary to-aditya-secondary rounded-full animate-pulse"></div>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      </nav>
    </>
  );
}