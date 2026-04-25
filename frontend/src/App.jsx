import { useState, useEffect } from 'react';
import { auth, provider, db } from './firebase';
import { signInWithPopup, onAuthStateChanged, signOut } from 'firebase/auth';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { motion, AnimatePresence } from 'framer-motion';
import { Wallet, Briefcase, TrendingUp, Compass, LogOut, Loader2, Target, Lightbulb } from 'lucide-react';

function App() {
  const [user, setUser] = useState(null);
  const [loadingApp, setLoadingApp] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoadingApp(false);
    });
    return unsub;
  }, []);

  const login = async () => {
    try {
      await signInWithPopup(auth, provider);
    } catch (e) {
      console.error(e);
    }
  };

  const lgOut = async () => {
    try {
      await signOut(auth);
    } catch (e) {
      console.error(e);
    }
  };

  if (loadingApp) {
    return (
      <div className="flex h-screen items-center justify-center bg-budget-dark">
        <Loader2 className="w-12 h-12 text-budget-primary animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex h-screen items-center justify-center px-4 relative overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-budget-primary/20 rounded-full blur-3xl mix-blend-screen animate-pulse"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-budget-secondary/20 rounded-full blur-3xl mix-blend-screen animate-pulse delay-700"></div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-10 max-w-md w-full text-center relative z-10"
        >
          <div className="w-20 h-20 bg-gradient-to-tr from-budget-primary to-budget-secondary rounded-2xl mx-auto flex items-center justify-center mb-6 shadow-lg shadow-budget-primary/30">
            <TrendingUp className="text-budget-dark w-10 h-10" />
          </div>
          <h1 className="text-4xl font-extrabold mb-3 text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400">BudgetGrow AI</h1>
          <p className="text-gray-400 mb-8 font-medium">Votre coach financier intelligent localisé.</p>
          <button
            onClick={login}
            className="w-full relative group bg-white text-black font-semibold rounded-xl px-6 py-4 flex items-center justify-center gap-3 overflow-hidden transition-all hover:bg-gray-100"
          >
            <svg viewBox="0 0 48 48" className="w-6 h-6">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
              <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
              <path fill="none" d="M0 0h48v48H0z" />
            </svg>
            Continuer avec Google
          </button>
        </motion.div>
      </div>
    );
  }

  return <Dashboard user={user} logout={lgOut} />;
}

