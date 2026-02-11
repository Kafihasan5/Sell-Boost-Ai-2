import React, { useState, useEffect } from 'react';
import { User, PLAN_LIMITS } from '../../types';
import { Button } from '../../components/Button';
import { TextArea, Input } from '../../components/Input';
import { Card } from '../../components/Card';
import { generateAdPoster } from '../../services/geminiService';
import { addHistoryItem } from '../../services/db';

interface Props {
  user: User;
  onUpdateUser: (u: User) => void;
  onUpgrade: () => void;
}

const STORAGE_KEY_API = 'sb_gemini_user_key';

export const PosterGenerator: React.FC<Props> = ({ user, onUpdateUser, onUpgrade }) => {
  const [loading, setLoading] = useState(false);
  const [resultImage, setResultImage] = useState('');
  
  // Auth State
  const [hasApiKey, setHasApiKey] = useState(false);
  const [manualKeyInput, setManualKeyInput] = useState('');
  
  const [productDetails, setProductDetails] = useState('');
  const [referenceImage, setReferenceImage] = useState<string | null>(null);

  const limits = PLAN_LIMITS[user.plan];
  const canGenerate = limits.posters === Infinity || user.usage.posters < limits.posters;
  
  const posterHistory = (user.history || []).filter(h => h.type === 'poster');

  const getAIStudio = () => (window as any).aistudio;

  useEffect(() => {
    checkApiKey();
  }, []);

  const checkApiKey = async () => {
    // 1. Check Local Storage for Manual Key
    const localKey = localStorage.getItem(STORAGE_KEY_API);
    if (localKey) {
      setHasApiKey(true);
      return;
    }

    // 2. Check AI Studio Environment (Auto-connect if available)
    const aistudio = getAIStudio();
    if (aistudio) {
      try {
        const hasKey = await aistudio.hasSelectedApiKey();
        if (hasKey) {
          setHasApiKey(true);
        }
      } catch (e) {
        console.error("Error checking API key status", e);
      }
    }
  };

  const handleManualLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualKeyInput.trim().length > 10) {
      localStorage.setItem(STORAGE_KEY_API, manualKeyInput.trim());
      setHasApiKey(true);
    } else {
      alert("Please enter a valid Gemini API Key");
    }
  };

  const handleLogoutKey = () => {
    localStorage.removeItem(STORAGE_KEY_API);
    setHasApiKey(false);
    setManualKeyInput('');
  };

  // If aistudio is available, we can use it to "Select Key" which acts like a login
  const handleAutoConnect = async () => {
    const aistudio = getAIStudio();
    if (aistudio) {
      await aistudio.openSelectKey();
      setHasApiKey(true);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setReferenceImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canGenerate) return;

    if (!referenceImage) {
      alert("অনুগ্রহ করে একটি পণ্যের ছবি আপলোড করুন।");
      return;
    }

    if (!hasApiKey) {
      alert("Please connect your Gemini account first.");
      return;
    }

    setLoading(true);
    try {
      // Determine which key to use
      // Priority: Manual Key -> AI Studio Auto Key
      const manualKey = localStorage.getItem(STORAGE_KEY_API);
      
      let customKey: string | undefined = undefined;

      if (manualKey) {
        customKey = manualKey;
      } else if (getAIStudio()) {
         // Ensure AI Studio is ready
         const connected = await getAIStudio().hasSelectedApiKey();
         if (!connected) await handleAutoConnect();
      }

      const base64Image = await generateAdPoster(
        productDetails, 
        referenceImage,
        customKey
      );
      
      setResultImage(base64Image);
      
      let updatedUser = {
        ...user,
        usage: { ...user.usage, posters: (user.usage.posters || 0) + 1 }
      };

      updatedUser = addHistoryItem(updatedUser, {
        id: Date.now().toString(),
        type: 'poster',
        content: base64Image,
        title: productDetails.substring(0, 30) || 'Auto Poster',
        createdAt: new Date().toISOString()
      });

      onUpdateUser(updatedUser);
    } catch (error: any) {
      console.error(error);
      
      if (error.message?.includes("Permission") || error.message?.includes("403") || error.status === 403) {
         alert("Access Denied. Please check your API Key or Gemini Account permissions.");
         if (!manualKeyInput && getAIStudio()) {
            await handleAutoConnect();
         } else {
            handleLogoutKey();
         }
      } else {
        alert("Error generating poster. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const loadFromHistory = (content: string) => {
    setResultImage(content);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!canGenerate) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold text-slate-800 mb-4">লিমিট শেষ!</h2>
        <p className="text-slate-600 mb-4">আপনার ফ্রি প্ল্যানের পোস্টার লিমিট শেষ হয়ে গেছে।</p>
        <Button onClick={onUpgrade}>আপগ্রেড করুন</Button>
      </div>
    );
  }

  // LOGIN SCREEN (If not connected)
  if (!hasApiKey) {
    return (
      <div className="max-w-xl mx-auto py-10">
        <Card title="Gemini System Login" className="border-blue-200 shadow-lg">
          <div className="p-6">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
                 <span className="text-3xl">💎</span>
              </div>
              <h2 className="text-2xl font-bold text-slate-800">Connect Gemini System</h2>
              <p className="text-slate-500 mt-2">
                Advanced Ad Poster জেনারেট করার জন্য সরাসরি Gemini API কানেক্ট করুন।
              </p>
            </div>

            <div className="space-y-6">
              {/* Manual Key Input - The Direct Way */}
              <div className="bg-slate-50 p-6 rounded-xl border border-slate-200">
                <form onSubmit={handleManualLogin} className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Gemini API Key</label>
                    <Input 
                      label=""
                      placeholder="Paste your key here (starts with AIza...)" 
                      value={manualKeyInput}
                      onChange={e => setManualKeyInput(e.target.value)}
                      required
                      type="password"
                      className="bg-white"
                    />
                  </div>
                  <Button type="submit" className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold py-3 shadow-md">
                    Connect Gemini
                  </Button>
                </form>
                <div className="mt-4 text-center">
                  <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" className="text-sm text-blue-600 hover:text-blue-800 font-medium flex items-center justify-center gap-1">
                    <span>🔑</span> Get your API Key from Google
                  </a>
                </div>
              </div>

              {/* Auto Connect (If available in browser context) */}
              {getAIStudio() && (
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-slate-200"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-white text-slate-500">Or continue with</span>
                  </div>
                  <div className="mt-4">
                    <Button onClick={handleAutoConnect} variant="secondary" className="w-full">
                      Google AI Studio Account
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="grid lg:grid-cols-2 gap-8">
      <div className="space-y-8">
        <Card title="AI অটো পোস্টার মেকার (Gemini Pro)">
          
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-3">
              <div className="bg-blue-100 p-2 rounded-full">
                <span className="text-blue-600 text-xl">💎</span>
              </div>
              <div>
                <div className="text-blue-900 font-bold text-sm">Gemini System Active</div>
                <div className="text-blue-700 text-xs">Model: gemini-3-pro-image-preview</div>
              </div>
            </div>
            <button onClick={handleLogoutKey} className="px-3 py-1 bg-white border border-blue-200 text-blue-600 text-xs rounded-md hover:bg-blue-50 font-medium transition-colors">
              Change Key
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Image Upload Area */}
            <div className={`border-2 border-dashed rounded-xl p-8 text-center transition-all ${referenceImage ? 'border-pink-500 bg-pink-50' : 'border-slate-300 hover:border-pink-400 bg-slate-50'}`}>
              <input 
                type="file" 
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden" 
                id="poster-image-upload"
              />
              
              {!referenceImage ? (
                <label htmlFor="poster-image-upload" className="cursor-pointer block">
                   <div className="text-6xl mb-4">📸</div>
                   <h3 className="text-lg font-semibold text-slate-700">পণ্যের ছবি আপলোড করুন</h3>
                   <p className="text-sm text-slate-500 mt-2">বাকি কাজ AI করবে</p>
                   <div className="mt-4 inline-block px-6 py-2 bg-white border border-slate-300 rounded-lg text-slate-700 shadow-sm hover:bg-slate-50">
                     ছবি সিলেক্ট করুন
                   </div>
                </label>
              ) : (
                <div className="relative group inline-block">
                  <img src={referenceImage} alt="Reference" className="h-64 object-contain rounded-lg shadow-md bg-white" />
                  <button 
                    type="button" 
                    onClick={(e) => {e.preventDefault(); setReferenceImage(null);}} 
                    className="absolute -top-3 -right-3 bg-red-500 text-white rounded-full p-2 w-8 h-8 flex items-center justify-center hover:bg-red-600 shadow-lg"
                    title="Remove Image"
                  >
                    ✕
                  </button>
                  <p className="mt-4 text-pink-700 font-medium">✅ ছবি সিলেক্ট করা হয়েছে</p>
                </div>
              )}
            </div>

            {/* Optional Details */}
            <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
               <TextArea 
                label="পণ্যের তথ্য (অপশনাল)" 
                placeholder="যেমন: স্মার্ট ওয়াচ, ৫০% ছাড়, সীমিত সময়ের অফার। (কিছু না লিখলে AI নিজের মত সুন্দর করে সাজিয়ে নিবে)"
                value={productDetails}
                onChange={e => setProductDetails(e.target.value)}
                rows={3}
                className="bg-white"
              />
              <p className="text-xs text-slate-500 mt-1">
                টিপস: অফার বা বিশেষ কোন তথ্য থাকলে এখানে লিখুন, নাহলে খালি রাখুন।
              </p>
            </div>

            <Button 
              type="submit" 
              isLoading={loading} 
              className="w-full bg-gradient-to-r from-pink-600 to-red-600 py-4 text-lg shadow-lg hover:shadow-xl transform transition-all active:scale-95"
              disabled={!referenceImage}
            >
              🚀 অটোমেটিক পোস্টার তৈরি করুন
            </Button>
          </form>
        </Card>
        
        {posterHistory.length > 0 && (
          <Card title="গ্যালারি (Posters)">
            <div className="grid grid-cols-3 gap-2 max-h-96 overflow-y-auto p-1">
              {posterHistory.map((item) => (
                <div key={item.id} className="relative group aspect-square rounded-lg overflow-hidden border border-slate-100 cursor-pointer" onClick={() => loadFromHistory(item.content)}>
                  <img src={item.content} alt={item.title} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="text-white text-xs font-medium">View</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>

      <div className="space-y-6">
        {resultImage ? (
          <Card title="আপনার অ্যাড পোস্টার" className="overflow-hidden">
            <div className="aspect-square bg-slate-100 rounded-lg overflow-hidden flex items-center justify-center border border-slate-200">
              <img src={resultImage} alt="Generated Poster" className="w-full h-full object-contain" />
            </div>
            <div className="mt-4">
               <a 
                 href={resultImage} 
                 download={`sellboost-poster-${Date.now()}.png`}
                 className="block w-full text-center bg-pink-600 text-white font-medium py-2 rounded-lg hover:bg-pink-700 transition-colors"
               >
                 ⬇️ ডাউনলোড করুন
               </a>
            </div>
          </Card>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 border-2 border-dashed border-slate-200 rounded-xl p-10 min-h-[400px]">
            <div className="text-6xl mb-4 text-slate-200">✨</div>
            <p className="text-center max-w-xs text-slate-400">
              বাম পাশে ছবি আপলোড করুন। AI অটোমেটিক কালার, ডিজাইন এবং টেক্সট ঠিক করে পোস্টার বানিয়ে দিবে।
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
