import React, { useState, useEffect, useRef } from "react";
import { useForm, usePage, router } from "@inertiajs/react";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import {
  FiTrash2,
  FiEdit2,
  FiPlus,
  FiImage,
  FiFileText,
  FiFolder,
  FiUpload,
  FiCheck,
  FiX,
  FiEye,
  FiCalendar,
  FiArchive,
  FiRefreshCw,
  FiSearch,
  FiFilter,
  FiCheckSquare,
  FiSquare,
  FiCheckCircle,
  FiLayers
} from "react-icons/fi";
import { HiOutlinePhotograph, HiOutlineDocumentText } from "react-icons/hi";
import AdminLayout from "../layout";

const MySwal = withReactContent(Swal);

function AdminProjects({ projets: initialProjects }) {
  const { errors: pageErrors } = usePage().props;
  
  const [projects, setProjects] = useState(initialProjects || []);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState("all");
  const [previewImage, setPreviewImage] = useState(null);
  const [selectedProjects, setSelectedProjects] = useState([]);
  const [isBulkAction, setIsBulkAction] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  // Formulaire Add/Edit
  const { data, setData, post, processing, errors, reset } = useForm({
    id: null,
    nom: "",
    description: "",
    image: null,
    status: true // true = actif, false = archivé
  });

  const [isEditing, setIsEditing] = useState(false);
  const fileInputRef = useRef(null);

  // Format projects with additional data
  useEffect(() => {
    if (initialProjects) {
      const formattedProjects = initialProjects.map(project => ({
        ...project,
        createdAt: project.created_at ? new Date(project.created_at) : new Date(),
        updatedAt: project.updated_at ? new Date(project.updated_at) : new Date(),
        isArchived: project.status === false || project.status === 0 || project.status === '0'
      }));
      setProjects(formattedProjects);
    }
  }, [initialProjects]);

  // Filter and search projects
  const filteredProjects = projects.filter(project => {
    // Apply filter
    if (filter === "active" && project.isArchived) return false;
    if (filter === "archived" && !project.isArchived) return false;
    
    // Apply search
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      return (
        (project.nom || '').toLowerCase().includes(searchLower) ||
        (project.description || '').toLowerCase().includes(searchLower)
      );
    }
    
    return true;
  });

  // Handle individual project selection
  const handleSelectProject = (id) => {
    setSelectedProjects(prev => {
      if (prev.includes(id)) {
        return prev.filter(projectId => projectId !== id);
      } else {
        return [...prev, id];
      }
    });
  };

  // Select/Deselect all filtered projects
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

  const allFilteredSelected = filteredProjects.length > 0 && 
    filteredProjects.every(project => selectedProjects.includes(project.id));
  
  const selectedCount = selectedProjects.length;



  // Bulk restore selected projects
