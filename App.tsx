import React, { useState, useEffect } from 'react';
import { User, Role, Plan, Usage } from './types';
import { getCurrentUser, saveUser, getUsers, setCurrentUser } from './services/db';
import { LandingPage } from './pages/LandingPage';
import { Layout } from './components/Layout';
import { DashboardHome } from './pages/DashboardHome';
import { AdminPanel } from './pages/AdminPanel';
import { Button } from './components/Button';
import { Input } from './components/Input';

// Tools
import { CaptionGenerator } from './pages/tools/CaptionGenerator';
import { OfferGenerator } from './pages/tools/OfferGenerator';
import { ReplyGenerator } from './pages/tools/ReplyGenerator';
import { ImageGenerator } from './pages/tools/ImageGenerator';
import { PosterGenerator } from './pages/tools/PosterGenerator';
import { BackgroundChanger } from './pages/tools/BackgroundChanger';

// New Tools
import { HookGenerator } from './pages/tools/HookGenerator';
import { AdPackGenerator } from './pages/tools/AdPackGenerator';
import { BioGenerator } from './pages/tools/BioGenerator';
import { CommentReplyGenerator } from './pages/tools/CommentReplyGenerator';
import { ContentPlanner } from './pages/tools/ContentPlanner';
import { DescriptionRewriter } from './pages/tools/DescriptionRewriter';
import { WinningAngleGenerator } from './pages/tools/WinningAngleGenerator';
import { PricePsychologyGenerator } from './pages/tools/PricePsychologyGenerator';
import { BundlePlanner } from './pages/tools/BundlePlanner';
import { SplitTestGenerator } from './pages/tools/SplitTestGenerator';
import { ObjectionHandler } from './pages/tools/ObjectionHandler';


