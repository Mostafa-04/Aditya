import React, { useState, useEffect } from "react";
import { Inertia } from "@inertiajs/inertia";
import { usePage } from "@inertiajs/inertia-react";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import { 
  FaUndoAlt, 
  FaArchive, 
  FaCalendarAlt, 
  FaSpinner,
  FaExclamationTriangle,
  FaSearch,
  FaFilter,
  FaCheckSquare,
  FaSquare,
  FaCheckDouble,
  FaCheckCircle,
  FaLayerGroup
} from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import AdminLayout from "../layout";

const MySwal = withReactContent(Swal);

function ArchivedProjects({ projets: initialProjects }) {
 
  
  const [projects, setProjects] = useState(initialProjects || []);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [restoringId, setRestoringId] = useState(null);
  const [selectedProjects, setSelectedProjects] = useState([]);
  const [isRestoringAll, setIsRestoringAll] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState("all");

  // Mettre à jour les projets quand les props changent
  useEffect(() => {
    if (initialProjects) {
      setProjects(initialProjects);
    }
  }, [initialProjects]);

  // 🔹 Fetch archived projects with Inertia
  const fetchArchivedProjects = async () => {
    setLoading(true);
    setError("");
    setSelectedProjects([]);
    
    try {
      Inertia.reload({ only: ['archivedProjects'] }, {
        preserveScroll: true,
        preserveState: true,
        onFinish: () => {
          setLoading(false);
        },
        onError: (errors) => {
          setError("Erreur lors du chargement des projets archivés");
          setLoading(false);
        }
      });
    } catch (err) {
      console.error("Fetch error:", err);
      setError("Erreur lors du chargement des projets archivés");
      setLoading(false);
    }
  };

  // 🔹 Filter projects based on search term and filter
  const filteredProjects = projects.filter(project => {
    // Apply search
    const matchesSearch = searchTerm ? 
      (project.nom || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (project.description || '').toLowerCase().includes(searchTerm.toLowerCase())
      : true;
    
    // Apply filter
    if (selectedFilter === "recent") {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      const projectDate = new Date(project.created_at || project.createdAt);
      return matchesSearch && projectDate > thirtyDaysAgo;
    }
    
    return matchesSearch;
  });

  // 🔹 Gérer la sélection individuelle d'un projet
  const handleSelectProject = (id) => {
    setSelectedProjects(prev => {
      if (prev.includes(id)) {
        return prev.filter(projectId => projectId !== id);
      } else {
        return [...prev, id];
      }
    });
  };

  // 🔹 Sélectionner/désélectionner tous les projets filtrés
  const handleSelectAll = () => {
    const filteredIds = filteredProjects.map(project => project.id);
    
    const allSelected = filteredIds.every(id => selectedProjects.includes(id));
    
    if (allSelected) {
      setSelectedProjects(prev => prev.filter(id => !filteredIds.includes(id)));
    } else {
      setSelectedProjects(prev => {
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

  // 🔹 Restaurer un seul projet avec Inertia
  const handleRestore = async (id, projectName) => {
    const confirm = await MySwal.fire({
      title: `Désarchiver "${projectName}" ?`,
      text: "Ce projet redeviendra actif dans votre liste principale",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Oui, désarchiver",
      cancelButtonText: "Annuler",
      confirmButtonColor: "#F56453",
      cancelButtonColor: "#6B7280",
      reverseButtons: true,
      backdrop: 'rgba(0, 0, 0, 0.4)',
      showClass: {
        popup: 'animate__animated animate__fadeInDown animate__faster'
      },
      hideClass: {
        popup: 'animate__animated animate__fadeOutUp animate__faster'
      }
    });

    if (!confirm.isConfirmed) return;

    setRestoringId(id);
    try {
      await Inertia.put(`/projets/archive/${id}`, {}, {
        preserveScroll: true,
        preserveState: true,
        onSuccess: () => {
          MySwal.fire({
            icon: "success",
            title: "Projet désarchivé !",
            text: `"${projectName}" est maintenant actif`,
            timer: 2000,
            timerProgressBar: true,
            showConfirmButton: false,
            backdrop: 'rgba(245, 100, 83, 0.1)',
            showClass: {
              popup: 'animate__animated animate__fadeInUp animate__faster'
            }
          });

          // Remove project from list
          setProjects(prev => prev.filter((p) => p.id !== id));
          setSelectedProjects(prev => prev.filter(projectId => projectId !== id));
        },
        onError: (errors) => {
          MySwal.fire({
            title: "Erreur",
            text: "Impossible de désarchiver le projet. Veuillez réessayer.",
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
      console.error("Restore error:", err);
      setRestoringId(null);
    }
  };

  // 🔹 Restaurer tous les projets sélectionnés avec Inertia
  const handleRestoreSelected = async () => {
    if (selectedProjects.length === 0) {
      await MySwal.fire({
        title: "Aucune sélection",
        text: "Veuillez sélectionner au moins un projet à désarchiver",
        icon: "warning",
        confirmButtonColor: "#F56453",
      });
      return;
    }

    const selectedCount = selectedProjects.length;
    const selectedNames = projects
      .filter(p => selectedProjects.includes(p.id))
      .map(p => p.nom || "Sans nom")
      .slice(0, 3);

    const result = await MySwal.fire({
      title: `Désarchiver ${selectedCount} projet${selectedCount > 1 ? 's' : ''} ?`,
      html: `
        <div class="text-left">
          <p class="mb-3">Ces projets redeviendront actifs :</p>
          <ul class="list-disc pl-5 mb-4">
            ${selectedNames.map(name => `<li class="text-gray-700">${name}</li>`).join('')}
            ${selectedCount > 3 ? `<li class="text-gray-500">... et ${selectedCount - 3} autres</li>` : ''}
          </ul>
          <p class="text-sm text-gray-600">Cette action peut prendre quelques instants.</p>
        </div>
      `,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: `Oui, désarchiver ${selectedCount}`,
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
      // Restaurer chaque projet sélectionné avec Inertia
      
        await Inertia.post(`/projets/bulk-archive`, {ids: selectedProjects}, {
          preserveScroll: true,
          preserveState: true
        });
      

      // Animation de succès
      await MySwal.fire({
        icon: "success",
        title: `Désarchivage réussi !`,
        html: `
          <div class="text-center">
            <div class="text-5xl mb-4">🎉</div>
            <p class="text-lg font-semibold text-gray-800 mb-2">
              ${selectedCount} projet${selectedCount > 1 ? 's' : ''} désarchivé${selectedCount > 1 ? 's' : ''}
            </p>
            <p class="text-gray-600">
              Tous les projets sélectionnés sont maintenant actifs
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
      setProjects(prev => prev.filter(p => !selectedProjects.includes(p.id)));
      setSelectedProjects([]);
      
    } catch (err) {
      console.error("Erreur de désarchivage multiple:", err);
      
      await MySwal.fire({
        title: "Désarchivage partiel",
        html: `
          <div class="text-left">
            <div class="flex items-start gap-3 mb-4">
              <FaExclamationTriangle className="text-yellow-500 text-2xl mt-1" />
              <div>
                <p class="font-semibold text-gray-800 mb-1">
                  Certains projets n'ont pas pu être désarchivés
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
      fetchArchivedProjects();
    } finally {
      setIsRestoringAll(false);
    }
  };

  // 🔹 Format date
  const formatDate = (dateString) => {
    if (!dateString) return "Date inconnue";
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  // 🔹 Vérifier si tous les projets filtrés sont sélectionnés
  const allFilteredSelected = filteredProjects.length > 0 && 
    filteredProjects.every(project => selectedProjects.includes(project.id));

  // 🔹 Nombre de projets sélectionnés
  const selectedCount = selectedProjects.length;

  // 🔹 Skeleton loading component
  const SkeletonLoader = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {[...Array(6)].map((_, i) => (
        <div
          key={i}
          className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden animate-pulse"
        >
          <div className="w-full h-44 bg-gray-200" />
          <div className="p-5 space-y-4">
            <div className="h-5 bg-gray-200 rounded w-3/4" />
            <div className="space-y-2">
              <div className="h-3 bg-gray-200 rounded w-full" />
              <div className="h-3 bg-gray-200 rounded w-5/6" />
              <div className="h-3 bg-gray-200 rounded w-4/6" />
            </div>
            <div className="h-10 bg-gray-200 rounded-xl" />
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-7xl mx-auto"
      >
        {/* Header */}
        <div className="mb-8 md:mb-12">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
            <div>
              <motion.h1 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="text-3xl md:text-4xl font-bold text-aditya-dark mb-2 flex items-center gap-3"
              >
                <div className="p-3 bg-aditya-light rounded-xl">
                  <FaArchive className="text-2xl text-aditya-primary" />
                </div>
                Projets Archivés
              </motion.h1>
              <p className="text-gray-600">
                Gérez et restaurez vos projets archivés
              </p>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="relative flex-1 md:flex-none">
                <FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Rechercher un projet..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full md:w-64 pl-12 pr-4 py-3 bg-white rounded-xl border border-gray-200 
                           focus:outline-none focus:border-aditya-primary focus:ring-2 
                           focus:ring-aditya-primary/20 transition-all duration-300 
                           placeholder-gray-400 shadow-sm"
                />
              </div>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={fetchArchivedProjects}
                disabled={loading}
                className="p-3 bg-white rounded-xl border border-gray-200 hover:bg-gray-50 
                         hover:border-aditya-primary transition-all duration-300 shadow-sm
                         disabled:opacity-50 disabled:cursor-not-allowed"
                title="Actualiser"
              >
                <FaUndoAlt className={`text-aditya-primary ${loading ? 'animate-spin' : ''}`} />
              </motion.button>
            </div>
          </div>

          {/* Barre d'actions avec sélection */}
          <AnimatePresence>
            {(selectedCount > 0 || filteredProjects.length > 0) && !loading && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex flex-col sm:flex-row items-start sm:items-center justify-between 
                         gap-4 mb-6 p-4 bg-white rounded-2xl border border-gray-200 shadow-sm"
              >
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <div className="flex items-center gap-3">
                    {filteredProjects.length > 0 && (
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

                  </div>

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
                        Désarchivage en cours...
                      </>
                    ) : (
                      <>
                        <FaUndoAlt />
                        Désarchiver {selectedCount} projet{selectedCount > 1 ? 's' : ''}
                      </>
                    )}
                  </motion.button>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-aditya-light rounded-xl">
                  <FaArchive className="text-2xl text-aditya-primary" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Total archivés</p>
                  <p className="text-2xl font-bold text-aditya-dark">{projects.length}</p>
                </div>
              </div>
            </div>

            {/* Carte sélection */}
            {selectedCount > 0 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-gradient-to-r from-aditya-primary/10 to-aditya-secondary/10 
                         rounded-2xl p-5 border border-aditya-primary/20 shadow-sm"
              >
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-white rounded-xl">
                    <FaLayerGroup className="text-2xl text-aditya-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Projets sélectionnés</p>
                    <p className="text-2xl font-bold text-aditya-dark">{selectedCount}</p>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Carte filtrage */}
            <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-aditya-light rounded-xl">
                  <FaFilter className="text-2xl text-aditya-primary" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Résultats filtrés</p>
                  <p className="text-2xl font-bold text-aditya-dark">{filteredProjects.length}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Error State */}
        {error && !loading && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-8"
          >
            <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center">
              <FaExclamationTriangle className="text-4xl text-red-400 mx-auto mb-3" />
              <p className="text-red-600 font-medium mb-2">{error}</p>
              <button
                onClick={fetchArchivedProjects}
                className="inline-flex items-center gap-2 px-4 py-2 bg-red-100 text-red-700 
                         rounded-lg hover:bg-red-200 transition-colors duration-300"
              >
                <FaUndoAlt /> Réessayer
              </button>
            </div>
          </motion.div>
        )}

        {/* Loading State */}
        {loading && <SkeletonLoader />}

        {/* Empty State */}
        <AnimatePresence>
          {!loading && filteredProjects.length === 0 && projects.length === 0 && !error && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="text-center py-16"
            >
              <div className="w-24 h-24 mx-auto mb-6 bg-aditya-light rounded-full 
                            flex items-center justify-center">
                <FaArchive className="text-4xl text-aditya-primary" />
              </div>
              <h3 className="text-xl font-semibold text-gray-700 mb-2">
                Aucun projet archivé
              </h3>
              <p className="text-gray-500 max-w-md mx-auto">
                Tous vos projets sont actuellement actifs. 
                Les projets archivés apparaîtront ici.
              </p>
            </motion.div>
          )}

          {!loading && filteredProjects.length === 0 && projects.length > 0 && (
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
                Aucun projet ne correspond à votre recherche "{searchTerm}"
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Projects Grid */}
        <AnimatePresence>
          {!loading && filteredProjects.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
            >
              {filteredProjects.map((project) => {
                const isSelected = selectedProjects.includes(project.id);
                const isRestoring = restoringId === project.id;
                const projectName = project.nom || "Sans nom";

                return (
                  <motion.div
                    key={project.id}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    whileHover={{ 
                      y: -8,
                      transition: { duration: 0.2 }
                    }}
                    className={`group bg-white rounded-2xl shadow-lg border overflow-hidden 
                              flex flex-col transition-all duration-300 relative
                              ${isSelected 
                                ? 'border-aditya-primary ring-2 ring-aditya-primary/20' 
                                : 'border-gray-200 hover:border-aditya-primary/30'
                              }`}
                  >
                    {/* Checkbox de sélection */}
                    <div className="absolute top-4 right-4 z-10">
                      <button
                        onClick={() => handleSelectProject(project.id)}
                        className={`w-6 h-6 rounded flex items-center justify-center 
                                 transition-all duration-300 ${
                                   isSelected
                                     ? 'bg-aditya-primary text-white'
                                     : 'bg-white border border-gray-300 text-transparent hover:border-aditya-primary'
                                 }`}
                      >
                        {isSelected && <FaCheckCircle className="text-sm" />}
                      </button>
                    </div>

                    {/* Image Container */}
                    <div className="relative overflow-hidden h-48">
                      {project.image ? (
                        <img
                          src={`/storage/${project.image}`}
                          alt={projectName}
                          className="w-full h-full object-cover transition-transform duration-500 
                                   group-hover:scale-110"
                          onError={(e) => {
                            e.target.src = `https://via.placeholder.com/400x300/F56453/FFFFFF?text=${encodeURIComponent(projectName)}`;
                          }}
                        />
                      ) : (
                        <div className={`w-full h-full flex items-center justify-center
                                      transition-all duration-300 ${
                                        isSelected
                                          ? 'bg-gradient-to-br from-aditya-primary to-aditya-secondary'
                                          : 'bg-gradient-to-br from-gray-400 to-gray-600'
                                      }`}>
                          <span className="text-white text-2xl font-bold">
                            {projectName.charAt(0).toUpperCase()}
                          </span>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent 
                                    opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      
                      {/* Archived Badge */}
                      <div className="absolute top-4 left-4">
                        <span className="px-3 py-1 bg-gray-800/90 text-white text-xs font-semibold 
                                       rounded-full backdrop-blur-sm">
                          Archivé
                        </span>
                      </div>

                      {/* Badge sélection */}
                      {isSelected && (
                        <div className="absolute top-4 left-1/2 transform -translate-x-1/2">
                          <span className="px-3 py-1 bg-aditya-primary/90 text-white text-xs font-semibold 
                                         rounded-full backdrop-blur-sm">
                            Sélectionné
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Content */}
                    <div className="p-5 flex flex-col flex-1">
                      <div className="mb-3">
                        <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                          <FaCalendarAlt />
                          <span>{formatDate(project.created_at || project.createdAt)}</span>
                        </div>
                        <h2 className="text-xl font-bold text-aditya-dark mb-3 line-clamp-1">
                          {projectName}
                        </h2>
                        <p className="text-gray-600 text-sm line-clamp-3 mb-4 flex-1">
                          {project.description || "Aucune description"}
                        </p>
                      </div>

                      {/* Restore Button */}
                      <motion.button
                        onClick={() => handleRestore(project.id, projectName)}
                        disabled={isRestoring}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className={`mt-auto flex items-center justify-center gap-3 py-3 px-6 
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
                            <FaUndoAlt />
                            Désarchiver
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

        {/* Search Results Info */}
        {searchTerm && filteredProjects.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center mt-8 p-4 bg-white rounded-2xl shadow-sm border border-gray-200"
          >
            <p className="text-gray-600">
              <span className="font-semibold text-aditya-primary">{filteredProjects.length}</span> 
              {filteredProjects.length === 1 ? " projet trouvé" : " projets trouvés"} 
              {searchTerm && ` pour "${searchTerm}"`}
            </p>
            {selectedCount > 0 && (
              <p className="text-sm text-aditya-primary mt-2">
                ({selectedCount} sélectionné{selectedCount > 1 ? 's' : ''})
              </p>
            )}
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
ArchivedProjects.layout = page => <AdminLayout children={page} />;
export default ArchivedProjects;