function Dashboard({ user, logout }) {
  const [formData, setFormData] = useState({
    income: '', rent: '', food: '', transport: '', other: '', city: '', skills: ''
  });
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAnalyze = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResults(null);
    setError(null);

    try {
      const apiUrl = import.meta.env.DEV ? "http://localhost:8000/api/analyze" : "/api/analyze";
      const payload = {
        userId: user.uid,
        income: parseFloat(formData.income || 0),
        rent: parseFloat(formData.rent || 0),
        food: parseFloat(formData.food || 0),
        transport: parseFloat(formData.transport || 0),
        other: parseFloat(formData.other || 0),
        city: formData.city,
        skills: formData.skills
      };

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      if (data.error) throw new Error(data.error);

      setResults(data);

      await addDoc(collection(db, 'analyses'), {
        userId: user.uid,
        inputs: payload,
        results: data,
        createdAt: serverTimestamp()
      });

    } catch (err) {
      console.error(err);
      setError("Une erreur est survenue lors de l'analyse.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen p-6 relative">
      <header className="flex items-center justify-between max-w-7xl mx-auto mb-10 mt-4 px-4 glass-card py-4 rounded-full">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-r from-budget-primary to-budget-primary/80 p-2 rounded-xl">
            <TrendingUp className="text-budget-dark h-5 w-5" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-white">BudgetGrow<span className="text-budget-primary">.ai</span></h1>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-sm text-gray-300 hidden sm:block">Hello, <span className="font-semibold text-white">{user.displayName}</span></div>
          <button onClick={logout} className="p-2 bg-budget-card border border-budget-border hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/30 text-gray-400 rounded-lg transition-all">
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-8 items-start">
        <motion.div
          initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-5 glass-card p-8"
        >
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">Votre Profil Financier</h2>
            <p className="text-gray-400 text-sm mt-1">Remplissez vos informations pour une analyse personnalisée.</p>
          </div>

          <form onSubmit={handleAnalyze} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1 uppercase tracking-wider">Revenu mensuel</label>
                <input required name="income" type="number" value={formData.income} onChange={handleInputChange} className="glass-input" placeholder="Ex: 500000" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1 uppercase tracking-wider">Ville</label>
                <input required name="city" type="text" value={formData.city} onChange={handleInputChange} className="glass-input" placeholder="Ex: Dakar" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1 uppercase tracking-wider">Loyer</label>
                <input required name="rent" type="number" value={formData.rent} onChange={handleInputChange} className="glass-input" placeholder="Ex: 150000" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1 uppercase tracking-wider">Nourriture</label>
                <input required name="food" type="number" value={formData.food} onChange={handleInputChange} className="glass-input" placeholder="Ex: 100000" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1 uppercase tracking-wider">Transport</label>
                <input required name="transport" type="number" value={formData.transport} onChange={handleInputChange} className="glass-input" placeholder="Ex: 30000" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1 uppercase tracking-wider">Autres</label>
                <input required name="other" type="number" value={formData.other} onChange={handleInputChange} className="glass-input" placeholder="Ex: 20000" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1 uppercase tracking-wider">Compétences / Passions</label>
              <input required name="skills" type="text" value={formData.skills} onChange={handleInputChange} className="glass-input" placeholder="Ex: Cuisine, Informatique..." />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-6 bg-gradient-to-r from-budget-primary to-budget-primary/80 hover:to-budget-primary/60 text-budget-darker font-bold py-4 rounded-xl shadow-[0_0_20px_rgba(74,222,128,0.3)] transition-all flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Générer l'Analyse IA"}
            </button>
          </form>
        </motion.div>

        <div className="lg:col-span-7">
          <AnimatePresence mode="wait">
            {!loading && !results && !error && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-full flex flex-col items-center justify-center text-center p-12 glass-card border-dashed">
                <Compass className="w-16 h-16 text-budget-primary/30 mb-4" />
                <h3 className="text-xl font-bold text-gray-300">En attente des données</h3>
                <p className="text-gray-500 mt-2 max-w-sm">Remplissez le formulaire à gauche pour découvrir les recommandations de notre IA.</p>
              </motion.div>
            )}

            {loading && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-full flex flex-col items-center justify-center glass-card p-12 min-h-[500px]">
                <div className="relative">
                  <div className="w-20 h-20 rounded-full border-t-2 border-r-2 border-budget-primary animate-spin"></div>
                  <div className="absolute inset-0 bg-budget-primary/10 rounded-full blur-xl animate-pulse"></div>
                </div>
                <h3 className="text-xl font-bold mt-6 text-white">Analyse des opportunités...</h3>
                <p className="text-budget-primary/80 text-sm mt-2">Notre IA traite vos données financières.</p>
              </motion.div>
            )}

            {error && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card border-red-500/30 p-8">
                <div className="text-red-400 font-semibold">{error}</div>
              </motion.div>
            )}

            {results && !loading && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                <div className="grid grid-cols-3 gap-4">
                  <div className="glass-card p-5 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:scale-110 transition-transform"><Wallet className="w-16 h-16" /></div>
                    <div className="text-xs text-gray-400 font-semibold uppercase">Revenu Global</div>
                    <div className="text-2xl font-bold text-white mt-1">{results.summary?.total_income?.toLocaleString()}</div>
                  </div>
                  <div className="glass-card p-5 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:scale-110 transition-transform text-red-500"><TrendingUp className="w-16 h-16" /></div>
                    <div className="text-xs text-gray-400 font-semibold uppercase">Dépenses</div>
                    <div className="text-2xl font-bold text-white mt-1">{results.summary?.total_expenses?.toLocaleString()}</div>
                  </div>
                  <div className="glass-card p-5 relative overflow-hidden group border-budget-primary/30">
                    <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:scale-110 transition-transform text-budget-primary"><Target className="w-16 h-16" /></div>
                    <div className="text-xs text-budget-primary font-semibold uppercase">Solde Restant</div>
                    <div className="text-2xl font-bold text-budget-primary mt-1">{results.summary?.remaining?.toLocaleString()}</div>
                  </div>
                </div>

                <div className="glass-card p-6">
                  <h3 className="text-lg font-bold mb-3 flex items-center gap-2"><Target className="w-5 h-5 text-budget-secondary" /> Diagnostic Financier</h3>
                  <p className="text-gray-300 leading-relaxed text-sm">{results.analysis}</p>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="glass-card p-6 border-budget-secondary/20">
                    <h3 className="text-lg font-bold mb-3 flex items-center gap-2"><Wallet className="w-5 h-5 text-budget-secondary" /> Plan d'Épargne</h3>
                    <p className="text-gray-300 leading-relaxed text-sm">{results.saving_plan}</p>
                  </div>
                  <div className="glass-card p-6 bg-budget-primary/5 border-budget-primary/20">
                    <h3 className="text-lg font-bold mb-3 flex items-center gap-2 text-budget-primary"><Compass className="w-5 h-5" /> Recommandation IA</h3>
                    <p className="text-gray-300 leading-relaxed text-sm">{results.recommendation}</p>
                  </div>
                </div>

                <div className="glass-card p-6">
                  <h3 className="text-lg font-bold mb-4 flex items-center gap-2"><Briefcase className="w-5 h-5 text-budget-primary" /> Idées de Business Locaux</h3>
                  <div className="space-y-4">
                    {results.business_ideas?.map((biz, idx) => (
                      <div key={idx} className="p-4 rounded-xl bg-black/20 border border-budget-border flex items-start gap-4 hover:border-budget-primary/30 transition-colors">
                        <div className="bg-budget-primary/10 text-budget-primary p-3 rounded-lg shrink-0">
                          <Lightbulb className="w-6 h-6" />
                        </div>
                        <div>
                          <h4 className="font-bold text-white text-md">{biz.title}</h4>
                          <p className="text-sm text-gray-400 mt-1">{biz.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

export default App;
