import React, { useEffect, useState, useRef } from 'react';
import { useForm, usePage } from '@inertiajs/react';
import Swal from 'sweetalert2';
import { FiLogIn, FiEye, FiEyeOff, FiMail, FiLock, FiUser } from 'react-icons/fi';

export default function Login() {
  const { errors = {}, flash = {} } = usePage().props;

  const { data, setData, post, processing, reset } = useForm({
    email: '',
    password: '',
    remember: false,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  const hasShownError = useRef(false);
  const hasShownSuccess = useRef(false);

  useEffect(() => {
    // Gestion des erreurs de formulaire
    if (errors) {
      setFormErrors(errors);
      
      // Afficher les erreurs globales
      if ((errors.email || errors.password) && !hasShownError.current) {
        Swal.fire({
          icon: 'error',
          title: 'Erreur de connexion',
          text: 'Veuillez vérifier vos identifiants',
          timer: 3000,
          showConfirmButton: false,
        });
        hasShownError.current = true;
      }
    }

    // Afficher les messages de succès
    if (flash.success && !hasShownSuccess.current) {
      Swal.fire({
        icon: 'success',
        title: 'Succès',
        text: flash.success,
        timer: 2000,
        showConfirmButton: false,
        background: 'var(--color-aditya-light)',
        color: 'var(--color-aditya-dark)',
      });
      hasShownSuccess.current = true;
      reset();
    }

    // Réinitialiser les flags lors du démontage
    return () => {
      hasShownError.current = false;
      hasShownSuccess.current = false;
    };
  }, [errors, flash, reset]);

  const handleSubmit = (e) => {
    e.preventDefault();
    hasShownError.current = false;
    post('/logine', { preserveScroll: true });
  };

  // Effet de particules décoratives
  useEffect(() => {
    const createParticle = () => {
      const particle = document.createElement('div');
      particle.className = 'absolute w-1 h-1 bg-aditya-primary/20 rounded-full';
      particle.style.left = `${Math.random() * 100}%`;
      particle.style.top = `${Math.random() * 100}%`;
      particle.style.animation = `float ${3 + Math.random() * 4}s infinite ease-in-out`;
      particle.style.animationDelay = `${Math.random() * 2}s`;
      document.querySelector('.login-container')?.appendChild(particle);
    };

    // Créer quelques particules
    for (let i = 0; i < 15; i++) {
      createParticle();
    }

    return () => {
      document.querySelectorAll('.login-container > div').forEach(el => el.remove());
    };
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-aditya-light via-white to-aditya-light/50 p-4 relative overflow-hidden login-container">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-10 left-10 w-64 h-64 rounded-full bg-aditya-primary/10 blur-3xl"></div>
        <div className="absolute bottom-10 right-10 w-80 h-80 rounded-full bg-aditya-secondary/10 blur-3xl"></div>
      </div>

      <div className="bg-white/90 backdrop-blur-sm p-8 rounded-2xl shadow-2xl w-full max-w-md border border-white/20 relative z-10 transform transition-all duration-300 hover:shadow-3xl">
        {/* Logo/Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 mb-4 ">
            <img src="/logo.png" alt="Logo" />
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-aditya-primary to-aditya-secondary bg-clip-text text-transparent">
            Connexion Admin
          </h1>
          <p className="text-gray-600 mt-2">Accédez à votre espace d'administration</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Email Field */}
          <div className="group">
            <div className="relative">
              <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-aditya-primary transition-colors duration-300">
                <FiMail className="w-5 h-5" />
              </div>
              <input
                type="email"
                placeholder="Adresse email"
                value={data.email}
                onChange={(e) => setData('email', e.target.value)}
                className="w-full border-2 border-gray-200 rounded-xl p-4 pl-12 bg-white/50 focus:bg-white focus:border-aditya-primary focus:ring-2 focus:ring-aditya-primary/20 outline-none transition-all duration-300 hover:border-gray-300"
                required
                onFocus={() => setIsHovered(true)}
                onBlur={() => setIsHovered(false)}
              />
            </div>
            {formErrors.email && (
              <p className="text-red-500 text-sm mt-2 animate-pulse">{formErrors.email}</p>
            )}
          </div>

          {/* Password Field */}
          <div className="group">
            <div className="relative">
              <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-aditya-primary transition-colors duration-300">
                <FiLock className="w-5 h-5" />
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Mot de passe"
                value={data.password}
                onChange={(e) => setData('password', e.target.value)}
                className="w-full border-2 border-gray-200 rounded-xl p-4 pl-12 pr-12 bg-white/50 focus:bg-white focus:border-aditya-primary focus:ring-2 focus:ring-aditya-primary/20 outline-none transition-all duration-300 hover:border-gray-300"
                required
              />
              <button
                type="button"
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-aditya-primary transition-colors duration-300"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
              >
                {showPassword ? <FiEyeOff className="w-5 h-5" /> : <FiEye className="w-5 h-5" />}
              </button>
            </div>
            {formErrors.password && (
              <p className="text-red-500 text-sm mt-2 animate-pulse">{formErrors.password}</p>
            )}
          </div>

          {/* Remember Me & Forgot Password */}
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-3 cursor-pointer group">
              <div className="relative">
                <input
                  type="checkbox"
                  checked={data.remember}
                  onChange={(e) => setData('remember', e.target.checked)}
                  className="sr-only"
                />
                <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all duration-300 ${data.remember ? 'bg-aditya-primary border-aditya-primary' : 'border-gray-300 group-hover:border-aditya-primary'}`}>
                  {data.remember && (
                    <div className="w-2 h-2 bg-white rounded-sm"></div>
                  )}
                </div>
              </div>
              <span className="text-gray-700 group-hover:text-aditya-dark transition-colors duration-300">
                Se souvenir de moi
              </span>
            </label>
            
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={processing}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            className="w-full bg-gradient-to-r from-aditya-primary to-aditya-secondary text-white py-4 rounded-xl font-semibold flex items-center justify-center gap-3 hover:from-aditya-secondary hover:to-aditya-primary hover:shadow-lg transform hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed group relative overflow-hidden"
          >
            {/* Shine effect */}
            <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></span>
            
            <FiLogIn className={`w-5 h-5 transition-transform duration-300 ${processing ? 'animate-spin' : isHovered ? 'translate-x-1' : ''}`} />
            <span className="relative">
              {processing ? 'Connexion en cours...' : 'Se connecter'}
            </span>
          </button>
        </form>

        {/* Footer */}
        <div className="mt-8 pt-6 border-t border-gray-100 text-center">
          <p className="text-gray-600 text-sm">
            © {new Date().getFullYear()} Aditya Admin Panel. 
            <span className="block mt-1">Tous droits réservés</span>
          </p>
        </div>
      </div>

      {/* Animation CSS */}
      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(180deg); }
        }
        
        @keyframes shimmer {
          0% { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
        
        .shimmer-text {
          background: linear-gradient(
            90deg,
            var(--color-aditya-primary) 0%,
            var(--color-aditya-secondary) 50%,
            var(--color-aditya-primary) 100%
          );
          background-size: 200% auto;
          background-clip: text;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: shimmer 3s linear infinite;
        }
      `}</style>
    </div>
  );
}