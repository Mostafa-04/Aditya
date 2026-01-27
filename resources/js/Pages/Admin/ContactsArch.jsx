import React, { useState, useEffect } from "react";
import { Inertia } from "@inertiajs/inertia";
import { usePage } from "@inertiajs/inertia-react";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import { 
  FaUndo, 
  FaEnvelopeOpenText, 
  FaUser, 
  FaCalendarAlt,
  FaSpinner,
  FaExclamationCircle,
  FaSearch,
  FaPhone,
  FaTrashRestore,
  FaFilter,
  FaCheckSquare,
  FaSquare,
  FaCheckDouble,
  FaExclamationTriangle
} from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import AdminLayout from "../layout";

const MySwal = withReactContent(Swal);

function ArchivedContacts({ contacts: initialContacts }) {
  
  const [contacts, setContacts] = useState(initialContacts || []);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [restoringId, setRestoringId] = useState(null);
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [selectedContacts, setSelectedContacts] = useState([]);
  const [isRestoringAll, setIsRestoringAll] = useState(false);

  // 🔹 Récupérer les contacts archivés via Inertia
  const fetchArchivedContacts = async () => {
    setLoading(true);
    setError("");
    setSelectedContacts([]);
    
    try {
      Inertia.reload({ only: ['archivedContacts'] }, {
        preserveScroll: true,
        preserveState: true,
        onFinish: () => {
          setLoading(false);
        },
        onError: (errors) => {
          setError("Erreur lors du chargement des messages archivés");
          setLoading(false);
        }
      });
    } catch (err) {
      console.error("Erreur de récupération:", err);
      setError("Erreur lors du chargement des messages archivés");
      setLoading(false);
    }
  };

  useEffect(() => {
    // Mettre à jour les contacts quand les props changent
    if (initialContacts) {
      setContacts(initialContacts);
    }
  }, [initialContacts]);

  // 🔹 Filtrer les contacts
  const filteredContacts = contacts.filter(contact => {
    const matchesSearch = 
      (contact.nom || contact.name || '')?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contact.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contact.message?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contact.phone?.includes(searchTerm);
    
    if (selectedFilter === "recent") {
      const contactDate = parseISO(contact.created_at || contact.createdAt);
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      return matchesSearch && contactDate > sevenDaysAgo;
    }
    
    return matchesSearch;
  });

  // 🔹 Gérer la sélection individuelle
  const handleSelectContact = (id) => {
    setSelectedContacts(prev => {
      if (prev.includes(id)) {
        return prev.filter(contactId => contactId !== id);
      } else {
        return [...prev, id];
      }
    });
  };

  // 🔹 Sélectionner/désélectionner tous les contacts filtrés
  const handleSelectAll = () => {
    const filteredIds = filteredContacts.map(contact => contact.id);
    
    const allSelected = filteredIds.every(id => selectedContacts.includes(id));
    
    if (allSelected) {
      setSelectedContacts(prev => prev.filter(id => !filteredIds.includes(id)));
    } else {
      setSelectedContacts(prev => {
        const newSelection = [...prev];
        filteredIds.forEach(id => {
          if (!newSelection.includes(id)) {
            newSelection.push(id);
          }
        });
        return newSelection;
      });
    }
  };

  // 🔹 Restaurer un seul contact avec Inertia
  const handleRestore = async (id, contactName) => {
    const contact = contacts.find(c => c.id === id);
    const name = contactName || contact?.nom || contact?.name || "Anonyme";

    const result = await MySwal.fire({
      title: `Restaurer "${name}" ?`,
      text: "Ce message redeviendra actif dans vos messages",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Oui, restaurer",
      cancelButtonText: "Annuler",
      confirmButtonColor: "#F56453",
      cancelButtonColor: "#6B7280",
      reverseButtons: true,
      backdrop: 'rgba(0, 0, 0, 0.4)',
      showClass: {
        popup: 'animate__animated animate__fadeInDown'
      },
      hideClass: {
        popup: 'animate__animated animate__fadeOutUp'
      }
    });

    if (!result.isConfirmed) return;

    setRestoringId(id);
    try {
      await Inertia.put(`/contacts/archive/${id}`, {}, {
        preserveScroll: true,
        onSuccess: () => {
          MySwal.fire({
            icon: "success",
            title: "Message restauré !",
            text: `"${name}" est maintenant actif`,
            timer: 2000,
            timerProgressBar: true,
            showConfirmButton: false,
            backdrop: 'rgba(245, 100, 83, 0.1)',
            showClass: {
              popup: 'animate__animated animate__fadeInUp'
            }
          });

          // Supprimer le contact restauré de la liste
          setContacts(prev => prev.filter(c => c.id !== id));
          setSelectedContacts(prev => prev.filter(contactId => contactId !== id));
        },
        onError: (errors) => {
          MySwal.fire({
            title: "Erreur",
            text: "Impossible de restaurer le message",
            icon: "error",
            confirmButtonColor: "#F56453",
            showClass: {
              popup: 'animate__animated animate__headShake'
            }
          });
        },
        onFinish: () => {
          setRestoringId(null);
        }
      });
    } catch (err) {
      console.error("Erreur de restauration:", err);
      setRestoringId(null);
    }
  };

  // 🔹 Restaurer tous les contacts sélectionnés
  const handleRestoreSelected = async () => {
    if (selectedContacts.length === 0) {
      await MySwal.fire({
        title: "Aucune sélection",
        text: "Veuillez sélectionner au moins un message à restaurer",
        icon: "warning",
        confirmButtonColor: "#F56453",
      });
      return;
    }

    const selectedCount = selectedContacts.length;
    const selectedNames = contacts
      .filter(c => selectedContacts.includes(c.id))
      .map(c => c.nom || c.name || "Anonyme")
      .slice(0, 3);

    const result = await MySwal.fire({
      title: `Restaurer ${selectedCount} message${selectedCount > 1 ? 's' : ''} ?`,
      html: `
        <div class="text-left">
          <p class="mb-3">Ces messages redeviendront actifs :</p>
          <ul class="list-disc pl-5 mb-4">
            ${selectedNames.map(name => `<li class="text-gray-700">${name}</li>`).join('')}
            ${selectedCount > 3 ? `<li class="text-gray-500">... et ${selectedCount - 3} autres</li>` : ''}
          </ul>
          <p class="text-sm text-gray-600">Cette action est irréversible.</p>
        </div>
      `,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: `Oui, restaurer ${selectedCount}`,
      cancelButtonText: "Annuler",
      confirmButtonColor: "#F56453",
      cancelButtonColor: "#6B7280",
      reverseButtons: true,
      backdrop: 'rgba(0, 0, 0, 0.4)',
      showClass: {
        popup: 'animate__animated animate__fadeInDown'
      },
      hideClass: {
        popup: 'animate__animated animate__fadeOutUp'
      }
    });

    if (!result.isConfirmed) return;

    setIsRestoringAll(true);
    
    try {
      // Restaurer chaque contact sélectionné
     
        Inertia.post(`/contacts/bulk-archive`, {ids: selectedContacts}, {
          preserveScroll: true,
          preserveState: true
        })
      ;

      // Animation de succès
      await MySwal.fire({
        icon: "success",
        title: `Restauration réussie !`,
        html: `
          <div class="text-center">
            <div class="text-5xl mb-4">🎉</div>
            <p class="text-lg font-semibold text-gray-800 mb-2">
              ${selectedCount} message${selectedCount > 1 ? 's' : ''} restauré${selectedCount > 1 ? 's' : ''}
            </p>
            <p class="text-gray-600">
              Tous les messages sélectionnés sont maintenant actifs
            </p>
          </div>
        `,
        timer: 2500,
        timerProgressBar: true,
        showConfirmButton: false,
        backdrop: 'rgba(245, 100, 83, 0.1)',
        showClass: {
          popup: 'animate__animated animate__fadeInUp animate__faster'
        }
      });

      // Mettre à jour l'UI
      setContacts(prev => prev.filter(c => !selectedContacts.includes(c.id)));
      setSelectedContacts([]);
      
    } catch (err) {
      console.error("Erreur de restauration multiple:", err);
      
      await MySwal.fire({
        title: "Restauration partielle",
        html: `
          <div class="text-left">
            <div class="flex items-start gap-3 mb-4">
              <FaExclamationTriangle className="text-yellow-500 text-2xl mt-1" />
              <div>
                <p class="font-semibold text-gray-800 mb-1">
                  Certains messages n'ont pas pu être restaurés
                </p>
                <p class="text-sm text-gray-600">
                  Veuillez réessayer ou contacter l'administrateur.
                </p>
              </div>
            </div>
          </div>
        `,
        icon: "warning",
        confirmButtonColor: "#F56453",
      });
      
      // Rafraîchir la liste
      fetchArchivedContacts();
    } finally {
      setIsRestoringAll(false);
    }
  };

  // 🔹 Formater la date
  const formatDate = (dateString) => {
    if (!dateString) return "Date inconnue";
    try {
      return format(parseISO(dateString), "dd MMMM yyyy 'à' HH:mm", { locale: fr });
    } catch (err) {
      return dateString;
    }
  };

  // 🔹 Format relatif (il y a...)
  const formatRelativeDate = (dateString) => {
    if (!dateString) return "";
    try {
      return formatDistanceToNow(parseISO(dateString), { 
        addSuffix: true,
        locale: fr 
      });
    } catch (err) {
      return "";
    }
  };

  // 🔹 Vérifier si tous les contacts filtrés sont sélectionnés
  const allFilteredSelected = filteredContacts.length > 0 && 
    filteredContacts.every(contact => selectedContacts.includes(contact.id));

  // 🔹 Nombre de contacts sélectionnés
  const selectedCount = selectedContacts.length;

  // 🔹 Squelette de chargement
  const SkeletonLoader = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {[...Array(6)].map((_, i) => (
        <div
          key={i}
          className="bg-white rounded-2xl shadow-lg border border-gray-100 p-5 animate-pulse"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-gray-200 rounded-full" />
            <div className="space-y-2 flex-1">
              <div className="h-4 bg-gray-200 rounded w-3/4" />
              <div className="h-3 bg-gray-200 rounded w-1/2" />
            </div>
          </div>
          <div className="space-y-2 mb-4">
            <div className="h-3 bg-gray-200 rounded w-full" />
            <div className="h-3 bg-gray-200 rounded w-5/6" />
            <div className="h-3 bg-gray-200 rounded w-4/6" />
          </div>
          <div className="h-10 bg-gray-200 rounded-xl" />
        </div>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 p-4 md:p-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-7xl mx-auto"
      >
        {/* En-tête */}
        <div className="mb-8 md:mb-12">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
            <div>
              <motion.h1 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="text-3xl md:text-4xl font-bold text-aditya-dark mb-2 flex items-center gap-3"
              >
                <div className="p-3 bg-aditya-light rounded-xl">
                  <FaEnvelopeOpenText className="text-2xl text-aditya-primary" />
                </div>
                Messages Archivés
              </motion.h1>
              <p className="text-gray-600">
                Gérez et restaurez vos messages archivés
              </p>
            </div>
            
            <div className="flex items-center gap-4">
              {/* Barre de recherche */}
              <div className="relative flex-1 md:flex-none">
                <FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Rechercher un message..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full md:w-64 pl-12 pr-4 py-3 bg-white rounded-xl border border-gray-200 
                           focus:outline-none focus:border-aditya-primary focus:ring-2 
                           focus:ring-aditya-primary/20 transition-all duration-300 
                           placeholder-gray-400 shadow-sm"
                />
              </div>
              
              {/* Bouton actualiser */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={fetchArchivedContacts}
                disabled={loading}
                className="p-3 bg-white rounded-xl border border-gray-200 hover:bg-gray-50 
                         hover:border-aditya-primary transition-all duration-300 shadow-sm
                         disabled:opacity-50 disabled:cursor-not-allowed"
                title="Actualiser"
              >
                <FaUndo className={`text-aditya-primary ${loading ? 'animate-spin' : ''}`} />
              </motion.button>
            </div>
          </div>

          {/* Barre d'actions avec sélection */}
          <AnimatePresence>
            {(selectedCount > 0 || filteredContacts.length > 0) && !loading && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex flex-col sm:flex-row items-start sm:items-center justify-between 
                         gap-4 mb-6 p-4 bg-white rounded-2xl border border-gray-200 shadow-sm"
              >
                <div className="flex items-center gap-4">
                  {filteredContacts.length > 0 && (
                    <button
                      onClick={handleSelectAll}
                      className="flex items-center gap-3 px-4 py-2 bg-gray-100 hover:bg-gray-200 
                               rounded-lg transition-colors duration-300"
                    >
                      {allFilteredSelected ? (
                        <FaCheckSquare className="text-aditya-primary text-lg" />
                      ) : (
                        <FaSquare className="text-gray-400 text-lg" />
                      )}
                      <span className="font-medium text-gray-700">
                        {allFilteredSelected ? 'Tout désélectionner' : 'Tout sélectionner'}
                      </span>
                    </button>
                  )}

                  {selectedCount > 0 && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="flex items-center gap-2 px-3 py-1 bg-aditya-light rounded-full"
                    >
                      <FaCheckDouble className="text-aditya-primary text-sm" />
                      <span className="text-sm font-semibold text-aditya-dark">
                        {selectedCount} sélectionné{selectedCount > 1 ? 's' : ''}
                      </span>
                    </motion.div>
                  )}
                </div>

                {selectedCount > 0 && (
                  <motion.button
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    onClick={handleRestoreSelected}
                    disabled={isRestoringAll}
                    className="flex items-center justify-center gap-3 px-6 py-3 
                             bg-gradient-to-r from-aditya-primary to-aditya-secondary 
                             text-white font-semibold rounded-xl hover:from-aditya-secondary 
                             hover:to-aditya-primary hover:shadow-lg transition-all 
                             duration-300 disabled:opacity-50 disabled:cursor-not-allowed 
                             w-full sm:w-auto"
                  >
                    {isRestoringAll ? (
                      <>
                        <FaSpinner className="animate-spin" />
                        Restauration en cours...
                      </>
                    ) : (
                      <>
                        <FaTrashRestore />
                        Restaurer {selectedCount} message{selectedCount > 1 ? 's' : ''}
                      </>
                    )}
                  </motion.button>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Statistiques et filtres */}
          <div className="flex flex-col md:flex-row gap-6 mb-8">
            {/* Carte statistique */}
            <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm flex-1">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-aditya-light rounded-xl">
                  <FaEnvelopeOpenText className="text-2xl text-aditya-primary" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Messages archivés</p>
                  <p className="text-2xl font-bold text-aditya-dark">{contacts.length}</p>
                </div>
              </div>
            </div>

            {/* Carte sélection */}
            {selectedCount > 0 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-gradient-to-r from-aditya-primary/10 to-aditya-secondary/10 
                         rounded-2xl p-5 border border-aditya-primary/20 shadow-sm flex-1"
              >
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-white rounded-xl">
                    <FaCheckDouble className="text-2xl text-aditya-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Messages sélectionnés</p>
                    <p className="text-2xl font-bold text-aditya-dark">{selectedCount}</p>
                  </div>
                </div>
              </motion.div>
            )}

          </div>
        </div>

        {/* État d'erreur */}
        {error && !loading && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-8"
          >
            <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center">
              <FaExclamationCircle className="text-4xl text-red-400 mx-auto mb-3" />
              <p className="text-red-600 font-medium mb-2">{error}</p>
              <button
                onClick={fetchArchivedContacts}
                className="inline-flex items-center gap-2 px-4 py-2 bg-red-100 text-red-700 
                         rounded-lg hover:bg-red-200 transition-colors duration-300"
              >
                <FaUndo /> Réessayer
              </button>
            </div>
          </motion.div>
        )}

        {/* État de chargement */}
        {loading && <SkeletonLoader />}

        {/* État vide */}
        <AnimatePresence>
          {!loading && filteredContacts.length === 0 && contacts.length === 0 && !error && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="text-center py-16"
            >
              <div className="w-24 h-24 mx-auto mb-6 bg-aditya-light rounded-full 
                            flex items-center justify-center">
                <FaEnvelopeOpenText className="text-4xl text-aditya-primary" />
              </div>
              <h3 className="text-xl font-semibold text-gray-700 mb-2">
                Aucun message archivé
              </h3>
              <p className="text-gray-500 max-w-md mx-auto">
                Tous vos messages sont actuellement actifs. 
                Les messages archivés apparaîtront ici.
              </p>
            </motion.div>
          )}

          {!loading && filteredContacts.length === 0 && contacts.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-12"
            >
              <FaSearch className="text-4xl text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-600 mb-1">
                Aucun résultat trouvé
              </h3>
              <p className="text-gray-500">
                Aucun message ne correspond à votre recherche "{searchTerm}"
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Grille des messages */}
        <AnimatePresence>
          {!loading && filteredContacts.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
            >
              {filteredContacts.map((contact) => {
                const isSelected = selectedContacts.includes(contact.id);
                const isRestoring = restoringId === contact.id;
                const contactName = contact.nom || contact.name;
                const firstName = contactName?.split(' ')[0] || contact.prenom || '';
                const lastName = contactName?.split(' ')[1] || contact.nom || '';

                return (
                  <motion.div
                    key={contact.id}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    whileHover={{ 
                      y: -8,
                      boxShadow: "0 20px 40px rgba(0, 0, 0, 0.1)"
                    }}
                    className={`bg-white rounded-2xl shadow-lg border overflow-hidden 
                              flex flex-col transition-all duration-300 group relative
                              ${isSelected 
                                ? 'border-aditya-primary ring-2 ring-aditya-primary/20' 
                                : 'border-gray-200 hover:border-aditya-primary/30'
                              }`}
                  >
                    {/* Checkbox de sélection */}
                    <div className="absolute top-4 right-4 z-10">
                      <button
                        onClick={() => handleSelectContact(contact.id)}
                        className={`w-6 h-6 rounded flex items-center justify-center 
                                 transition-all duration-300 ${
                                   isSelected
                                     ? 'bg-aditya-primary text-white'
                                     : 'bg-white border border-gray-300 text-transparent hover:border-aditya-primary'
                                 }`}
                      >
                        {isSelected && <FaCheckSquare className="text-sm" />}
                      </button>
                    </div>

                    {/* En-tête de la carte */}
                    <div className="p-5 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
                      <div className="flex items-start gap-3 mb-3">
                        <div className="relative">
                          <div className={`w-12 h-12 rounded-full flex items-center justify-center 
                                       text-white font-bold transition-all duration-300 ${
                                         isSelected
                                           ? 'bg-gradient-to-br from-aditya-primary to-aditya-secondary ring-2 ring-aditya-primary/30'
                                           : 'bg-gradient-to-br from-gray-400 to-gray-600'
                                       }`}>
                            {(firstName?.charAt(0) + (lastName?.charAt(0) || '')).toUpperCase() || <FaUser />}
                          </div>
                          <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-gray-800 
                                       rounded-full flex items-center justify-center">
                            <span className="text-xs text-white">📁</span>
                          </div>
                        </div>
                        
                        <div className="flex-1 min-w-0 pr-6">
                          <h3 className="font-bold text-gray-800 truncate">
                            {contactName || "Anonyme"}
                          </h3>
                          <p className="text-sm text-gray-500 truncate">
                            {contact.email}
                          </p>
                        </div>
                      </div>

                      {/* Informations supplémentaires */}
                      <div className="flex flex-wrap gap-3 text-sm">
                        {contact.phone && (
                          <div className="flex items-center gap-1 text-gray-600">
                            <FaPhone className="text-xs" />
                            <span>{contact.phone}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-1 text-gray-600">
                          <FaCalendarAlt className="text-xs" />
                          <span>{formatRelativeDate(contact.created_at || contact.createdAt)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Contenu du message */}
                    <div className="p-5 flex-1">
                      <div className="mb-4">
                        <h4 className="text-sm font-semibold text-gray-500 mb-2">
                          Message :
                        </h4>
                        <div className="relative">
                          <div className={`absolute -left-4 top-0 bottom-0 w-1 rounded-full 
                                       transition-opacity duration-300 ${
                                         isSelected
                                           ? 'opacity-100 bg-gradient-to-b from-aditya-primary to-aditya-secondary'
                                           : 'opacity-0 group-hover:opacity-100 bg-gradient-to-b from-aditya-primary to-aditya-secondary'
                                       }`} />
                          <p className="text-gray-600 text-sm leading-relaxed line-clamp-4">
                            {contact.message || "Aucun message"}
                          </p>
                        </div>
                      </div>

                      {/* Date complète */}
                      <div className="text-xs text-gray-400 mt-4 pt-4 border-t border-gray-100">
                        <div className="flex items-center gap-1">
                          <FaCalendarAlt />
                          <span>Archivé le {formatDate(contact.created_at || contact.createdAt)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Bouton de restauration individuel */}
                    <div className="p-5 pt-0">
                      <motion.button
                        onClick={() => handleRestore(contact.id, contactName)}
                        disabled={isRestoring}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className={`w-full flex items-center justify-center gap-3 py-3 px-4 
                                  rounded-xl font-semibold transition-all duration-300
                                  ${isRestoring
                                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                    : 'bg-gradient-to-r from-aditya-primary to-aditya-secondary text-white hover:from-aditya-secondary hover:to-aditya-primary hover:shadow-lg'
                                  }`}
                      >
                        {isRestoring ? (
                          <>
                            <FaSpinner className="animate-spin" />
                            Restauration...
                          </>
                        ) : (
                          <>
                            <FaTrashRestore />
                            Restaurer ce message
                          </>
                        )}
                      </motion.button>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Informations sur les résultats */}
        {searchTerm && filteredContacts.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center mt-8 p-4 bg-white rounded-2xl shadow-sm border border-gray-200"
          >
            <p className="text-gray-600">
              <span className="font-semibold text-aditya-primary">{filteredContacts.length}</span> 
              {filteredContacts.length === 1 ? " message trouvé" : " messages trouvés"} 
              {searchTerm && ` pour "${searchTerm}"`}
            </p>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}

ArchivedContacts.layout = page => <AdminLayout children={page} />;

export default ArchivedContacts;