// resources/js/Pages/Admin/Contacts.jsx
import React, { useState, useEffect } from "react";
import { Inertia } from "@inertiajs/inertia";
import { usePage } from "@inertiajs/inertia-react";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import {
  FiMail,
  FiUser,
  FiMessageSquare,
  FiSend,
  FiArchive,
  FiClock,
  FiAlertCircle,
  FiCheckCircle,
  FiTrash2,
  FiEye,
  FiCornerUpLeft,
  FiSearch,
  FiFilter,
  FiCheckSquare,
  FiSquare,
  FiCheck,
  FiX,
  FiLayers,
  FiRefreshCw
} from "react-icons/fi";
import { HiOutlineMailOpen, HiOutlineMail } from "react-icons/hi";
import AdminLayout from "../layout";

const MySwal = withReactContent(Swal);

function Contacts({ contacts: initialContacts }) {
  const [messages, setMessages] = useState(initialContacts || []);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [reply, setReply] = useState("");
  const [loading, setLoading] = useState(false);
  const [archiveLoading, setArchiveLoading] = useState(false);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedMessages, setSelectedMessages] = useState([]);
  const [isBulkAction, setIsBulkAction] = useState(false);

  // Format date function
  const formatDate = (dateString) => {
    if (!dateString) return 'Date inconnue';
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Mark message as read (fonction optionnelle - à implémenter côté backend si nécessaire)
  const markAsRead = async (id) => {
    try {
      // Route optionnelle - si vous n'avez pas cette route, commentez cette ligne
      // await Inertia.patch(`/contacts/${id}/read`);
    } catch (error) {
      console.error("Failed to mark as read:", error);
    }
  };

  // Show message details
  const showMessage = async (id) => {
    const message = messages.find(msg => msg.id === id);
    if (message) {
      setSelectedMessage(message);
      setReply("");
      
      // Mark as read if not already read
      if (!message.isRead) {
        await markAsRead(id);
        setMessages(prev => prev.map(msg => 
          msg.id === id ? { ...msg, isRead: true } : msg
        ));
      }
    }
  };

  // Archive single message
  const deleteMessage = async (id) => {
    const result = await MySwal.fire({
      title: 'Supprimer le message',
      text: "Êtes-vous sûr de vouloir supprimer ce message ?",
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Oui, supprimer',
      cancelButtonText: 'Annuler',
      confirmButtonColor: '#F56453',
      cancelButtonColor: '#6b7280',
      background: '#FFF6F1',
      color: '#000000',
      customClass: {
        popup: 'rounded-2xl',
        confirmButton: 'px-6 py-2',
        cancelButton: 'px-6 py-2'
      }
    });

    if (!result.isConfirmed) return;

    try {
      setArchiveLoading(true);
      // Utilisez la même route que dans votre code original
      await Inertia.delete(`/contacts/${id}`);
      
      setSelectedMessage(null);
      setMessages(prev => prev.filter(msg => msg.id !== id));
      
      MySwal.fire({
        icon: 'success',
        title: 'Supprimé',
        text: 'Le message a été supprimé avec succès',
        confirmButtonColor: '#10b981',
        background: '#FFF6F1',
        color: '#000000',
        timer: 2000,
        showConfirmButton: false
      });
    } catch (err) {
      console.error(err);
      MySwal.fire({
        icon: 'error',
        title: 'Erreur',
        text: 'Impossible de supprimer le message',
        confirmButtonColor: '#ef4444',
        background: '#FFF6F1',
        color: '#000000'
      });
    } finally {
      setArchiveLoading(false);
    }
  };

  // Send reply
  const sendReply = async () => {
    if (!reply.trim()) {
      MySwal.fire({
        icon: 'warning',
        title: 'Message vide',
        text: 'Veuillez écrire une réponse',
        confirmButtonColor: '#F27D51',
        background: '#FFF6F1',
        color: '#000000',
        timer: 2000,
        showConfirmButton: false
      });
      return;
    }

    setLoading(true);
    try {
      // Vérifiez que cette route existe dans votre Laravel
      await Inertia.post(`/contacts/${selectedMessage.id}/reply`, {
        reponse: reply,
      });
      
      setReply("");
      
      MySwal.fire({
        icon: 'success',
        title: 'Envoyé',
        text: 'Votre réponse a été envoyée avec succès',
        confirmButtonColor: '#10b981',
        background: '#FFF6F1',
        color: '#000000',
        timer: 2000,
        showConfirmButton: false
      });
    } catch (err) {
      console.error(err);
      MySwal.fire({
        icon: 'error',
        title: 'Erreur',
        text: 'Impossible d\'envoyer la réponse',
        confirmButtonColor: '#ef4444',
        background: '#FFF6F1',
        color: '#000000'
      });
    } finally {
      setLoading(false);
    }
  };

  // Handle individual message selection
  const handleSelectMessage = (id) => {
    setSelectedMessages(prev => {
      if (prev.includes(id)) {
        return prev.filter(messageId => messageId !== id);
      } else {
        return [...prev, id];
      }
    });
  };

  // Select/Deselect all filtered messages
  const handleSelectAll = () => {
    const filteredIds = filteredMessages.map(msg => msg.id);
    
    // If all are already selected, deselect all
    const allSelected = filteredIds.every(id => selectedMessages.includes(id));
    
    if (allSelected) {
      setSelectedMessages(prev => prev.filter(id => !filteredIds.includes(id)));
    } else {
      setSelectedMessages(prev => {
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

  // Bulk delete selected messages
  const handleBulkDelete = async () => {
    if (selectedMessages.length === 0) {
      await MySwal.fire({
        title: 'Aucune sélection',
        text: 'Veuillez sélectionner au moins un message à supprimer',
        icon: 'warning',
        confirmButtonColor: '#F27D51',
        background: '#FFF6F1',
        color: '#000000'
      });
      return;
    }

    const selectedNames = messages
      .filter(m => selectedMessages.includes(m.id))
      .map(m => `${m.nom} ${m.prenom}` || "Anonyme")
      .slice(0, 3);

    const result = await MySwal.fire({
      title: `Supprimer ${selectedMessages.length} message${selectedMessages.length > 1 ? 's' : ''} ?`,
      html: `
        <div class="text-left">
          <p class="mb-3">Ces messages seront supprimés :</p>
          <ul class="list-disc pl-5 mb-4">
            ${selectedNames.map(name => `<li class="text-gray-700">${name}</li>`).join('')}
            ${selectedMessages.length > 3 ? `<li class="text-gray-500">... et ${selectedMessages.length - 3} autres</li>` : ''}
          </ul>
          <p class="text-sm text-gray-600">Cette action est irréversible.</p>
        </div>
      `,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: `Oui, supprimer ${selectedMessages.length}`,
      cancelButtonText: 'Annuler',
      confirmButtonColor: '#F27D51',
      cancelButtonColor: '#6b7280',
      background: '#FFF6F1',
      color: '#000000',
      reverseButtons: true
    });

    if (!result.isConfirmed) return;

    setIsBulkAction(true);
    try {
      
      
        Inertia.post('/contacts/bulk-delete', { ids: selectedMessages })
      
      
      
      
      
      
      await MySwal.fire({
        icon: 'success',
        title: `Suppression réussie !`,
        html: `
          <div class="text-center">
            <div class="text-5xl mb-4">🎉</div>
            <p class="text-lg font-semibold text-gray-800 mb-2">
              ${selectedMessages.length} message${selectedMessages.length > 1 ? 's' : ''} supprimé${selectedMessages.length > 1 ? 's' : ''}
            </p>
            <p class="text-gray-600">
              Les messages ont été supprimés avec succès
            </p>
          </div>
        `,
        timer: 2500,
        showConfirmButton: false,
        background: '#FFF6F1',
        color: '#000000'
      });

      // Mettre à jour les messages et réinitialiser la sélection
      setMessages(prev => prev.filter(msg => !selectedMessages.includes(msg.id)));
      setSelectedMessages([]);
      if (selectedMessage && selectedMessages.includes(selectedMessage.id)) {
        setSelectedMessage(null);
      }
      
    } catch (err) {
      console.error("Bulk delete error:", err);
      await MySwal.fire({
        icon: 'error',
        title: 'Erreur',
        text: 'Impossible de supprimer certains messages',
        confirmButtonColor: '#ef4444',
        background: '#FFF6F1',
        color: '#000000'
      });
    } finally {
      setIsBulkAction(false);
    }
  };

  // Filter and search messages
  const filteredMessages = messages.filter(msg => {
    // Apply filter
    if (filter === "unread" && msg.isRead) return false;
    if (filter === "archived" && !msg.archived) return false;
    
    // Apply search
    if (search) {
      const searchLower = search.toLowerCase();
      return (
        (msg.nom?.toLowerCase().includes(searchLower) || '') ||
        (msg.prenom?.toLowerCase().includes(searchLower) || '') ||
        (msg.email?.toLowerCase().includes(searchLower) || '') ||
        (msg.sujet?.toLowerCase().includes(searchLower) || '') ||
        (msg.message?.toLowerCase().includes(searchLower) || '')
      );
    }
    
    return true;
  });

  const unreadCount = messages.filter(msg => !msg.isRead).length;
  const allFilteredSelected = filteredMessages.length > 0 && 
    filteredMessages.every(msg => selectedMessages.includes(msg.id));

  return (
    <div className="min-h-screen bg-aditya-light p-4 md:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-aditya-dark flex items-center gap-3">
                <FiMail className="text-aditya-primary" />
                Centre de Messages
              </h1>
              <p className="text-gray-600 mt-2">
                Gérez et répondez aux messages des visiteurs
              </p>
            </div>

            {/* Stats */}
            <div className="flex flex-wrap gap-4">
              <div className="bg-white px-4 py-3 rounded-2xl shadow-lg border border-gray-200">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-aditya-light flex items-center justify-center">
                    <FiMail className="text-aditya-primary w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Total</p>
                    <p className="text-2xl font-bold text-aditya-dark">{messages.length}</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-white px-4 py-3 rounded-2xl shadow-lg border border-gray-200">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-aditya-light flex items-center justify-center">
                    <HiOutlineMailOpen className="text-aditya-secondary w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Non lus</p>
                    <p className="text-2xl font-bold text-aditya-dark">{unreadCount}</p>
                  </div>
                </div>
              </div>

              {/* Selection Stats */}
              {selectedMessages.length > 0 && (
                <div className="bg-gradient-to-r from-aditya-primary to-aditya-secondary px-4 py-3 rounded-2xl shadow-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                      <FiLayers className="text-white w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm text-white/90">Sélectionnés</p>
                      <p className="text-2xl font-bold text-white">{selectedMessages.length}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bulk Actions Bar */}
        {selectedMessages.length > 0 && (
          <div className="bg-gradient-to-r from-aditya-primary to-aditya-secondary rounded-2xl shadow-lg p-4 mb-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-3">
                  <FiLayers className="text-white text-xl" />
                  <div>
                    <p className="text-white/90 text-sm">Messages sélectionnés</p>
                    <p className="text-2xl font-bold text-white">{selectedMessages.length}</p>
                  </div>
                </div>
                
                <button
                  onClick={() => setSelectedMessages([])}
                  className="flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-xl transition"
                >
                  <FiX />
                  Annuler
                </button>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  onClick={handleBulkDelete}
                  disabled={isBulkAction}
                  className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white rounded-xl font-medium transition-all duration-200 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isBulkAction ? (
                    <FiRefreshCw className="animate-spin" />
                  ) : (
                    <FiTrash2 />
                  )}
                  Supprimer {selectedMessages.length}
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Sidebar - Messages List */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-200">
              {/* Stats and Filters */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-aditya-dark flex items-center gap-2">
                    <HiOutlineMail />
                    Messages 
                    {selectedMessages.length > 0 && (
                      <span className="bg-aditya-primary text-white text-xs font-bold px-2 py-1 rounded-full">
                        {selectedMessages.length}
                      </span>
                    )}
                  </h2>
                  <button
                    onClick={() => Inertia.reload()}
                    className="p-2 bg-aditya-light rounded-lg hover:bg-aditya-light/80 transition"
                    title="Actualiser"
                  >
                    <FiRefreshCw className="text-aditya-dark" />
                  </button>
                </div>

                {/* Select All Button */}
                {filteredMessages.length > 0 && (
                  <div className="mb-4">
                    <button
                      onClick={handleSelectAll}
                      className="flex items-center gap-2 px-4 py-2 w-full bg-aditya-light hover:bg-aditya-light/80 text-aditya-dark rounded-xl transition"
                    >
                      {allFilteredSelected ? (
                        <FiCheckSquare className="text-aditya-primary text-lg" />
                      ) : (
                        <FiSquare className="text-gray-400 text-lg" />
                      )}
                      <span className="font-medium">
                        {allFilteredSelected ? 'Tout désélectionner' : 'Tout sélectionner'}
                      </span>
                    </button>
                  </div>
                )}

                {/* Search and Filter */}
                <div className="space-y-4">
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Rechercher un message..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-aditya-light border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-aditya-primary text-aditya-dark"
                    />
                    <FiSearch className="absolute left-3 top-3 text-gray-400" />
                  </div>
                </div>
              </div>

              {/* Messages List */}
              <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                {loading ? (
                  <div className="flex justify-center items-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-aditya-primary"></div>
                  </div>
                ) : filteredMessages.length === 0 ? (
                  <div className="text-center py-12">
                    <FiAlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">
                      {search ? "Aucun message correspondant" : "Aucun message"}
                    </p>
                  </div>
                ) : (
                  filteredMessages.map((msg) => {
                    const isSelected = selectedMessages.includes(msg.id);
                    
                    return (
                      <div
                        key={msg.id}
                        onClick={() => showMessage(msg.id)}
                        className={`group p-4 rounded-xl cursor-pointer transition-all duration-300 transform hover:scale-[1.02] relative ${
                          selectedMessage?.id === msg.id
                            ? "bg-gradient-to-r from-aditya-light to-aditya-light/80 border-2 border-aditya-primary shadow-lg"
                            : isSelected
                              ? "bg-gradient-to-r from-aditya-light/80 to-aditya-light/60 border-2 border-aditya-primary"
                              : "bg-aditya-light hover:bg-aditya-light/80 border border-gray-200"
                        } ${!msg.isRead ? "border-l-4 border-l-aditya-primary" : ""}`}
                      >
                        {/* Selection Checkbox */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSelectMessage(msg.id);
                          }}
                          className={`absolute top-3 left-3 w-5 h-5 rounded flex items-center justify-center transition-all duration-200 ${
                            isSelected
                              ? "bg-aditya-primary text-white"
                              : "bg-white border border-gray-300 text-transparent hover:border-aditya-primary"
                          }`}
                        >
                          {isSelected && <FiCheck className="text-xs" />}
                        </button>

                        <div className="flex items-start justify-between pl-8">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <FiUser className={`flex-shrink-0 ${
                                !msg.isRead ? "text-aditya-primary" : "text-gray-400"
                              }`} />
                              <h3 className={`font-bold truncate ${
                                !msg.isRead 
                                  ? "text-aditya-dark" 
                                  : "text-gray-700"
                              }`}>
                                {msg.nom || ''} {msg.prenom || ''}
                              </h3>
                            </div>
                            <p className="text-sm font-semibold text-aditya-dark truncate mt-1">
                              {msg.sujet || 'Sans sujet'}
                            </p>
                            <p className="text-xs text-gray-500 truncate mt-1">
                              {msg.email || 'Aucun email'}
                            </p>
                            <div className="flex items-center gap-3 mt-2">
                              <span className="flex items-center gap-1 text-xs text-gray-500">
                                <FiClock />
                                {formatDate(msg.created_at)}
                              </span>
                              {!msg.isRead && (
                                <span className="text-xs bg-aditya-light text-aditya-primary px-2 py-0.5 rounded-full border border-aditya-primary">
                                  Nouveau
                                </span>
                              )}
                            </div>
                          </div>
                          <div className={`ml-3 p-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity ${
                            selectedMessage?.id === msg.id 
                              ? "bg-aditya-light" 
                              : "bg-gray-100"
                          }`}>
                            <FiCornerUpLeft className="text-gray-600" />
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* Main Content - Message Details */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8 h-full border border-gray-200">
              {!selectedMessage ? (
                <div className="flex flex-col items-center justify-center h-full py-16 text-center">
                  <HiOutlineMail className="w-24 h-24 text-gray-300 mb-6" />
                  <h3 className="text-2xl font-bold text-gray-700 mb-2">
                    {selectedMessages.length > 0 ? `${selectedMessages.length} message${selectedMessages.length > 1 ? 's' : ''} sélectionné${selectedMessages.length > 1 ? 's' : ''}` : 'Sélectionnez un message'}
                  </h3>
                  <p className="text-gray-500 max-w-md">
                    {selectedMessages.length > 0 
                      ? "Utilisez le bouton 'Supprimer' ci-dessus pour supprimer tous les messages sélectionnés" 
                      : "Choisissez un message dans la liste pour voir les détails et y répondre"}
                  </p>
                </div>
              ) : (
                <>
                  {/* Message Header */}
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-8 pb-6 border-b border-gray-200">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-aditya-primary to-aditya-secondary rounded-xl flex items-center justify-center">
                          <span className="text-white font-bold text-lg">
                            {(selectedMessage.nom?.charAt(0) || '')}{(selectedMessage.prenom?.charAt(0) || '')}
                          </span>
                        </div>
                        <div>
                          <h3 className="text-2xl md:text-3xl font-bold text-aditya-dark">
                            {selectedMessage.nom || ''} {selectedMessage.prenom || ''}
                          </h3>
                          <p className="text-aditya-primary font-medium">
                            {selectedMessage.email || 'Aucun email'}
                          </p>
                        </div>
                      </div>
                      
                      <div className="bg-aditya-light p-4 rounded-xl">
                        <h4 className="font-bold text-aditya-dark mb-2 flex items-center gap-2">
                          <FiMessageSquare />
                          Sujet : {selectedMessage.sujet || 'Sans sujet'}
                        </h4>
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <span className="flex items-center gap-1">
                            <FiClock />
                            Reçu le {formatDate(selectedMessage.created_at)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col sm:flex-row gap-3">
                      <button
                        onClick={() => handleSelectMessage(selectedMessage.id)}
                        className={`flex items-center gap-2 px-5 py-2.5 rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg ${
                          selectedMessages.includes(selectedMessage.id)
                            ? 'bg-gradient-to-r from-aditya-primary to-aditya-secondary text-white'
                            : 'bg-aditya-light text-aditya-dark hover:bg-aditya-light/80'
                        }`}
                      >
                        {selectedMessages.includes(selectedMessage.id) ? (
                          <>
                            <FiCheckSquare />
                            <span className="font-semibold">Sélectionné</span>
                          </>
                        ) : (
                          <>
                            <FiSquare />
                            <span className="font-semibold">Sélectionner</span>
                          </>
                        )}
                      </button>
                      
                      <button
                        onClick={() => deleteMessage(selectedMessage.id)}
                        disabled={archiveLoading}
                        className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white rounded-xl transition-all duration-200 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                      >
                        {archiveLoading ? (
                          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        ) : (
                          <>
                            <FiTrash2 />
                            <span className="font-semibold">Supprimer</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Message Content */}
                  <div className="mb-8">
                    <h4 className="text-lg font-bold text-aditya-dark mb-4 flex items-center gap-2">
                      <FiMessageSquare />
                      Message
                    </h4>
                    <div className="bg-aditya-light p-6 rounded-2xl border border-gray-200">
                      <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                        {selectedMessage.message || 'Aucun message'}
                      </p>
                    </div>
                  </div>

                  {/* Reply Section */}
                  <div>
                    <h4 className="text-lg font-bold text-aditya-dark mb-4 flex items-center gap-2">
                      <FiCornerUpLeft />
                      Répondre
                    </h4>
                    <div className="space-y-4">
                      <textarea
                        rows="5"
                        value={reply}
                        onChange={(e) => setReply(e.target.value)}
                        className="w-full bg-aditya-light border border-gray-200 rounded-2xl p-4 focus:outline-none focus:ring-2 focus:ring-aditya-primary focus:border-transparent transition-all duration-200 text-aditya-dark resize-none"
                        placeholder="Écrivez votre réponse ici..."
                      />
                      
                      <div className="flex justify-end">
                        <button
                          onClick={sendReply}
                          disabled={loading || !reply.trim()}
                          className="flex items-center gap-3 px-8 py-3.5 bg-gradient-to-r from-aditya-primary to-aditya-secondary hover:from-aditya-primary/90 hover:to-aditya-secondary/90 text-white rounded-xl transition-all duration-200 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-lg"
                        >
                          {loading ? (
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                          ) : (
                            <>
                              <FiSend />
                              <span className="font-bold">Envoyer la réponse</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Custom Scrollbar Styles */}
      <style jsx>{`
        .custom-scrollbar {
          scrollbar-width: thin;
          scrollbar-color: rgba(245, 100, 83, 0.5) transparent;
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(245, 100, 83, 0.5);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(245, 100, 83, 0.7);
        }
      `}</style>
    </div>
  );
}

Contacts.layout = page => <AdminLayout children={page} />;

export default Contacts;