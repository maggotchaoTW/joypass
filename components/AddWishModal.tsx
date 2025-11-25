import React, { useState, useEffect, useRef } from 'react';
import { WishType, AIAnalysisResult, WishItem } from '../types';
import { CATEGORIES } from '../constants';
import { analyzeWishItem } from '../services/geminiService';
import { X, Sparkles, Loader2, Calendar as CalendarIcon, Infinity as InfinityIcon, Image as ImageIcon, Link as LinkIcon, StickyNote, Upload } from 'lucide-react';

interface AddWishModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (data: any) => void;
  onUpdate: (id: string, data: Partial<WishItem>) => void;
  editingItem?: WishItem | null;
}

export const AddWishModal: React.FC<AddWishModalProps> = ({ isOpen, onClose, onAdd, onUpdate, editingItem }) => {
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState<string>('');
  const [category, setCategory] = useState('Other');
  const [type, setType] = useState<WishType>(WishType.INDEFINITE);
  const [deadline, setDeadline] = useState('');
  const [link, setLink] = useState('');
  const [note, setNote] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiData, setAiData] = useState<AIAnalysisResult | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load data when editingItem changes
  useEffect(() => {
    if (editingItem) {
      setTitle(editingItem.title);
      setPrice(editingItem.price.toString());
      setCategory(editingItem.category);
      setType(editingItem.type);
      setDeadline(editingItem.deadline || '');
      setLink(editingItem.link || '');
      setNote(editingItem.note || '');
      setImageUrl(editingItem.imageUrl || '');
      // Priority/Motivation logic removed
    } else {
      // Reset defaults for new item
      resetForm();
    }
  }, [editingItem, isOpen]);

  const resetForm = () => {
    setTitle('');
    setPrice('');
    setCategory('Other');
    setType(WishType.INDEFINITE);
    setDeadline('');
    setLink('');
    setNote('');
    setImageUrl('');
    setAiData(null);
  };

  const handleMagicFill = async () => {
    if (!title) return;
    setIsAnalyzing(true);
    const result = await analyzeWishItem(title);
    setIsAnalyzing(false);

    if (result) {
      setAiData(result);
      setCategory(result.category);
      setPrice(result.estimatedPrice.toString());
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const wishData = {
      title,
      price: parseFloat(price) || 0,
      category,
      type,
      deadline: type === WishType.LIMITED ? deadline : undefined,
      aiMotivation: undefined, // Removed feature
      priority: 'medium' as const, // Default, removed feature
      link,
      note,
      imageUrl
    };

    if (editingItem) {
        onUpdate(editingItem.id, wishData);
    } else {
        onAdd(wishData);
    }
    
    resetForm();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-gray-900/40 backdrop-blur-sm p-0 sm:p-4">
      <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl animate-in slide-in-from-bottom-10 max-h-[90vh] overflow-y-auto no-scrollbar">
        
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-gray-900">{editingItem ? '編輯願望' : '新增願望'}</h2>
          <button onClick={onClose} className="p-2 bg-gray-50 rounded-full hover:bg-gray-100 text-gray-500">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          
          {/* Title Input with Magic Button */}
          <div className="relative">
            <label className="block text-sm font-bold text-gray-700 mb-1.5">我想買...</label>
            <div className="flex space-x-2">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="例如：Switch 遊戲機"
                className="flex-1 px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all placeholder:text-gray-400"
                required
              />
              {!editingItem && (
                  <button
                  type="button"
                  onClick={handleMagicFill}
                  disabled={!title || isAnalyzing}
                  className="px-4 py-2 bg-gradient-to-br from-primary-400 to-primary-600 text-white rounded-xl shadow-md shadow-primary-200 hover:shadow-lg disabled:opacity-50 disabled:shadow-none flex items-center justify-center transition-all"
                >
                  {isAnalyzing ? <Loader2 size={20} className="animate-spin" /> : <Sparkles size={20} />}
                </button>
              )}
            </div>
            {aiData && !editingItem && (
                <div className="mt-2 p-2 bg-gold-50 rounded-lg border border-gold-100 flex items-start space-x-2">
                    <Sparkles size={14} className="text-gold-500 mt-0.5" />
                    <p className="text-xs text-gold-700">
                      AI 建議：<span className="font-bold">{CATEGORIES[aiData.category]?.label}</span>，
                      預估 <span className="font-bold">${aiData.estimatedPrice.toLocaleString()}</span>
                    </p>
                </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
             {/* Category */}
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1.5">分類</label>
              <div className="relative">
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none appearance-none"
                >
                  {Object.entries(CATEGORIES).map(([key, config]) => (
                    <option key={key} value={key}>{config.label}</option>
                  ))}
                </select>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                </div>
              </div>
            </div>

            {/* Price */}
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1.5">預估價格 ($)</label>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="0"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none placeholder:text-gray-400"
              />
            </div>
          </div>

          {/* Type Selector */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">目標類型</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setType(WishType.INDEFINITE)}
                className={`flex items-center justify-center space-x-2 py-3 rounded-xl border-2 transition-all ${
                  type === WishType.INDEFINITE 
                    ? 'border-primary-500 bg-primary-50 text-primary-600' 
                    : 'border-gray-100 text-gray-400 hover:bg-gray-50'
                }`}
              >
                <InfinityIcon size={18} />
                <span className="font-bold text-sm">無限</span>
              </button>
              <button
                type="button"
                onClick={() => setType(WishType.LIMITED)}
                className={`flex items-center justify-center space-x-2 py-3 rounded-xl border-2 transition-all ${
                  type === WishType.LIMITED 
                    ? 'border-primary-500 bg-primary-50 text-primary-600' 
                    : 'border-gray-100 text-gray-400 hover:bg-gray-50'
                }`}
              >
                <CalendarIcon size={18} />
                <span className="font-bold text-sm">限時</span>
              </button>
            </div>
          </div>

          {/* Deadline Input (Conditional) */}
          {type === WishType.LIMITED && (
            <div className="animate-in fade-in slide-in-from-top-2 duration-200">
              <label className="block text-sm font-bold text-gray-700 mb-1.5">目標日期</label>
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                required={type === WishType.LIMITED}
              />
            </div>
          )}

          {/* Expanded Fields: Image, Link, Note */}
          <div className="space-y-4 pt-2 border-t border-gray-100">
            
            {/* Image Upload */}
            <div>
                <label className="block text-sm font-bold text-gray-700 mb-1.5 flex items-center">
                    <ImageIcon size={14} className="mr-1.5 text-gray-400" />
                    圖片
                </label>
                <div 
                    onClick={() => fileInputRef.current?.click()}
                    className={`relative w-full h-32 border-2 border-dashed rounded-xl flex flex-col items-center justify-center cursor-pointer transition-colors overflow-hidden ${imageUrl ? 'border-primary-300 bg-gray-50' : 'border-gray-200 hover:border-primary-300 hover:bg-gray-50'}`}
                >
                    {imageUrl ? (
                        <>
                            <img src={imageUrl} alt="Preview" className="w-full h-full object-contain bg-gray-50 opacity-90" />
                            <div className="absolute inset-0 flex items-center justify-center bg-black/30 text-white font-medium opacity-0 hover:opacity-100 transition-opacity">
                               更換圖片
                            </div>
                        </>
                    ) : (
                        <div className="text-center text-gray-400">
                            <Upload size={24} className="mx-auto mb-1" />
                            <span className="text-xs">點擊上傳圖片</span>
                        </div>
                    )}
                    <input 
                        ref={fileInputRef}
                        type="file" 
                        accept="image/*" 
                        className="hidden" 
                        onChange={handleImageUpload}
                    />
                </div>
            </div>

            {/* Link */}
            <div>
                <label className="block text-sm font-bold text-gray-700 mb-1.5 flex items-center">
                    <LinkIcon size={14} className="mr-1.5 text-gray-400" />
                    相關連結
                </label>
                <input
                    type="url"
                    value={link}
                    onChange={(e) => setLink(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none text-sm placeholder:text-gray-400"
                />
            </div>

            {/* Note */}
            <div>
                <label className="block text-sm font-bold text-gray-700 mb-1.5 flex items-center">
                    <StickyNote size={14} className="mr-1.5 text-gray-400" />
                    備註
                </label>
                <textarea
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="寫下型號、規格或備註..."
                    rows={2}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none text-sm placeholder:text-gray-400 resize-none"
                />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-4 mt-6 bg-gray-900 text-white font-bold text-lg rounded-2xl shadow-xl hover:bg-gray-800 transition-transform active:scale-[0.98]"
          >
            {editingItem ? '儲存修改' : '加入 JoyPass 清單'}
          </button>
        </form>
      </div>
    </div>
  );
};