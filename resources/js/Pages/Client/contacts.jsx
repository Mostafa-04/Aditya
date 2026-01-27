import React from "react";
import { motion } from "framer-motion";
import { useForm } from "@inertiajs/react";
import Swal from "sweetalert2";
import {
  FaMapMarkerAlt,
  FaPhone,
  FaEnvelope,
  FaClock,
  FaUser,
  FaPaperPlane,
  FaHeading,
} from "react-icons/fa";

export default function Contact() {
  const { data, setData, post, processing, reset } = useForm({
    nom: "",
    prenom: "",
    email: "",
    sujet: "",
    message: "",
  });

  const handleSubmit = (e) => {
    e.preventDefault();

    post("/contacts", {
      preserveScroll: true,
      onSuccess: () => {
        Swal.fire({
          title: "✅ Succès !",
          text: "Votre message a été envoyé avec succès.",
          icon: "success",
          confirmButtonColor: "#F56453",
          background: "var(--color-aditya-light)",
          color: "var(--color-aditya-dark)",
        });

        reset();
      },
      onError: () => {
        Swal.fire({
          title: "Erreur",
          text: "Une erreur s'est produite. Veuillez réessayer.",
          icon: "error",
          confirmButtonColor: "#F56453",
          background: "var(--color-aditya-light)",
          color: "var(--color-aditya-dark)",
        });
      },
    });
  };

  const contactInfos = [
    {
      icon: <FaMapMarkerAlt className="w-5 h-5" />,
      title: "Notre Adresse",
      details: "3 Rue Soumaya, Casablanca 20250, Maroc",
    },
    {
      icon: <FaPhone className="w-5 h-5" />,
      title: "Téléphone",
      details: "+212 5 XX XX XX XX",
    },
    {
      icon: <FaEnvelope className="w-5 h-5" />,
      title: "Email",
      details: "contact@aditya.com",
    },
    {
      icon: <FaClock className="w-5 h-5" />,
      title: "Heures d'Ouverture",
      details: "Lun - Ven: 9h00 - 18h00",
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
    },
  };

  return (
    <section id="contact" className="min-h-screen bg-gradient-to-b from-aditya-light to-white py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* En-tête */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
                                <div 
            className='inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-aditya-primary/10 to-aditya-secondary/10 backdrop-blur-sm border border-aditya-primary/20 mb-4 transition-all duration-1000'
            
          >
            <span className="w-2 h-2 bg-gradient-to-r from-aditya-primary to-aditya-secondary rounded-full animate-pulse"></span>
            <span className="text-sm font-semibold text-aditya-primary tracking-wider">
              NOTRE Contact
            </span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-aditya-dark mb-4">
            Contactez-<span className="text-aditya-primary">Nous</span>
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Nous sommes là pour répondre à toutes vos questions et vous accompagner dans vos projets.
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12"
        >
          {/* Côté gauche : Informations de contact */}
          <motion.div variants={itemVariants} className="space-y-8">


            {/* Carte de la carte */}
            <motion.div
              variants={itemVariants}
              whileHover={{ scale: 1.01 }}
              className="bg-white rounded-2xl shadow-lg overflow-hidden"
            >
              <div className="p-6">
                <h3 className="text-xl font-bold text-aditya-dark mb-4">
                  Notre Localisation
                </h3>
                <p className="text-gray-600 mb-4">
                  Retrouvez-nous facilement à notre adresse de Casablanca.
                </p>
              </div>
              <div className="relative h-64 md:h-80">
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3324.034447875265!2d-7.63335742532915!3d33.57845484260089!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0xda7d2bf2edb33bd%3A0x39d5b425b528ab7!2s3%20Rue%20Soumaya%2C%20Casablanca%2020250!5e0!3m2!1sfr!2sma!4v1686569644323!5m2!1sfr!2sma"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  className="absolute inset-0"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-white/10 to-transparent pointer-events-none"></div>
              </div>
            </motion.div>
          </motion.div>

          {/* Côté droit : Formulaire */}
          <motion.div variants={itemVariants}>
            <div className="bg-white rounded-2xl shadow-lg p-6 md:p-8 lg:p-10">
              <h2 className="text-2xl font-bold text-aditya-dark mb-2">
                Envoyez-nous un Message
              </h2>
              <p className="text-gray-600 mb-8">
                Remplissez le formulaire ci-dessous et nous vous répondrons dans les plus brefs délais.
              </p>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Noms */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="relative">
                    <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-aditya-primary">
                      <FaUser />
                    </div>
                    <input
                      type="text"
                      placeholder="Nom"
                      value={data.nom}
                      onChange={(e) => setData("nom", e.target.value)}
                      required
                      className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-aditya-primary/50 focus:border-aditya-primary transition-all duration-300 bg-aditya-light/30 hover:bg-aditya-light/50"
                    />
                  </div>

                  <div className="relative">
                    <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-aditya-primary">
                      <FaUser />
                    </div>
                    <input
                      type="text"
                      placeholder="Prénom"
                      value={data.prenom}
                      onChange={(e) => setData("prenom", e.target.value)}
                      required
                      className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-aditya-primary/50 focus:border-aditya-primary transition-all duration-300 bg-aditya-light/30 hover:bg-aditya-light/50"
                    />
                  </div>
                </div>

                {/* Email */}
                <div className="relative">
                  <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-aditya-primary">
                    <FaEnvelope />
                  </div>
                  <input
                    type="email"
                    placeholder="Email"
                    value={data.email}
                    onChange={(e) => setData("email", e.target.value)}
                    required
                    className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-aditya-primary/50 focus:border-aditya-primary transition-all duration-300 bg-aditya-light/30 hover:bg-aditya-light/50"
                  />
                </div>

                {/* Sujet */}
                <div className="relative">
                  <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-aditya-primary">
                    <FaHeading />
                  </div>
                  <input
                    type="text"
                    placeholder="Sujet"
                    value={data.sujet}
                    onChange={(e) => setData("sujet", e.target.value)}
                    required
                    className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-aditya-primary/50 focus:border-aditya-primary transition-all duration-300 bg-aditya-light/30 hover:bg-aditya-light/50"
                  />
                </div>

                {/* Message */}
                <div className="relative">
                  <textarea
                    placeholder="Votre message..."
                    rows="6"
                    value={data.message}
                    onChange={(e) => setData("message", e.target.value)}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-aditya-primary/50 focus:border-aditya-primary transition-all duration-300 bg-aditya-light/30 hover:bg-aditya-light/50 resize-none"
                  />
                </div>

                {/* Bouton d'envoi */}
                <motion.button
                  type="submit"
                  disabled={processing}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full py-4 bg-gradient-to-r from-aditya-primary to-aditya-secondary text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-aditya-primary/25 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                >
                  {processing ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Envoi en cours...
                    </>
                  ) : (
                    <>
                      <FaPaperPlane className="w-5 h-5" />
                      Envoyer le Message
                    </>
                  )}
                </motion.button>
              </form>

              {/* Note */}
              <p className="text-sm text-gray-500 mt-6 text-center">
                Nous traitons votre demande dans un délai de 24 à 48 heures.
              </p>
            </div>
          </motion.div>
        </motion.div>

      </div>
    </section>
  );
}