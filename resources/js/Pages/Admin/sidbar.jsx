import React, { useState, useEffect } from "react";
import { Link } from "@inertiajs/react";
import { usePage } from "@inertiajs/react";
import { router } from "@inertiajs/react";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import {
  FaSignOutAlt,
  FaBars,
  FaTimes,
  FaChevronLeft,
  FaChevronRight,
} from "react-icons/fa";
import { 
  HiOutlineMail, 
  HiOutlineCollection
} from "react-icons/hi";

const MySwal = withReactContent(Swal);

export default function Sidebar() {
  const { url } = usePage();
  const [open, setOpen] = useState(false); // Mobile toggle
  const [collapsed, setCollapsed] = useState(false); // Desktop collapse
  const [unreadCount, setUnreadCount] = useState(3);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Fermer la sidebar mobile lors d'un changement de page
  useEffect(() => {
    setOpen(false);
  }, [url]);

  const handleLogout = async () => {
    const result = await MySwal.fire({
      title: "Déconnexion",
      text: "Voulez-vous vraiment vous déconnecter ?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: 'Oui',
      confirmButtonColor: '#ef4444',
      cancelButtonText: 'Annuler',
    });

    if (result.isConfirmed) {
      setIsLoggingOut(true);
      try {
        // Utilise DELETE au lieu de POST pour correspondre à la route Laravel
        router.delete('/logout');
      } catch (error) {
        console.error(error);
        MySwal.fire({
          title: "Erreur",
          text: "Une erreur s'est produite lors de la déconnexion",
          icon: "error",
        });
      } finally {
        setIsLoggingOut(false);
      }
    }
  };

  const menuItems = [
    { path:'/contacts', name: "Messages", icon: <HiOutlineMail className="w-5 h-5" />, badge: null },
    { path: '/projets/admin', name: "Projets", icon: <HiOutlineCollection className="w-5 h-5" />, badge: null },
    { path: '/projets/archive', name: "Projets Archivés", icon: <HiOutlineCollection className="w-5 h-5" />, badge: null },
    { path: '/contacts/archive', name: "Messages Archivés", icon: <HiOutlineMail className="w-5 h-5" />, badge: null },
  ];

  return (
    <>
      {/* --- BOUTON MOBILE (Haut Droite) --- */}
      <div className="md:hidden fixed top-4 right-4 z-[100]">
        <button 
          onClick={() => setOpen(!open)}
          className={`p-3 rounded-xl shadow-xl transition-all ${
            open ? 'bg-red-500 text-white' : 'bg-gray-900 text-white border border-white/10'
          }`}
        >
          {open ? <FaTimes size={20} /> : <FaBars size={20} />}
        </button>
      </div>

      {/* --- OVERLAY (Mobile uniquement) --- */}
      {open && (
        <div 
          className="md:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-[80]"
          onClick={() => setOpen(false)}
        />
      )}

      {/* --- SIDEBAR --- */}
      <aside
        className={`
          /* Positionnement */
          fixed md:sticky top-0 left-0 z-[90]
          
          /* Taille */
          ${collapsed ? 'md:w-20' : 'md:w-64'} 
          w-72 h-screen
          
          /* Style */
          bg-gray-900 text-white flex flex-col
          border-r border-white/10 transition-all duration-300 ease-in-out
          
          /* Mobile Animation */
          ${open ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
        `}
      >
        {/* Header Logo */}
        <div className={`p-6 flex items-center gap-3 border-b border-white/10 ${collapsed ? 'md:justify-center' : ''}`}>
          <div className="min-w-[40px] h-10 rounded-lg flex items-center justify-center font-bold text-xl">
            <img
              src="/logo.png"
              alt="Logo"
              className="w-8 h-8"
            />
          </div>
          <div className={`${collapsed ? 'md:hidden' : 'block'} truncate`}>
            <h1 className="font-bold text-lg leading-none">Aditya</h1>
            <p className="text-[10px] text-gray-400 mt-1">Admin Panel</p>
          </div>
        </div>

        {/* Bouton Réduire (Desktop uniquement) */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="hidden md:flex absolute -right-3 top-20 w-6 h-6 bg-aditya-primary rounded-full items-center justify-center text-white shadow-lg hover:scale-110 transition-transform"
        >
          {collapsed ? <FaChevronRight size={10} /> : <FaChevronLeft size={10} />}
        </button>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2 mt-4 overflow-y-auto">
          {menuItems.map((item, index) => (
            <Link
              key={index}
              href={item.path}
              className={`
                group flex items-center gap-3 px-4 py-3 rounded-xl transition-all
                ${url === item.path ? 'bg-aditya-primary text-white' : 'text-gray-400 hover:bg-white/5 hover:text-white'}
                ${collapsed ? 'md:justify-center' : ''}
              `}
            >
              <div className="flex-shrink-0">{item.icon}</div>
              <span className={`font-medium ${collapsed ? 'md:hidden' : 'block'} truncate`}>
                {item.name}
              </span>
              {!collapsed && item.badge > 0 && (
                <span className="ml-auto bg-red-500 text-[10px] font-bold px-2 py-0.5 rounded-full">
                  {item.badge}
                </span>
              )}
              {/* Tooltip on Hover when Collapsed */}
              {collapsed && (
                <div className="fixed left-24 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 pointer-events-none hidden md:block">
                  {item.name}
                </div>
              )}
            </Link>
          ))}
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-white/10">
          <button
            onClick={handleLogout}
            disabled={isLoggingOut}
            className={`
              w-full flex items-center gap-3 py-3 px-4 rounded-xl text-red-500 hover:bg-red-500 hover:text-white transition-all
              ${collapsed ? 'md:justify-center' : ''}
            `}
          >
            <FaSignOutAlt className="w-5 h-5 flex-shrink-0" />
            <span className={`font-semibold ${collapsed ? 'md:hidden' : 'block'}`}>
              {isLoggingOut ? '...' : 'Déconnexion'}
            </span>
          </button>
        </div>
      </aside>
    </>
  );
}