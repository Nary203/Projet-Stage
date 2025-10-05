// components/login.tsx
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function Login() {
  const [isLoginForm, setIsLoginForm] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [selectedRole, setSelectedRole] = useState('UTILISATEUR');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [adminExists, setAdminExists] = useState(false);
  const router = useRouter();

  // Vérifier si un admin existe déjà
  useEffect(() => {
    const checkAdminExists = async () => {
      try {
        const response = await fetch('/api/auth/check-admin');
        if (!response.ok) {
          throw new Error('Erreur lors de la vérification de l\'admin');
        }
        const data = await response.json();
        setAdminExists(data.adminExists);
        
        if (data.adminExists) {
          setSelectedRole('UTILISATEUR');
        }
      } catch (error) {
        console.error('Erreur lors de la vérification de l\'admin:', error);
        setAdminExists(false);
      }
    };

    if (!isLoginForm) {
      checkAdminExists();
    }
  }, [isLoginForm]);

  const toggleForm = () => {
    setIsLoginForm(!isLoginForm);
    setError('');
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setName('');
    setSelectedRole('UTILISATEUR');
  };

        // components/login.tsx (extrait corrigé)
    const handleLogin = async (e: React.FormEvent) => {
      e.preventDefault();
      setIsLoading(true);
      setError('');

      try {
        console.log('Tentative de connexion avec:', email);
        const response = await fetch('/api/auth/login', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ email, password }),
        });

        const data = await response.json();
        console.log('Réponse du serveur:', data);

        if (!response.ok) {
          setError(data.error || 'Une erreur est survenue');
          return;
        }

        if (!data.user) {
          setError('Réponse invalide du serveur');
          return;
        }

        // Stocker les données utilisateur
        localStorage.setItem('authToken', 'simulated-token');
        localStorage.setItem('userData', JSON.stringify(data.user));
        
        // Stocker aussi dans les cookies pour le middleware
        document.cookie = `authToken=simulated-token; path=/; max-age=86400`;
        document.cookie = `userData=${encodeURIComponent(JSON.stringify(data.user))}; path=/; max-age=86400`;
        
        console.log('Utilisateur connecté:', data.user);
        
        // Utiliser window.location.href pour forcer le rechargement complet
        if (data.user.role === 'ADMIN') {
          window.location.href = '/admin';
        } else {
          window.location.href = '/';
        }
        
      } catch (err) {
        console.error('Erreur de connexion:', err);
        setError('Une erreur est survenue. Veuillez réessayer.');
      } finally {
        setIsLoading(false);
      }
    };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    // Validation des champs
    if (!name || !email || !password || !confirmPassword) {
      setError('Tous les champs sont obligatoires.');
      setIsLoading(false);
      return;
    }

    if (password !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas.');
      setIsLoading(false);
      return;
    }

    if (password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères.');
      setIsLoading(false);
      return;
    }

    // Validation du rôle
    if (selectedRole === 'ADMIN' && adminExists) {
      setError('Un administrateur existe déjà. Vous ne pouvez pas créer un compte administrateur.');
      setIsLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          nom: name, 
          email, 
          password,
          role: selectedRole 
        }),
      });

      const data = await response.json();
      console.log('Réponse inscription:', data);

      if (!response.ok) {
        setError(data.error || 'Une erreur est survenue');
        return;
      }

      // Vérifier si la réponse contient bien un utilisateur
      if (!data.user) {
        setError('Réponse invalide du serveur');
        return;
      }

      // Si c'est un admin qui nécessite une approbation
      if (data.user.role === 'ADMIN' && !data.user.estApprouve) {
        localStorage.setItem('authToken', 'simulated-token');
        localStorage.setItem('userData', JSON.stringify(data.user));
        router.push('/waiting-approval');
        return;
      }

      // Stocker les données utilisateur
      localStorage.setItem('authToken', 'simulated-token');
      localStorage.setItem('userData', JSON.stringify(data.user));
      
      // Rediriger vers la page appropriée
      if (data.user.role === 'ADMIN') {
        router.push('/admin');
      } else {
        router.push('/');
      }
      
      // Forcer le re-rendu des composants
      window.dispatchEvent(new Event('authStateChange'));
    } catch (err) {
      console.error('Erreur d\'inscription:', err);
      setError('Une erreur est survenue lors de la création du compte. Veuillez réessayer.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-6">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-foreground">
            {isLoginForm ? 'Connectez-vous à votre compte' : 'Créez votre compte'}
          </h2>
        </div>

        <form 
          className="mt-8 space-y-6" 
          onSubmit={isLoginForm ? handleLogin : handleRegister}
        >
          {error && (
            <div className={`px-4 py-3 rounded-md ${
              error.includes('succès') 
                ? 'bg-green-100 border border-green-400 text-green-700' 
                : 'bg-destructive/15 border border-destructive text-destructive'
            }`}>
              {error}
            </div>
          )}

          {!isLoginForm && (
            <div>
              <label htmlFor="name" className="sr-only">
                Nom complet
              </label>
              <input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                required
                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-border placeholder-muted-foreground text-foreground rounded-t-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary focus:z-10 sm:text-sm"
                placeholder="Nom complet"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          )}

          <div className={!isLoginForm ? "rounded-md shadow-sm space-y-4" : ""}>
            <div>
              <label htmlFor="email-address" className="sr-only">
                Adresse email
              </label>
              <input
                id="email-address"
                name="email"
                type="email"
                autoComplete="email"
                required
                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-border placeholder-muted-foreground text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary focus:z-10 sm:text-sm"
                placeholder="Adresse email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{
                  borderTopLeftRadius: !isLoginForm ? '0' : '0.375rem',
                  borderTopRightRadius: !isLoginForm ? '0' : '0.375rem',
                  borderBottomLeftRadius: isLoginForm ? '0' : '0',
                  borderBottomRightRadius: isLoginForm ? '0' : '0'
                }}
              />
            </div>
            <div>
              <label htmlFor="password" className="sr-only">
                Mot de passe
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete={isLoginForm ? "current-password" : "new-password"}
                required
                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-border placeholder-muted-foreground text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary focus:z-10 sm:text-sm"
                placeholder="Mot de passe"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{
                  borderTopLeftRadius: '0',
                  borderTopRightRadius: '0',
                  borderBottomLeftRadius: isLoginForm ? '0.375rem' : '0',
                  borderBottomRightRadius: isLoginForm ? '0.375rem' : '0'
                }}
              />
            </div>
          </div>

          {!isLoginForm && (
            <div>
              <label htmlFor="confirm-password" className="sr-only">
                Confirmer le mot de passe
              </label>
              <input
                id="confirm-password"
                name="confirm-password"
                type="password"
                autoComplete="new-password"
                required
                className="appearance-none rounded-md relative block w-full px-3 py-2 border border-border placeholder-muted-foreground text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary focus:z-10 sm:text-sm"
                placeholder="Confirmer le mot de passe"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
          )}

          {!isLoginForm && (
            <div>
              <label htmlFor="role" className="block text-sm font-medium text-foreground mb-2">
                Rôle
              </label>
              <select
                id="role"
                name="role"
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="appearance-none rounded-md relative block w-full px-3 py-2 border border-border placeholder-muted-foreground text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary focus:z-10 sm:text-sm"
                disabled={adminExists}
              >
                <option value="UTILISATEUR">Utilisateur</option>
                <option value="ADMIN" disabled={adminExists}>
                  Administrateur {adminExists ? '(Déjà existant)' : ''}
                </option>
              </select>
              {adminExists && (
                <p className="text-xs text-muted-foreground mt-1">
                  Un administrateur existe déjà. Vous ne pouvez pas sélectionner ce rôle.
                </p>
              )}
              {selectedRole === 'ADMIN' && !adminExists && (
                <p className="text-xs text-blue-600 mt-1">
                  Vous serez le premier administrateur. Votre compte sera automatiquement approuvé.
                </p>
              )}
              {selectedRole === 'ADMIN' && adminExists && (
                <p className="text-xs text-orange-600 mt-1">
                  Votre compte administrateur devra être approuvé par un administrateur existant.
                </p>
              )}
            </div>
          )}

          {!isLoginForm && !adminExists && selectedRole === 'ADMIN' && (
            <div className="bg-blue-50 border border-blue-200 text-blue-700 px-4 py-3 rounded-md text-sm">
              <p className="font-medium">Premier administrateur</p>
              <p>En tant que premier administrateur, vous aurez tous les droits de gestion sur la plateforme.</p>
            </div>
          )}

          {isLoginForm && (
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  className="h-4 w-4 text-primary focus:ring-primary border-border rounded"
                />
                <label htmlFor="remember-me" className="ml-2 block text-sm text-foreground">
                  Se souvenir de moi
                </label>
              </div>

              <div className="text-sm">
                <Link href="/forgot-password" className="font-medium text-primary hover:text-primary/80">
                  Mot de passe oublié?
                </Link>
              </div>
            </div>
          )}

          {!isLoginForm && (
            <div className="text-sm text-muted-foreground">
              En créant un compte, vous acceptez nos{' '}
              <Link href="/terms" className="font-medium text-primary hover:text-primary/80">
                conditions d'utilisation
              </Link>{' '}
              et notre{' '}
              <Link href="/privacy" className="font-medium text-primary hover:text-primary/80">
                politique de confidentialité
              </Link>.
            </div>
          )}

          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-primary-foreground bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50"
            >
              {isLoading ? (
                <span className="flex items-center">
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  {isLoginForm ? 'Connexion...' : 'Création...'}
                </span>
              ) : (
                isLoginForm ? 'Se connecter' : 'Créer un compte'
              )}
            </button>
          </div>
        </form>
        <p className="mt-2 text-center text-sm text-muted-foreground">
            {isLoginForm ? (
              <>
                Pas encore de compte?{' '}
                <button 
                  onClick={toggleForm}
                  className="font-medium text-primary hover:text-primary/80 cursor-pointer"
                >
                  Créez un nouveau compte
                </button>
              </>
            ) : (
              <>
                Déjà un compte?{' '}
                <button 
                  onClick={toggleForm}
                  className="font-medium text-primary hover:text-primary/80 cursor-pointer"
                >
                  Connectez-vous
                </button>
              </>
            )}
          </p>
      </div>
    </div>
  );
}