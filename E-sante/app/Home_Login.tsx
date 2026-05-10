import React, { useState } from 'react';
import { IconSymbol } from '@/components/ui/icon-symbol';

export default function HopitalConnecteLogin() {
  const [identifiant, setIdentifiant] = useState('');
  const [motPasse, setMotPasse] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Simulation de connexion
    setTimeout(() => {
      console.log('Connexion avec:', { identifiant, motPasse });
      setIsLoading(false);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-teal-700 to-green-500 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Effet de réseau hexagonal en arrière-plan */}
      <div className="absolute inset-0 opacity-20">
        <div className="w-full h-full bg-gradient-to-br from-cyan-300/20 to-blue-300/20"></div>
      </div>

      {/* Points de connexion animés */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 bg-cyan-400 rounded-full opacity-40 animate-pulse"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 3}s`,
              animationDuration: `${2 + Math.random() * 2}s`
            }}
          />
        ))}
      </div>

      {/* Contenu principal */}
      <div className="w-full max-w-md relative z-10">
        {/* Logo et titre */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-cyan-500 rounded-full mb-4 shadow-lg shadow-cyan-500/50">
            <div className="relative">
              <div className="w-12 h-12 border-4 border-white rounded-full flex items-center justify-center">
                <div className="w-8 h-1 bg-white absolute"></div>
                <div className="w-1 h-8 bg-white absolute"></div>
              </div>
            </div>
          </div>
          <h1 className="text-3xl font-bold text-white tracking-wide">
            HÔPITAL CONNECTÉ
          </h1>
        </div>

        {/* Formulaire de connexion */}
        <div className="space-y-4">
          {/* Champ Identifiant */}
          <div className="relative">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-cyan-300">
              <IconSymbol name="person.fill" size={20} color="currentColor" />
            </div>
            <input
              type="text"
              placeholder="Identifiant"
              value={identifiant}
              onChange={(e) => setIdentifiant(e.target.value)}
              className="w-full bg-white/10 backdrop-blur-md border border-white/20 rounded-lg py-4 pl-12 pr-4 text-white placeholder-cyan-200/70 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent transition-all"
            />
          </div>

          {/* Champ Mot de passe */}
          <div className="relative">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-cyan-300">
              <IconSymbol name="lock.fill" size={20} color="currentColor" />
            </div>
            <input
              type="password"
              placeholder="Mot passe"
              value={motPasse}
              onChange={(e) => setMotPasse(e.target.value)}
              className="w-full bg-white/10 backdrop-blur-md border border-white/20 rounded-lg py-4 pl-12 pr-4 text-white placeholder-cyan-200/70 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent transition-all"
            />
          </div>

          {/* Bouton de connexion */}
          <button
           // onClick={handleSubmit}
            disabled={isLoading}
            className="w-full bg-gradient-to-r from-lime-400 to-green-400 hover:from-lime-500 hover:to-green-500 text-gray-800 font-bold py-4 rounded-lg transition-all transform hover:scale-105 active:scale-95 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin h-5 w-5 mr-3" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
                </svg>
                Connexion...
              </span>
            ) : (
              'Se connecter'
            )}
          </button>
        </div>

        {/* Vérification des droits d'accès */}
        <div className="text-center mt-6 space-y-3">
          <p className="text-white text-sm">Vérification des droits d'accès</p>
          <div className="flex justify-center">
            <div className="relative">
              <IconSymbol name="gear" size={32} color="rgba(255,255,255,0.8)" />
              <IconSymbol name="gear" size={32} color="rgba(255,255,255,0.4)" />
            </div>
          </div>
        </div>

        {/* Session sécurisée */}
        <div className="text-center mt-8 space-y-3">
          <p className="text-white text-sm">Session sécurisée temporaire</p>
          <div className="flex justify-center items-center space-x-2">
            <div className="relative">
              <IconSymbol name="lock.fill" size={28} color="rgba(255,255,255,0.9)" />
              {/* Ondes radio */}
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 border-2 border-white/40 rounded-full animate-ping"
                  style={{
                    width: `${28 + i * 12}px`,
                    height: `${28 + i * 12}px`,
                    animationDelay: `${i * 0.3}s`,
                    animationDuration: '2s'
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Indicateur de swipe en bas */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2">
        <div className="w-32 h-1 bg-white/50 rounded-full"></div>
      </div>
    </div>
  );
}