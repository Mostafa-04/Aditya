import React, { useState } from "react";
import { motion } from "framer-motion";
import { 
  FaFacebookF, 
  FaTwitter, 
  FaLinkedinIn, 
  FaInstagram,
  FaEnvelope,
  FaPhone,
  FaMapMarkerAlt,
  FaArrowUp,
  FaGithub,
  FaYoutube,
  FaWhatsapp,
  FaPaperPlane
} from "react-icons/fa";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isHovering, setIsHovering] = useState(null);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email) {
      setIsSubscribed(true);
      setEmail("");
      setTimeout(() => setIsSubscribed(false), 3000);
    }
  };

  // Liens rapides
  const quickLinks = [
    { name: "Accueil", href: "#accueil" },
    { name: "À propos", href: "#--propos" },
    { name: "Services", href: "#Services" },
    { name: "Projets", href: "#Projets" },
    { name: "Contact", href: "#contact" }
  ];

  // Services
  const services = [
    { name: "Développement Web" },
    { name: "Applications Mobile" },
    { name: "Solutions SaaS" },
    { name: "Intelligence Artificielle" },
    { name: "Formations Tech" },
    { name: "Consulting IT" }
  ];

  // Contacts
  const contacts = [
    { icon: <FaMapMarkerAlt />, text: "3 Rue Soumaya, Casablanca 20250" },
    { icon: <FaPhone />, text: "+212 6 12 34 56 78" },
    { icon: <FaEnvelope />, text: " contact@aditya.international" }
  ];

  // Réseaux sociaux
  const socialLinks = [
    { icon: <FaTwitter />, label: "Twitter", color: "bg-sky-500 hover:bg-sky-600", link: "#" },
    { icon: <FaLinkedinIn />, label: "LinkedIn", color: "bg-blue-700 hover:bg-blue-800", link: "https://www.linkedin.com/company/adityainternational/" },
    { icon: <FaWhatsapp />, label: "WhatsApp", color: "bg-green-500 hover:bg-green-600", link: "#" }
  ];

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.5,
        ease: "easeOut"
      }
    }
  };

  return (
    <footer className="relative bg-gradient-to-b from-gray-900 to-black text-white overflow-hidden">
      {/* Éléments décoratifs */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-aditya-primary via-aditya-secondary to-aditya-primary"></div>
      
      {/* Particules animées */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-aditya-primary/30 rounded-full"
            initial={{ y: -100, x: Math.random() * 100 + "%" }}
            animate={{ 
              y: "100vh",
              x: Math.random() * 100 + "%"
            }}
            transition={{
              duration: Math.random() * 15 + 15,
              repeat: Infinity,
              ease: "linear",
              delay: Math.random() * 10
            }}
          />
        ))}
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 relative z-10">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16"
        >
          {/* Colonne 1: Logo et description */}
          <motion.div variants={itemVariants} className="space-y-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="relative">
                <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow-lg">
                    <img src="/logo.png" alt="Logo Aditya" className="w-10 h-10 object-contain relative z-10" />
                </div>
                <div className="absolute -inset-2 bg-gradient-to-r from-aditya-primary/30 to-aditya-secondary/30 rounded-2xl blur-xl opacity-50"></div>
              </div>
              <div>
                <h2 className="text-2xl font-bold bg-gradient-to-r from-aditya-primary to-aditya-secondary bg-clip-text text-transparent">
                  ADITYA 
                </h2>
                <p className="text-sm text-gray-400">Innovation & Excellence</p>
              </div>
            </div>
            
            <p className="text-gray-300 text-sm leading-relaxed">
              Nous transformons vos idées en solutions digitales innovantes 
              avec les dernières technologies et une expertise pointue.
            </p>
            
          </motion.div>

          {/* Colonne 2: Liens rapides */}
          <motion.div variants={itemVariants}>
            <h3 className="text-xl font-bold mb-6 pb-2 border-b border-gray-800 inline-block">
              <span className="bg-gradient-to-r from-aditya-primary to-aditya-secondary bg-clip-text text-transparent">
                Navigation
              </span>
            </h3>
            <ul className="space-y-3">
              {quickLinks.map((link, index) => (
                <motion.li
                  key={index}
                  whileHover={{ x: 5 }}
                  className="group"
                >
                  <a
                    href={link.href}
                    className="flex items-center gap-3 text-gray-300 hover:text-white transition-colors duration-300 group-hover:translate-x-2"
                    onMouseEnter={() => setIsHovering(`link-${index}`)}
                    onMouseLeave={() => setIsHovering(null)}
                  >
                    <motion.div
                      animate={isHovering === `link-${index}` ? { scale: 1 } : { scale: 0 }}
                      className="w-2 h-2 bg-aditya-primary rounded-full"
                    />
                    <span className="text-sm">{link.name}</span>
                    <motion.div
                      className="ml-auto text-aditya-primary opacity-0 group-hover:opacity-100"
                      animate={{ x: isHovering === `link-${index}` ? [0, 5, 0] : 0 }}
                      transition={{ duration: 0.5, repeat: Infinity }}
                    >
                      →
                    </motion.div>
                  </a>
                </motion.li>
              ))}
            </ul>
          </motion.div>

          {/* Colonne 3: Services */}
          <motion.div variants={itemVariants}>
            <h3 className="text-xl font-bold mb-6 pb-2 border-b border-gray-800 inline-block">
              <span className="bg-gradient-to-r from-aditya-primary to-aditya-secondary bg-clip-text text-transparent">
                Services
              </span>
            </h3>
            <ul className="space-y-3">
              {services.map((service, index) => (
                <motion.li
                  key={index}
                  whileHover={{ x: 5 }}
                  className="group"
                >
                  <div className="flex items-center gap-3 text-gray-300 hover:text-white transition-colors duration-300">
                    <div className="w-1 h-1 bg-aditya-secondary rounded-full"></div>
                    <span className="text-sm">{service.name}</span>
                    <div className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <div className="w-2 h-2 bg-gradient-to-r from-aditya-primary to-aditya-secondary rounded-full animate-pulse"></div>
                    </div>
                  </div>
                </motion.li>
              ))}
            </ul>
          </motion.div>

          {/* Colonne 4: Contact */}
          <motion.div variants={itemVariants}>
            <h3 className="text-xl font-bold mb-6 pb-2 border-b border-gray-800 inline-block">
              <span className="bg-gradient-to-r from-aditya-primary to-aditya-secondary bg-clip-text text-transparent">
                Contact
              </span>
            </h3>
            <ul className="space-y-4">
              {contacts.map((contact, index) => (
                <motion.li
                  key={index}
                  whileHover={{ x: 5 }}
                  className="flex items-start gap-3 text-gray-300 group"
                >
                  <div className="p-2 bg-gray-800/50 rounded-lg group-hover:bg-gradient-to-r group-hover:from-aditya-primary/20 group-hover:to-aditya-secondary/20 transition-all duration-300">
                    {contact.icon}
                  </div>
                  <span className="text-sm pt-1">{contact.text}</span>
                </motion.li>
              ))}
            </ul>

            {/* Réseaux sociaux */}
            <div className="mt-8">
              <h4 className="text-lg font-semibold mb-4 text-white">Suivez-nous</h4>
              <div className="flex flex-wrap gap-3">
                {socialLinks.map((social, index) => (
                  <motion.a
                    key={index}
                    href={social.link}
                    whileHover={{ 
                      scale: 1.1, 
                      y: -5,
                      rotate: [0, -10, 10, -10, 0]
                    }}
                    whileTap={{ scale: 0.9 }}
                    className={`${social.color} p-3 rounded-xl text-white shadow-lg hover:shadow-xl transition-all duration-300 relative overflow-hidden group`}
                    aria-label={social.label}
                  >
                    <span className="relative z-10">{social.icon}</span>
                    {/* Effet de brillance */}
                    <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
                  </motion.a>
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* Séparateur */}
        <motion.div
          initial={{ width: 0 }}
          whileInView={{ width: "100%" }}
          viewport={{ once: true }}
          transition={{ duration: 1, delay: 0.5 }}
          className="h-px bg-gradient-to-r from-transparent via-gray-700 to-transparent my-8"
        />

        {/* Bas de footer */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="flex flex-col md:flex-row justify-between items-center gap-6"
        >
          {/* Copyright */}
          <div className="text-center md:text-left">
            <p className="text-gray-400 text-sm">
              &copy; {new Date().getFullYear()} ADITYA TECH. Tous droits réservés.
            </p>
            <p className="text-gray-500 text-xs mt-2">
              Développé avec ❤️ au Maroc
            </p>
          </div>

          {/* Liens légaux */}
          <div className="flex flex-wrap gap-6 text-sm text-gray-400">
            <motion.a
              whileHover={{ scale: 1.05, color: "#fff" }}
              href="#"
              className="hover:text-white transition-colors duration-300"
            >
              Politique de confidentialité
            </motion.a>
            <motion.a
              whileHover={{ scale: 1.05, color: "#fff" }}
              href="#"
              className="hover:text-white transition-colors duration-300"
            >
              Conditions d'utilisation
            </motion.a>
            <motion.a
              whileHover={{ scale: 1.05, color: "#fff" }}
              href="#"
              className="hover:text-white transition-colors duration-300"
            >
              Mentions légales
            </motion.a>
          </div>

          {/* Bouton retour en haut */}
          <motion.button
            whileHover={{ scale: 1.1, y: -5 }}
            whileTap={{ scale: 0.95 }}
            onClick={scrollToTop}
            className="p-3 bg-gradient-to-r from-aditya-primary to-aditya-secondary rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 relative overflow-hidden group"
            aria-label="Retour en haut"
          >
            <FaArrowUp className="text-white" />
            {/* Effet de halo */}
            <div className="absolute inset-0 bg-gradient-to-r from-aditya-primary/30 to-aditya-secondary/30 rounded-xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          </motion.button>
        </motion.div>

      </div>

      {/* Animation de curseur personnalisé pour les liens */}
      <style jsx>{`
        .hover-effect {
          position: relative;
          overflow: hidden;
        }
        
        .hover-effect::after {
          content: '';
          position: absolute;
          bottom: 0;
          left: 0;
          width: 0;
          height: 2px;
          background: linear-gradient(to right, #F56453, #F27D51);
          transition: width 0.3s ease;
        }
        
        .hover-effect:hover::after {
          width: 100%;
        }
        
        /* Animation pour les icônes sociales */
        @keyframes socialFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }
        
        .social-float {
          animation: socialFloat 3s ease-in-out infinite;
        }
        
        /* Effet de pulse pour le bouton */
        @keyframes pulse-glow {
          0%, 100% { box-shadow: 0 0 0 0 rgba(245, 100, 83, 0.4); }
          50% { box-shadow: 0 0 20px 10px rgba(245, 100, 83, 0); }
        }
        
        .pulse-glow {
          animation: pulse-glow 2s infinite;
        }
      `}</style>
    </footer>
  );
}