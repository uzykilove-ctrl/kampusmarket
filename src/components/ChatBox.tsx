/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { useMarket } from '../context/MarketContext';
import { Chat, Message } from '../types';
import { Send, Image, MessageSquare, ArrowLeft, ArrowUpRight, ShieldCheck } from 'lucide-react';

interface ChatBoxProps {
  onClose: () => void;
  initialChatId?: string | null;
}

export const ChatBox: React.FC<ChatBoxProps> = ({ onClose, initialChatId }) => {
  const { 
    chats, messages, sendMessage, currentUser, products, activeChatId, setActiveChatId
  } = useMarket();

  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Set active chat initially if provided
  useEffect(() => {
    if (initialChatId) {
      setActiveChatId(initialChatId);
    } else if (chats.length > 0 && !activeChatId) {
      setActiveChatId(chats[0].id);
    }
  }, [initialChatId, chats, activeChatId]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, activeChatId, isTyping]);

  // Handle typing indicator simulation
  useEffect(() => {
    if (activeChatId) {
      // Find recipient details
      const activeChat = chats.find(c => c.id === activeChatId);
      if (!activeChat) return;

      const recipientId = activeChat.buyerId === currentUser?.id ? activeChat.sellerId : activeChat.buyerId;
      if (recipientId === 'system') return;

      // Filter messages in this chat
      const chatMsgs = messages.filter(m => m.chatId === activeChatId);
      if (chatMsgs.length === 0) return;

      // If the last message is from the currentUser, simulate typing indicator
      const lastMsg = chatMsgs[chatMsgs.length - 1];
      if (lastMsg.senderId === currentUser?.id) {
        setIsTyping(true);
        const timer = setTimeout(() => {
          setIsTyping(false);
        }, 1300); // hides just before auto-message is appended
        return () => clearTimeout(timer);
      }
    }
  }, [messages, activeChatId, chats, currentUser]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !activeChatId) return;

    sendMessage(activeChatId, inputText.trim());
    setInputText('');
  };

  const getRecipientName = (chat: Chat) => {
    if (!currentUser) return '';
    return chat.buyerId === currentUser.id ? chat.sellerName : chat.buyerName;
  };

  const getRecipientAvatar = (chat: Chat) => {
    if (!currentUser) return '';
    return chat.buyerId === currentUser.id ? chat.sellerAvatar : chat.buyerAvatar;
  };

  // Filter chats belonging to active logged-in user
  const userChats = chats.filter(c => 
    currentUser && (c.buyerId === currentUser.id || c.sellerId === currentUser.id)
  );

  const activeChat = chats.find(c => c.id === activeChatId);
  const activeChatMessages = activeChat 
    ? messages.filter(m => m.chatId === activeChat.id) 
    : [];

  const formatTime = (isoString: string) => {
    const d = new Date(isoString);
    return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(price);
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4">
      {/* Overlay backdrop */}
      <div 
        className="absolute inset-0 bg-slate-900/60 dark:bg-black/80 backdrop-blur-sm cursor-pointer" 
        onClick={onClose}
      />

      {/* Main Messaging Container */}
      <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-slate-100 dark:border-zinc-800 w-full max-w-5xl h-[85vh] overflow-hidden relative z-10 shadow-2xl flex">
        
        {/* Chat List Sider - visible on desktop, hides on mobile when chat is active */}
        <div className={`w-full md:w-1/3 border-r border-slate-50 dark:border-zinc-800 flex flex-col bg-slate-50/50 dark:bg-zinc-950/40 h-full ${activeChatId ? 'hidden md:flex' : 'flex'}`}>
          <div className="p-5 border-b border-slate-100 dark:border-zinc-800">
            <h3 className="font-heading font-extrabold text-lg text-slate-900 dark:text-white">Kotak Pesan</h3>
            <p className="text-[10px] text-slate-500 dark:text-zinc-500 font-bold uppercase tracking-wider mt-0.5">
              Negosiasi & COD Kampus JTIK
            </p>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-1">
            {userChats.length === 0 ? (
              <div className="text-center py-16 text-slate-400 dark:text-zinc-500">
                <MessageSquare className="w-10 h-10 mx-auto mb-2 opacity-30" />
                <p className="text-xs font-semibold">Belum ada obrolan.</p>
                <p className="text-[9px] px-6 mt-1">
                  Kirim pesan ke produk atau jasa yang ingin Anda nego/beli.
                </p>
              </div>
            ) : (
              userChats.map(c => {
                const isActive = c.id === activeChatId;
                const recipientName = getRecipientName(c);
                const recipientAvatar = getRecipientAvatar(c);
                
                return (
                  <button
                    key={c.id}
                    onClick={() => setActiveChatId(c.id)}
                    className={`w-full flex items-center space-x-3 p-3 rounded-2xl text-left transition-all cursor-pointer ${
                      isActive 
                        ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/10' 
                        : 'bg-white dark:bg-zinc-900/60 border border-slate-50 dark:border-zinc-800/40 hover:bg-slate-50 dark:hover:bg-zinc-800 text-slate-800 dark:text-zinc-100'
                    }`}
                  >
                    <img 
                      src={recipientAvatar} 
                      alt={recipientName} 
                      className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-zinc-700 shrink-0" 
                    />
                    
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold truncate pr-2">
                          {recipientName}
                        </h4>
                        <span className={`text-[9px] shrink-0 font-semibold ${isActive ? 'text-white/80' : 'text-slate-400 dark:text-zinc-500'}`}>
                          {formatTime(c.updatedAt)}
                        </span>
                      </div>
                      <p className={`text-[10px] font-bold uppercase tracking-wider mt-0.5 truncate ${isActive ? 'text-orange-100' : 'text-slate-400 dark:text-zinc-500'}`}>
                        {c.productTitle}
                      </p>
                      <p className={`text-[11px] mt-1 truncate ${isActive ? 'text-orange-50' : 'text-slate-500 dark:text-zinc-400 font-medium'}`}>
                        {c.lastMessage}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Messaging Box Window */}
        <div className={`w-full md:w-2/3 flex flex-col h-full bg-white dark:bg-zinc-900 ${!activeChatId ? 'hidden md:flex items-center justify-center' : 'flex'}`}>
          {activeChat ? (
            <>
              {/* Header: User Profile and Back Button */}
              <div className="p-4 border-b border-slate-50 dark:border-zinc-800/60 flex items-center justify-between shrink-0">
                <div className="flex items-center space-x-3 min-w-0">
                  <button 
                    onClick={() => setActiveChatId(null)}
                    className="md:hidden p-2 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-lg text-slate-500 dark:text-zinc-400 mr-1 cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>

                  <img 
                    src={getRecipientAvatar(activeChat)} 
                    alt={getRecipientName(activeChat)} 
                    className="w-10 h-10 rounded-full object-cover border border-slate-200"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center space-x-1">
                      <h4 className="text-xs font-extrabold text-slate-800 dark:text-zinc-200 truncate">
                        {getRecipientName(activeChat)}
                      </h4>
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" title="Akun Mahasiswa Terverifikasi" />
                    </div>
                    <p className="text-[10px] text-emerald-500 font-bold uppercase tracking-wider">
                      ● ONLINE (MAHASISWA JTIK)
                    </p>
                  </div>
                </div>

                <button
                  onClick={onClose}
                  className="hidden md:inline-flex items-center space-x-1.5 px-3.5 py-1.5 border border-slate-100 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 hover:bg-slate-100 text-slate-500 dark:text-zinc-400 text-xs font-bold rounded-xl transition-all cursor-pointer"
                >
                  <span>Tutup</span>
                </button>
              </div>

              {/* Product Reference Sticky Card */}
              {activeChat.productId && (
                <div className="bg-slate-50/70 dark:bg-zinc-950/30 p-3.5 border-b border-slate-100 dark:border-zinc-850/40 flex items-center justify-between shrink-0">
                  <div className="flex items-center space-x-3 min-w-0">
                    <img 
                      src={activeChat.productImage} 
                      alt={activeChat.productTitle} 
                      className="w-10 h-10 rounded-lg object-cover border border-slate-100 shrink-0" 
                    />
                    <div className="min-w-0">
                      <h5 className="text-xs font-bold text-slate-800 dark:text-zinc-200 truncate leading-snug">
                        {activeChat.productTitle}
                      </h5>
                      <span className="text-xs font-extrabold text-orange-500">
                        {formatPrice(activeChat.productPrice || 0)}
                      </span>
                    </div>
                  </div>
                  <span className="text-[9px] font-bold bg-orange-100 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400 px-2.5 py-1 rounded-md shrink-0 uppercase tracking-wider">
                    {activeChat.productType}
                  </span>
                </div>
              )}

              {/* Messaging Streams Container */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {activeChatMessages.map((m) => {
                  const isMe = m.senderId === currentUser?.id;
                  const isSystem = m.senderId === 'system';

                  if (isSystem) {
                    return (
                      <div key={m.id} className="flex justify-center my-3">
                        <div className="max-w-md bg-gradient-to-r from-orange-50 to-orange-100/50 dark:from-orange-950/20 dark:to-orange-950/5 border border-orange-200/50 dark:border-orange-900/20 p-3.5 rounded-2xl text-center shadow-xs">
                          <p className="text-[11px] text-orange-700 dark:text-orange-400 font-semibold leading-relaxed">
                            {m.text}
                          </p>
                          <span className="text-[9px] text-slate-400 dark:text-zinc-600 font-bold block mt-1">
                            {formatTime(m.createdAt)}
                          </span>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div 
                      key={m.id}
                      className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`max-w-[70%] flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                        <div className={`p-3.5 rounded-2xl text-xs font-medium leading-relaxed ${
                          isMe 
                            ? 'bg-orange-500 text-white rounded-br-none shadow-md shadow-orange-500/10' 
                            : 'bg-slate-100 dark:bg-zinc-850 text-slate-800 dark:text-zinc-100 rounded-bl-none'
                        }`}>
                          <p>{m.text}</p>
                        </div>
                        <span className="text-[9px] text-slate-400 dark:text-zinc-500 font-bold mt-1 px-1">
                          {formatTime(m.createdAt)}
                        </span>
                      </div>
                    </div>
                  );
                })}

                {/* Simulated Typing Indicator */}
                {isTyping && (
                  <div className="flex justify-start">
                    <div className="bg-slate-100 dark:bg-zinc-850 px-4 py-3 rounded-2xl rounded-bl-none flex items-center space-x-1">
                      <span className="w-1.5 h-1.5 bg-slate-400 dark:bg-zinc-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-1.5 h-1.5 bg-slate-400 dark:bg-zinc-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-1.5 h-1.5 bg-slate-400 dark:bg-zinc-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Messaging Input Footer */}
              <form 
                onSubmit={handleSend}
                className="p-4 border-t border-slate-50 dark:border-zinc-800/60 flex items-center space-x-2 shrink-0 bg-white dark:bg-zinc-900"
              >
                <button
                  type="button"
                  className="p-2.5 hover:bg-slate-50 dark:hover:bg-zinc-800 text-slate-400 hover:text-slate-600 rounded-xl shrink-0 cursor-pointer border border-transparent hover:border-slate-100 dark:hover:border-zinc-800"
                  title="Simulasikan Kirim Gambar"
                >
                  <Image className="w-5 h-5" />
                </button>

                <input
                  type="text"
                  placeholder="Ketik nego, lokasi COD, atau pesan janjian..."
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  className="flex-1 bg-slate-50 dark:bg-zinc-950 p-3 text-xs border border-slate-100 dark:border-zinc-800/80 rounded-xl focus:outline-none focus:border-orange-500 focus:bg-white dark:focus:bg-zinc-900 text-slate-800 dark:text-zinc-100"
                />

                <button
                  type="submit"
                  disabled={!inputText.trim()}
                  className={`p-3 rounded-xl shrink-0 transition-colors cursor-pointer ${
                    inputText.trim() 
                      ? 'bg-orange-500 hover:bg-orange-600 text-white shadow-md shadow-orange-500/15' 
                      : 'bg-slate-100 dark:bg-zinc-800 text-slate-300 dark:text-zinc-700 cursor-not-allowed'
                  }`}
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-400 dark:text-zinc-500 bg-slate-50/20 dark:bg-zinc-950/10">
              <MessageSquare className="w-16 h-16 opacity-20 mb-3" />
              <h4 className="font-heading font-extrabold text-sm text-slate-700 dark:text-zinc-300">
                Pilih Obrolan Mahasiswa
              </h4>
              <p className="text-[11px] max-w-sm mt-1">
                Gunakan menu di samping kiri untuk mengaktifkan obrolan transaksi Anda. 
                Disarankan janjian COD di area kampus JTIK demi keamanan.
              </p>
              
              <button
                onClick={onClose}
                className="mt-6 md:hidden px-4 py-2 bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 text-slate-600 dark:text-zinc-300 text-xs font-bold rounded-xl transition-all cursor-pointer"
              >
                Kembali ke Marketplace
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