const handleBulkArchive = async () => {
  if (selectedProjects.length === 0) {
    await MySwal.fire({
      title: 'Aucune sélection',
      text: 'Veuillez sélectionner au moins un projet à archiver',
      icon: 'warning',
      confirmButtonColor: '#F56453',
      background: '#FFF6F1',
      color: '#000000'
    });
    return;
  }

  const result = await MySwal.fire({
    title: `Archiver ${selectedProjects.length} projet(s) ?`,
    icon: 'question',
    showCancelButton: true,
    confirmButtonText: 'Oui, archiver',
    cancelButtonText: 'Annuler',
    confirmButtonColor: '#F56453',
    cancelButtonColor: '#6b7280',
    reverseButtons: true
  });

  if (!result.isConfirmed) return;

  setIsBulkAction(true);

  router.post(
    '/projets/bulk-delete',
    { ids: selectedProjects },
    {
      preserveScroll: true,
      preserveState: true,

      onSuccess: () => {
        // Update local state (sans reload)
        setProjects(prev =>
          prev.map(project =>
            selectedProjects.includes(project.id)
              ? { ...project, status: false, isArchived: true }
              : project
          )
        );

        setSelectedProjects([]);

        MySwal.fire({
          icon: 'success',
          title: 'Archivage réussi',
          text: `${selectedProjects.length} projet(s) archivé(s)`,
          timer: 2000,
          showConfirmButton: false
        });
      },

      onError: () => {
        MySwal.fire({
          icon: 'error',
          title: 'Erreur',
          text: 'Impossible d’archiver les projets'
        });
      },

      onFinish: () => setIsBulkAction(false)
    }
  );
};

  // Handle form change
  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "image" && files && files[0]) {
      const file = files[0];
      setData(name, file);
      
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result);
      };
      reader.readAsDataURL(file);
    } else {
      setData(name, name === 'status' ? value === 'true' : value);
    }
  };

  // Handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsProcessing(true);
    
    // Créer FormData pour gérer l'image
    const formData = new FormData();
    formData.append('nom', data.nom);
    formData.append('description', data.description);
    formData.append('status', data.status ? '1' : '0');
    if (data.image && data.image instanceof File) {
      formData.append('image', data.image);
    }

    try {
      if (data.id) {
        // Edit project
        await router.post(`/projets/${data.id}`, {
          ...data,
          _method: 'PUT',
          image: data.image instanceof File ? data.image : undefined
        }, {
          preserveScroll: true,
          onSuccess: () => {
            MySwal.fire({
              icon: 'success',
              title: 'Projet modifié',
              text: 'Le projet a été modifié avec succès',
              confirmButtonColor: '#10b981',
              background: '#FFF6F1',
              color: '#000000',
              timer: 2000,
              showConfirmButton: false
            });
            resetForm();
          }
        });
      } else {
        // Add project
        await post('/projets', formData, {
          preserveScroll: true,
          onSuccess: () => {
            MySwal.fire({
              icon: 'success',
              title: 'Projet ajouté',
              text: 'Le projet a été ajouté avec succès',
              confirmButtonColor: '#10b981',
              background: '#FFF6F1',
              color: '#000000',
              timer: 2000,
              showConfirmButton: false
            });
            resetForm();
          }
        });
      }
      
    } catch (err) {
      console.error("Submit error:", err);
      MySwal.fire({
        icon: 'error',
        title: 'Erreur',
        text: 'Une erreur est survenue lors de l\'enregistrement',
        confirmButtonColor: '#ef4444',
        background: '#FFF6F1',
        color: '#000000'
      });
    } finally {
      setIsProcessing(false);
    }
  };

  // Reset form
  const resetForm = () => {
    reset({
      id: null,
      nom: "",
      description: "",
      image: null,
      status: true
    });
    setIsEditing(false);
    setPreviewImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Edit project
  const handleEdit = (project) => {
    setData({
      id: project.id,
      nom: project.nom || "",
      description: project.description || "",
      image: null,
      status: !project.isArchived
    });
    
    setIsEditing(true);
    
    // Afficher l'image actuelle si elle existe
    if (project.image) {
      const imageUrl = project.image.startsWith('http') 
        ? project.image 
        : project.image.startsWith('/') 
          ? project.image 
          : `/storage/${project.image}`;
      setPreviewImage(imageUrl);
    }
    
    // Scroll to form
    setTimeout(() => {
      const formElement = document.getElementById('project-form');
      if (formElement) {
        formElement.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
  };

  // Archive project
  const handleArchive = async (id) => {
    const result = await MySwal.fire({
      title: 'Archiver le projet',
      text: "Êtes-vous sûr de vouloir archiver ce projet ?",
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Oui, archiver',
      cancelButtonText: 'Annuler',
      confirmButtonColor: '#F56453',
      cancelButtonColor: '#6b7280',
      background: '#FFF6F1',
      color: '#000000'
    });

    if (!result.isConfirmed) return;

    try {
      await router.delete(`/projets/${id}`, {
        status: false
      }, {
        preserveScroll: true,
        preserveState: true,
        onSuccess: () => {
          // Mettre à jour localement
          setProjects(prev => prev.map(p => 
            p.id === id ? { ...p, isArchived: true, status: false } : p
          ));
          
          MySwal.fire({
            icon: 'success',
            title: 'Archivé',
            text: 'Le projet a été archivé avec succès',
            confirmButtonColor: '#10b981',
            background: '#FFF6F1',
            color: '#000000',
            timer: 2000,
            showConfirmButton: false
          });
        }
      });
      
    } catch (err) {
      console.error("Archive error:", err);
      MySwal.fire({
        icon: 'error',
        title: 'Erreur',
        text: 'Impossible d\'archiver le projet',
        confirmButtonColor: '#ef4444',
        background: '#FFF6F1',
        color: '#000000'
      });
    }
  };

  // Restore project
  const handleRestore = async (id) => {
    try {
      await router.put(`/projets/${id}`, {
        status: true
      }, {
        preserveScroll: true,
        preserveState: true,
        onSuccess: () => {
          // Mettre à jour localement
          setProjects(prev => prev.map(p => 
            p.id === id ? { ...p, isArchived: false, status: true } : p
          ));
          
          MySwal.fire({
            icon: 'success',
            title: 'Restauré',
            text: 'Le projet a été restauré avec succès',
            confirmButtonColor: '#10b981',
            background: '#FFF6F1',
            color: '#000000',
            timer: 2000,
            showConfirmButton: false
          });
        }
      });
      
    } catch (err) {
      console.error("Restore error:", err);
      MySwal.fire({
        icon: 'error',
        title: 'Erreur',
        text: 'Impossible de restaurer le projet',
        confirmButtonColor: '#ef4444',
        background: '#FFF6F1',
        color: '#000000'
      });
    }
  };

  // View project details
  const viewProjectDetails = (project) => {
    const createdAt = new Date(project.createdAt);
    const formattedDate = `${createdAt.getDate().toString().padStart(2, '0')}/${(createdAt.getMonth() + 1).toString().padStart(2, '0')}/${createdAt.getFullYear()}`;
    
    const imageUrl = project.image 
      ? (project.image.startsWith('http') 
          ? project.image 
          : project.image.startsWith('/') 
            ? project.image 
            : `/storage/${project.image}`)
      : null;
    
    MySwal.fire({
      title: project.nom,
      html: `
        <div class="text-left">
          ${imageUrl ? `
            <img src="${imageUrl}" 
                 alt="${project.nom}" 
                 class="w-full h-48 object-cover rounded-xl mb-4" />
          ` : ''}
          <p class="text-gray-700 mb-4">${project.description || "Aucune description"}</p>
          <div class="grid grid-cols-2 gap-4 text-sm text-gray-600">
            <div class="flex items-center gap-2">
              <i class="text-gray-500">📅</i>
              <span>Créé le ${formattedDate}</span>
            </div>
            <div class="flex items-center gap-2">
              <i class="text-gray-500">${project.isArchived ? '📁' : '📂'}</i>
              <span>${project.isArchived ? 'Archivé' : 'Actif'}</span>
            </div>
          </div>
        </div>
      `,
      showCloseButton: true,
      showConfirmButton: false,
      background: '#FFF6F1',
      color: '#000000',
      width: '600px'
    });
  };

  // Stats
  const stats = {
    total: projects.length,
    active: projects.filter(p => !p.isArchived).length,
    archived: projects.filter(p => p.isArchived).length
  };

  const hasSelectedArchived = selectedProjects.some(id => 
    projects.find(p => p.id === id)?.isArchived
  );
  
  const hasSelectedActive = selectedProjects.some(id => 
    projects.find(p => p.id === id) && !projects.find(p => p.id === id)?.isArchived
  );

  return (
    <div className="min-h-screen bg-aditya-light p-4 md:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-aditya-dark flex items-center gap-3">
                <FiFolder className="text-aditya-primary" />
                Gestion des Projets
              </h1>
              <p className="text-gray-600 mt-2">
                Gérez vos projets et leurs contenus
              </p>
            </div>
            
            {/* Stats */}
            <div className="flex flex-wrap gap-4">
              <div className="bg-white px-4 py-3 rounded-2xl shadow-lg border border-gray-200">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-aditya-light flex items-center justify-center">
                    <FiFolder className="text-aditya-primary w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Total</p>
                    <p className="text-2xl font-bold text-aditya-dark">{stats.total}</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-white px-4 py-3 rounded-2xl shadow-lg border border-gray-200">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-aditya-light flex items-center justify-center">
                    <FiCheck className="text-aditya-secondary w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Actifs</p>
                    <p className="text-2xl font-bold text-aditya-dark">{stats.active}</p>
                  </div>
                </div>
              </div>

              {/* Selection Stats */}
              {selectedCount > 0 && (
                <div className="bg-gradient-to-r from-aditya-primary to-aditya-secondary px-4 py-3 rounded-2xl shadow-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                      <FiLayers className="text-white w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm text-white/90">Sélectionnés</p>
                      <p className="text-2xl font-bold text-white">{selectedCount}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar - Formulaire */}
          <div className="lg:col-span-1">
            <div id="project-form" className="bg-white rounded-2xl shadow-xl p-6 sticky top-8 border border-gray-200">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-aditya-dark flex items-center gap-2">
                  {isEditing ? "Modifier Projet" : "Nouveau Projet"}
                </h2>
                {isEditing && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="flex items-center gap-1 px-3 py-1.5 text-sm bg-aditya-light text-aditya-dark rounded-lg hover:bg-aditya-light/80 transition"
                  >
                    <FiX />
                    Annuler
                  </button>
                )}
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Image Preview */}
                {previewImage && (
                  <div className="relative mb-4">
                    <img
                      src={previewImage}
                      alt="Preview"
                      className="w-full h-48 object-cover rounded-xl border-2 border-dashed border-gray-300"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setPreviewImage(null);
                        setData('image', null);
                        if (fileInputRef.current) fileInputRef.current.value = "";
                      }}
                      className="absolute top-2 right-2 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition"
                    >
                      <FiX />
                    </button>
                    <div className="absolute bottom-2 left-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                      {isEditing ? "Image actuelle - laissez vide pour conserver" : "Nouvelle image"}
                    </div>
                  </div>
                )}

                {/* Nom */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nom du projet *
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <FiFileText className="text-gray-400" />
                    </div>
                    <input
                      type="text"
                      name="nom"
                      value={data.nom}
                      onChange={handleChange}
                      required
                      className="pl-10 w-full bg-aditya-light border border-gray-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-aditya-primary focus:border-aditya-primary text-aditya-dark transition"
                      placeholder="Nom du projet"
                    />
                  </div>
                  {errors.nom && <p className="text-red-500 text-sm mt-1">{errors.nom}</p>}
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description *
                  </label>
                  <div className="relative">
                    <div className="absolute top-3 left-3 pointer-events-none">
                      <HiOutlineDocumentText className="text-gray-400" />
                    </div>
                    <textarea
                      name="description"
                      value={data.description}
                      onChange={handleChange}
                      required
                      rows="4"
                      className="pl-10 w-full bg-aditya-light border border-gray-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-aditya-primary focus:border-aditya-primary text-aditya-dark transition"
                      placeholder="Description du projet"
                    />
                  </div>
                  {errors.description && <p className="text-red-500 text-sm mt-1">{errors.description}</p>}
                </div>

                {/* Image Upload */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {isEditing ? "Nouvelle image (optionnel)" : "Image du projet"}
                  </label>
                  <div className="relative">
                    <input
                      ref={fileInputRef}
                      type="file"
                      name="image"
                      onChange={handleChange}
                      accept="image/*"
                      className="hidden"
                      id="file-upload"
                    />
                    <label
                      htmlFor="file-upload"
                      className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-aditya-primary transition bg-aditya-light/50"
                    >
                      <FiUpload className="w-8 h-8 text-gray-400 mb-2" />
                      <span className="text-sm text-gray-500">
                        Cliquez pour {isEditing ? "changer" : "télécharger"} une image
                      </span>
                      <span className="text-xs text-gray-400 mt-1">
                        PNG, JPG, WEBP (max. 5MB)
                      </span>
                    </label>
                  </div>
                  {errors.image && <p className="text-red-500 text-sm mt-1">{errors.image}</p>}
                </div>

                {/* Status */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Statut
                  </label>
                  <select
                    name="status"
                    value={data.status ? 'true' : 'false'}
                    onChange={handleChange}
                    className="w-full bg-aditya-light border border-gray-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-aditya-primary focus:border-aditya-primary text-aditya-dark transition"
                  >
                    <option value="true">Actif</option>
                    <option value="false">Archivé</option>
                  </select>
                  {errors.status && <p className="text-red-500 text-sm mt-1">{errors.status}</p>}
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={processing || isProcessing}
                  className={`w-full flex items-center justify-center gap-3 py-3.5 rounded-xl font-bold text-white transition-all duration-200 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none ${
                    isEditing 
                      ? 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600' 
                      : 'bg-gradient-to-r from-aditya-primary to-aditya-secondary hover:from-aditya-primary/90 hover:to-aditya-secondary/90'
                  } shadow-lg`}
                >
                  {processing || isProcessing ? (
                    <>
                      <FiRefreshCw className="animate-spin" />
                      {isEditing ? "Modification..." : "Ajout..."}
                    </>
                  ) : (
                    <>
                      
                      {isEditing ? "Modifier le projet" : "Ajouter le projet"}
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* Main Content - Liste des projets */}
          <div className="lg:col-span-3">
            {/* Bulk Actions Bar */}
            {selectedCount > 0 && (
              <div className="bg-gradient-to-r from-aditya-primary to-aditya-secondary rounded-2xl shadow-lg p-4 mb-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-3">
                      <FiLayers className="text-white text-xl" />
                      <div>
                        <p className="text-white/90 text-sm">Projets sélectionnés</p>
                        <p className="text-2xl font-bold text-white">{selectedCount}</p>
                      </div>
                    </div>
                    
                    <button
                      type="button"
                      onClick={() => setSelectedProjects([])}
                      className="flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-xl transition"
                    >
                      <FiX />
                      
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    {hasSelectedActive && (
                      <button
                        type="button"
                        onClick={handleBulkArchive}
                        disabled={isBulkAction}
                        className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white rounded-xl font-medium transition-all duration-200 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <FiArchive />
                        Archiver {selectedCount}
                      </button>
                    )}
                    
                    {hasSelectedArchived && (
                      <button
                        type="button"
                        onClick={handleBulkRestore}
                        disabled={isBulkAction}
                        className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-500 to-green-500 hover:from-emerald-600 hover:to-green-600 text-white rounded-xl font-medium transition-all duration-200 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <FiRefreshCw />
                        Restaurer {selectedCount}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Search and Filter Bar */}
            <div className="bg-white rounded-2xl shadow-lg p-4 mb-6 border border-gray-200">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  {/* Select All */}
                  {filteredProjects.length > 0 && (
                    <button
                      type="button"
                      onClick={handleSelectAll}
                      className="flex items-center gap-2 px-4 py-2 bg-aditya-light hover:bg-aditya-light/80 text-aditya-dark rounded-xl transition"
                    >
                      {allFilteredSelected ? (
                        <FiCheckSquare className="text-aditya-primary" />
                      ) : (
                        <FiSquare className="text-gray-400" />
                      )}
                      <span className="font-medium">
                        {allFilteredSelected ? 'Tout désélectionner' : 'Tout sélectionner'}
                      </span>
                    </button>
                  )}

                  {/* Search */}
                  <div className="relative flex-1 max-w-md">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <FiSearch className="text-gray-400" />
                    </div>
                    <input
                      type="text"
                      placeholder="Rechercher un projet..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 w-full bg-aditya-light border border-gray-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-aditya-primary focus:border-aditya-primary text-aditya-dark transition"
                    />
                  </div>
                </div>

                {/* Filter Buttons */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setFilter("all")}
                    className={`px-4 py-2 rounded-xl font-medium transition ${
                      filter === "all" 
                        ? "bg-gradient-to-r from-aditya-primary to-aditya-secondary text-white" 
                        : "bg-aditya-light text-aditya-dark hover:bg-aditya-light/80"
                    }`}
                  >
                    Tous ({stats.total})
                  </button>
                  <button
                    type="button"
                    onClick={() => setFilter("active")}
                    className={`px-4 py-2 rounded-xl font-medium transition ${
                      filter === "active" 
                        ? "bg-gradient-to-r from-emerald-500 to-green-500 text-white" 
                        : "bg-aditya-light text-aditya-dark hover:bg-aditya-light/80"
                    }`}
                  >
                    Actifs ({stats.active})
                  </button>
                  <button
                    type="button"
                    onClick={() => setFilter("archived")}
                    className={`px-4 py-2 rounded-xl font-medium transition ${
                      filter === "archived" 
                        ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white" 
                        : "bg-aditya-light text-aditya-dark hover:bg-aditya-light/80"
                    }`}
                  >
                    Archivés ({stats.archived})
                  </button>
                </div>
              </div>
            </div>

            {/* Projects Grid */}
            {loading ? (
              <div className="flex justify-center items-center py-20">
                <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-aditya-primary"></div>
              </div>
            ) : filteredProjects.length === 0 ? (
              <div className="bg-white rounded-2xl shadow-lg p-12 text-center border border-gray-200">
                <FiFolder className="w-20 h-20 text-gray-300 mx-auto mb-6" />
                <h3 className="text-2xl font-bold text-gray-700 mb-2">
                  Aucun projet trouvé
                </h3>
                <p className="text-gray-500">
                  {searchTerm || filter !== "all" 
                    ? "Aucun projet ne correspond à votre recherche" 
                    : "Commencez par ajouter votre premier projet"}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredProjects.map((project) => {
                  const isSelected = selectedProjects.includes(project.id);
                  const imageUrl = project.image 
                    ? (project.image.startsWith('http') 
                        ? project.image 
                        : project.image.startsWith('/') 
                          ? project.image 
                          : `/storage/${project.image}`)
                    : null;
                  
                  return (
                    <div
                      key={project.id}
                      className={`group bg-white rounded-2xl shadow-lg overflow-hidden border-2 transition-all duration-300 transform hover:-translate-y-1 hover:shadow-2xl ${
                        isSelected
                          ? "border-aditya-primary ring-2 ring-aditya-primary/20"
                          : project.isArchived 
                            ? "border-amber-200" 
                            : "border-gray-200"
                      }`}
                    >
                      {/* Project Image */}
                      <div className="relative h-48 overflow-hidden">
                        {imageUrl ? (
                          <img
                            src={imageUrl}
                            alt={project.nom}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            onError={(e) => {
                              e.target.src = 'https://via.placeholder.com/400x300?text=Image+Non+Disponible';
                            }}
                          />
                        ) : (
                          <div className={`w-full h-full flex items-center justify-center transition-all duration-300 ${
                            isSelected
                              ? "bg-gradient-to-br from-aditya-light to-aditya-light/80"
                              : "bg-gradient-to-br from-gray-100 to-gray-200"
                          }`}>
                            <HiOutlinePhotograph className="w-16 h-16 text-gray-300" />
                          </div>
                        )}
                        
                        {/* Selection Checkbox */}
                        <button
                          type="button"
                          onClick={() => handleSelectProject(project.id)}
                          className={`absolute top-4 left-4 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 ${
                            isSelected
                              ? "bg-aditya-primary text-white"
                              : "bg-white/80 text-gray-400 hover:bg-white hover:text-aditya-primary"
                          }`}
                        >
                          {isSelected ? <FiCheckCircle className="w-5 h-5" /> : <FiCheckCircle className="w-5 h-5" />}
                        </button>
                        
                        {/* Status Badge */}
                        <div className={`absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-bold ${
                          project.isArchived
                            ? "bg-amber-500 text-white"
                            : "bg-emerald-500 text-white"
                        }`}>
                          {project.isArchived ? "Archivé" : "Actif"}
                        </div>
                        
                        {/* View Button */}
                        <button
                          type="button"
                          onClick={() => viewProjectDetails(project)}
                          className="absolute bottom-4 left-4 w-10 h-10 bg-black/50 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-black/70"
                        >
                          <FiEye />
                        </button>
                      </div>

                      {/* Project Content */}
                      <div className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <h3 className="text-xl font-bold text-aditya-dark mb-2 line-clamp-1">
                              {project.nom}
                            </h3>
                            <p className="text-gray-600 line-clamp-2 text-sm mb-4">
                              {project.description || "Aucune description"}
                            </p>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex justify-between pt-4 border-t border-gray-100">
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleEdit(project)}
                              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white rounded-xl transition-all duration-200 transform hover:scale-105"
                            >
                              <FiEdit2 />
                              
                            </button>
                            
                            {project.isArchived ? (
                              <button
                                type="button"
                                onClick={() => handleRestore(project.id)}
                                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-500 to-green-500 hover:from-emerald-600 hover:to-green-600 text-white rounded-xl transition-all duration-200 transform hover:scale-105"
                              >
                                <FiRefreshCw />
                                Restaurer
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleArchive(project.id)}
                                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white rounded-xl transition-all duration-200 transform hover:scale-105"
                              >
                                <FiArchive />
                                
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Définir le layout pour Inertia
AdminProjects.layout = page => <AdminLayout children={page} />;

export default AdminProjects;