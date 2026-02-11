import React, { useState } from 'react';
import { User, PLAN_LIMITS } from '../../types';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Card } from '../../components/Card';
import { generateProductImage } from '../../services/geminiService';
import { addHistoryItem } from '../../services/db';

interface Props {
  user: User;
  onUpdateUser: (u: User) => void;
  onUpgrade: () => void;
}

export const ImageGenerator: React.FC<Props> = ({ user, onUpdateUser, onUpgrade }) => {
  const [loading, setLoading] = useState(false);
  const [resultImage, setResultImage] = useState('');
  
  const [formData, setFormData] = useState({
    productName: '',
    category: '',
    audience: '',
    style: 'modern',
    background: 'auto'
  });
  const [referenceImage, setReferenceImage] = useState<string | null>(null);

  const limits = PLAN_LIMITS[user.plan];
  const canGenerate = limits.images === Infinity || user.usage.images < limits.images;
  
  const imageHistory = (user.history || []).filter(h => h.type === 'image');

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

    // Validation: If no image, Name is required. If Image, nothing is required.
    if (!referenceImage && !formData.productName) {
      alert("রেফারেন্স ছবি না দিলে পণ্যের নাম অবশ্যই দিতে হবে।");
      return;
    }

    setLoading(true);
    try {
      const base64Image = await generateProductImage(
        formData.productName,
        formData.category,
        formData.audience,
        formData.style,
        formData.background,
        referenceImage || undefined
      );
      
      setResultImage(base64Image);
      
      let updatedUser = {
        ...user,
        usage: { ...user.usage, images: user.usage.images + 1 }
      };

      updatedUser = addHistoryItem(updatedUser, {
        id: Date.now().toString(),
        type: 'image',
        content: base64Image,
        title: formData.productName || 'Auto Generated Product',
        createdAt: new Date().toISOString()
      });

      onUpdateUser(updatedUser);
    } catch (error) {
      console.error(error);
      alert("Error generating image. Please try again.");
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
        <p className="text-slate-600 mb-4">আপনার ফ্রি প্ল্যানের ইমেজ লিমিট শেষ হয়ে গেছে।</p>
        <Button onClick={onUpgrade}>আপগ্রেড করুন</Button>
      </div>
    );
  }

  return (
    <div className="grid lg:grid-cols-2 gap-8">
      <div className="space-y-8">
        <Card title="AI প্রোডাক্ট ফটোগ্রাফার">
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Image Upload First */}
            <div className="border-2 border-dashed border-blue-200 rounded-xl p-4 bg-blue-50 text-center transition-all">
              <label className="block text-sm font-medium text-slate-700 mb-2 cursor-pointer">
                {referenceImage ? '✅ ছবি সিলেক্ট করা হয়েছে' : '📸 রেফারেন্স প্রোডাক্ট ছবি আপলোড করুন'}
              </label>
              <input 
                type="file" 
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden" 
                id="image-upload"
              />
              <label htmlFor="image-upload" className="inline-block px-4 py-2 bg-white border border-blue-300 text-blue-700 rounded-lg cursor-pointer hover:bg-blue-50 text-sm font-medium shadow-sm">
                {referenceImage ? 'ছবি পরিবর্তন করুন' : 'ফাইল সিলেক্ট করুন'}
              </label>
              
              {referenceImage && (
                <div className="mt-3 mx-auto w-32 h-32 rounded-lg overflow-hidden border border-slate-200 shadow-sm relative group">
                  <img src={referenceImage} alt="Reference" className="w-full h-full object-cover" />
                  <button 
                    type="button" 
                    onClick={(e) => {e.preventDefault(); setReferenceImage(null);}} 
                    className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600"
                    title="Remove Image"
                  >
                    ✕
                  </button>
                </div>
              )}
              <p className="text-xs text-slate-500 mt-2">
                {referenceImage 
                  ? "ছবি আপলোড করা হয়েছে। নিচের ফর্ম পূরণ করা এখন অপশনাল। AI অটোমেটিক ব্যাকগ্রাউন্ড তৈরি করবে।" 
                  : "আপনার প্রোডাক্টের ছবি দিন, আমরা ব্যাকগ্রাউন্ড তৈরি করে দিবো।"}
              </p>
            </div>

            <div className={`space-y-4 transition-opacity ${referenceImage ? 'opacity-80' : 'opacity-100'}`}>
              <Input 
                label={`পণ্যের নাম ${referenceImage ? '(অপশনাল)' : '*'}`}
                placeholder="যেমন: লেদার স্নিকার্স"
                value={formData.productName}
                onChange={e => setFormData({...formData, productName: e.target.value})}
                required={!referenceImage}
              />
              <div className="grid grid-cols-2 gap-4">
                <Input 
                  label={`ক্যাটাগরি ${referenceImage ? '(অপশনাল)' : '*'}`}
                  placeholder="যেমন: জুতা"
                  value={formData.category}
                  onChange={e => setFormData({...formData, category: e.target.value})}
                  required={!referenceImage}
                />
                <Input 
                  label={`টার্গেট অডিয়েন্স ${referenceImage ? '(অপশনাল)' : '*'}`}
                  placeholder="যেমন: তরুণ"
                  value={formData.audience}
                  onChange={e => setFormData({...formData, audience: e.target.value})}
                  required={!referenceImage}
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">স্টাইল</label>
                  <select 
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.style}
                    onChange={e => setFormData({...formData, style: e.target.value})}
                  >
                    <option value="modern">মডার্ন</option>
                    <option value="luxury">লাক্সারি</option>
                    <option value="minimal">মিনিমাল</option>
                    <option value="bold">বোল্ড</option>
                    <option value="vintage">ভিন্টেজ</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">ব্যাকগ্রাউন্ড</label>
                  <select 
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.background}
                    onChange={e => setFormData({...formData, background: e.target.value})}
                  >
                    <option value="auto">✨ AI মানানসই (Auto)</option>
                    <option value="white studio">হোয়াইট স্টুডিও</option>
                    <option value="marble">মার্বেল টেক্সচার</option>
                    <option value="dark luxury">ডার্ক লাক্সারি</option>
                    <option value="outdoor">আউটডোর</option>
                    <option value="soft pastel">সফট প্যাস্টেল</option>
                    <option value="wooden table">কাঠের টেবিল</option>
                  </select>
                </div>
              </div>
            </div>

            <Button type="submit" isLoading={loading} className="w-full bg-gradient-to-r from-purple-600 to-blue-600">
              {referenceImage ? '📸 ম্যাজিক ফটোশুট (Image to Image)' : '📸 ছবি জেনারেট করুন (Text to Image)'}
            </Button>
          </form>
        </Card>
        
        {imageHistory.length > 0 && (
          <Card title="গ্যালারি (History)">
            <div className="grid grid-cols-3 gap-2 max-h-96 overflow-y-auto p-1">
              {imageHistory.map((item) => (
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
          <Card title="আপনার প্রোডাক্ট ফটো" className="overflow-hidden">
            <div className="aspect-square bg-slate-100 rounded-lg overflow-hidden flex items-center justify-center border border-slate-200">
              <img src={resultImage} alt="Generated Product" className="w-full h-full object-contain" />
            </div>
            <div className="mt-4">
               <a 
                 href={resultImage} 
                 download={`sellboost-product-${Date.now()}.png`}
                 className="block w-full text-center bg-blue-600 text-white font-medium py-2 rounded-lg hover:bg-blue-700 transition-colors"
               >
                 ⬇️ ডাউনলোড করুন
               </a>
            </div>
          </Card>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 border-2 border-dashed border-slate-200 rounded-xl p-10 min-h-[400px]">
            <div className="text-6xl mb-4">📸</div>
            <p className="text-center max-w-xs">
              {referenceImage 
                ? 'এখন "ম্যাজিক ফটোশুট" বাটনে ক্লিক করুন' 
                : 'রেফারেন্স ছবি আপলোড করুন অথবা ফর্ম পূরণ করুন'
              }
            </p>
          </div>
        )}
      </div>
    </div>
  );
};