const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [page, setPage] = useState('landing'); 
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    const currentUser = getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
      setPage('dashboard');
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const users = getUsers();
    // Check against email field (which now stores username for admin)
    const found = users.find(u => u.email === authForm.email && u.password === authForm.password);
    if (found) {
      setUser(found);
      setCurrentUser(found);
      setPage('dashboard');
      setAuthError('');
    } else {
      setAuthError('ইউজারনেম বা পাসওয়ার্ড ভুল হয়েছে');
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    const users = getUsers();
    if (users.find(u => u.email === authForm.email)) {
      setAuthError('এই ইউজারনেম/ইমেইলটি ইতিমধ্যেই ব্যবহৃত হচ্ছে');
      return;
    }

    const newUser: User = {
      id: Date.now().toString(),
      name: authForm.name,
      email: authForm.email,
      password: authForm.password,
      role: Role.USER,
      plan: Plan.FREE,
      usage: { 
        captions: 0, offers: 0, replies: 0, images: 0,
        hooks: 0, adPacks: 0, bios: 0, comments: 0, plans: 0, descriptions: 0,
        posters: 0, backgrounds: 0,
        winningAngles: 0, pricePsychology: 0, bundlePlans: 0, splitTests: 0, objections: 0
      },
      history: [],
      createdAt: new Date().toISOString()
    };

    saveUser(newUser);
    setUser(newUser);
    setCurrentUser(newUser);
    setPage('dashboard');
    setAuthError('');
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentUser(null);
    setPage('landing');
    setAuthForm({ name: '', email: '', password: '' });
  };

  const handleUpgrade = () => {
    if (!user) return;
    if (confirm("আপনি কি প্রো প্ল্যানে (৳৫০০/মাস) আপগ্রেড করতে চান?")) {
      const updated = { ...user, plan: Plan.PRO };
      saveUser(updated);
      setUser(updated);
      alert("অভিনন্দন! আপনি এখন প্রো ইউজার। 🎉");
    }
  };

  // --- RENDER ---

  if (!user) {
    if (page === 'login') {
      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
          <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md">
            <h2 className="text-2xl font-bold mb-6 text-center text-slate-800">লগইন</h2>
            {authError && <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm">{authError}</div>}
            <form onSubmit={handleLogin}>
              <Input 
                label="ইউজারনেম" 
                type="text" 
                value={authForm.email} 
                onChange={e => setAuthForm({...authForm, email: e.target.value})} 
                placeholder="আপনার ইউজারনেম লিখুন"
                required 
              />
              <Input 
                label="পাসওয়ার্ড" 
                type="password" 
                value={authForm.password} 
                onChange={e => setAuthForm({...authForm, password: e.target.value})} 
                required 
              />
              <Button type="submit" className="w-full mb-4">লগইন</Button>
            </form>
            <p className="text-center text-sm text-slate-500">
              একাউন্ট নেই? <button onClick={() => setPage('register')} className="text-blue-600 font-medium">রেজিস্টার করুন</button>
            </p>
            <button onClick={() => setPage('landing')} className="mt-4 text-xs text-slate-400 w-full text-center">← ব্যাক টু হোম</button>
          </div>
        </div>
      );
    }
    if (page === 'register') {
      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
           <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md">
            <h2 className="text-2xl font-bold mb-6 text-center text-slate-800">ফ্রি একাউন্ট খুলুন</h2>
            {authError && <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm">{authError}</div>}
            <form onSubmit={handleRegister}>
              <Input label="পুরো নাম" value={authForm.name} onChange={e => setAuthForm({...authForm, name: e.target.value})} required />
              <Input label="ইমেইল / ইউজারনেম" type="text" value={authForm.email} onChange={e => setAuthForm({...authForm, email: e.target.value})} required />
              <Input label="পাসওয়ার্ড" type="password" value={authForm.password} onChange={e => setAuthForm({...authForm, password: e.target.value})} required />
              <Button type="submit" className="w-full mb-4">রেজিস্টার</Button>
            </form>
            <p className="text-center text-sm text-slate-500">
              একাউন্ট আছে? <button onClick={() => setPage('login')} className="text-blue-600 font-medium">লগইন করুন</button>
            </p>
            <button onClick={() => setPage('landing')} className="mt-4 text-xs text-slate-400 w-full text-center">← ব্যাক টু হোম</button>
          </div>
        </div>
      );
    }
    return <LandingPage onNavigate={setPage} />;
  }

  // Authenticated Layout
  return (
    <Layout user={user} onLogout={handleLogout} currentPage={page} onNavigate={setPage}>
      {page === 'dashboard' && <DashboardHome user={user} onNavigate={setPage} onUpgrade={handleUpgrade} />}
      
      {/* Existing Tools */}
      {page === 'caption' && <CaptionGenerator user={user} onUpdateUser={setUser} onUpgrade={handleUpgrade} />}
      {page === 'offer' && <OfferGenerator user={user} onUpdateUser={setUser} onUpgrade={handleUpgrade} />}
      {page === 'reply' && <ReplyGenerator user={user} onUpdateUser={setUser} onUpgrade={handleUpgrade} />}
      {page === 'image' && <ImageGenerator user={user} onUpdateUser={setUser} onUpgrade={handleUpgrade} />}
      {page === 'poster' && <PosterGenerator user={user} onUpdateUser={setUser} onUpgrade={handleUpgrade} />}
      {page === 'background' && <BackgroundChanger user={user} onUpdateUser={setUser} onUpgrade={handleUpgrade} />}
      
      {/* Previously Added Tools */}
      {page === 'hook' && <HookGenerator user={user} onUpdateUser={setUser} onUpgrade={handleUpgrade} />}
      {page === 'ad-pack' && <AdPackGenerator user={user} onUpdateUser={setUser} onUpgrade={handleUpgrade} />}
      {page === 'bio' && <BioGenerator user={user} onUpdateUser={setUser} onUpgrade={handleUpgrade} />}
      {page === 'comment' && <CommentReplyGenerator user={user} onUpdateUser={setUser} onUpgrade={handleUpgrade} />}
      {page === 'planner' && <ContentPlanner user={user} onUpdateUser={setUser} onUpgrade={handleUpgrade} />}
      {page === 'rewriter' && <DescriptionRewriter user={user} onUpdateUser={setUser} onUpgrade={handleUpgrade} />}

      {/* Brand New Tools */}
      {page === 'winning-angle' && <WinningAngleGenerator user={user} onUpdateUser={setUser} onUpgrade={handleUpgrade} />}
      {page === 'price-psychology' && <PricePsychologyGenerator user={user} onUpdateUser={setUser} onUpgrade={handleUpgrade} />}
      {page === 'bundle-planner' && <BundlePlanner user={user} onUpdateUser={setUser} onUpgrade={handleUpgrade} />}
      {page === 'split-test' && <SplitTestGenerator user={user} onUpdateUser={setUser} onUpgrade={handleUpgrade} />}
      {page === 'objection-handler' && <ObjectionHandler user={user} onUpdateUser={setUser} onUpgrade={handleUpgrade} />}

      {page === 'admin' && user.role === Role.ADMIN && <AdminPanel />}
    </Layout>
  );
};

export default App;