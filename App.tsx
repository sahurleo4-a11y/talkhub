/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { auth, signInWithGoogle } from './lib/firebase';
import { onAuthStateChanged, User as FirebaseUser, signOut } from 'firebase/auth';
import { Moon, Sun, Trash2, ChevronDown, Users, Send, Copy, Check, Settings, CloudSun, CloudRain, CloudLightning, CloudFog, Cloud, SunDim, User, Globe, Languages, Coffee, Snowflake, Utensils, Plus, Minus, ShoppingBag, Sparkles, ArrowRight, MessageSquare, ShoppingCart, ChevronUp, Search, X, Award, Lock, Trophy, BookOpen, LogOut } from 'lucide-react';
import { io, Socket } from 'socket.io-client';
import cafeImage from './assets/images/cafe_da_esquina_1786396215242.jpg';
import { worldData, getEstados } from './data';
import { translations, Language } from './translations';
import { 
  getAllBadgesWithState, 
  getSavedBadges, 
  saveBadgesState, 
  INITIAL_BADGES, 
  BadgeWithState, 
  BadgeCategory, 
  BadgeState 
} from './badges';
import Markdown from 'react-markdown';

const stripMarkdown = (md: string) => {
  return md
    .replace(/(\*\*|__)(.*?)\1/g, '$2') // bold
    .replace(/(\*|_)(.*?)\1/g, '$2') // italic
    .replace(/~~(.*?)~~/g, '$1') // strikethrough
    .replace(/`{1,3}([^`]*)`{1,3}/g, '$1') // code
    .replace(/#+\s+(.*)/g, '$1') // headers
    .replace(/\[(.*?)\]\(.*?\)/g, '$1') // links
    .replace(/^\s*[->*+]\s+/gm, '') // list items / blockquotes
    .trim();
};

export interface MenuItem {
  id: string;
  category: 'hot' | 'iced' | 'sides';
  name: string;
  description: string;
  price: number;
  popular?: boolean;
  badge?: string;
}

export const MENU_ITEMS: MenuItem[] = [
  // Cafés Quentes
  {
    id: 'expresso',
    category: 'hot',
    name: 'Expresso Tradicional',
    description: 'Aquele clássico forte, encorpado e com uma crema aveludada e perfeita.',
    price: 7.50,
    badge: 'Clássico'
  },
  {
    id: 'coado',
    category: 'hot',
    name: 'Coadinho na Hora',
    description: 'Passado na hora direto no coador de pano, com aquele aroma inconfundível de casa de vó.',
    price: 8.00,
    badge: 'Artesanal'
  },
  {
    id: 'latte',
    category: 'hot',
    name: 'Latte Clássico',
    description: 'Espresso duplo com leite vaporizado super cremoso e latte art especial.',
    price: 12.00,
    popular: true
  },
  {
    id: 'capuccino',
    category: 'hot',
    name: 'Capuccino Brasileiro',
    description: 'Blend especial de café, leite cremoso, cacau em pó e um toque aconchegante de canela.',
    price: 13.50
  },
  {
    id: 'latte_castanha',
    category: 'hot',
    name: 'Latte de Castanha do Pará',
    description: 'O carro-chefe da casa! Espresso, leite vaporizado e xarope artesanal de Castanha do Pará.',
    price: 16.00,
    popular: true,
    badge: 'Favorito'
  },

  // Cafés Gelados
  {
    id: 'iced_latte',
    category: 'iced',
    name: 'Iced Latte',
    description: 'Espresso duplo, leite gelado e pedras de gelo. Refrescante e equilibrado.',
    price: 13.00
  },
  {
    id: 'frappe',
    category: 'iced',
    name: 'Frappé Latte House',
    description: 'Batido com sorvete cremoso de baunilha, espresso, calda de chocolate e chantilly.',
    price: 18.00,
    popular: true,
    badge: 'Especial'
  },
  {
    id: 'cold_brew',
    category: 'iced',
    name: 'Cold Brew',
    description: 'Café extraído a frio lentamente por 12 horas. Leve, de baixa acidez e naturalmente adocicado.',
    price: 15.00
  },

  // Para Acompanhar
  {
    id: 'pao_queijo',
    category: 'sides',
    name: 'Pão de Queijo',
    description: 'Quentinho do forno, crocante por fora e puxando bastante queijo meia-cura por dentro.',
    price: 7.00,
    popular: true,
    badge: 'Quentinho'
  },
  {
    id: 'bolo_vo',
    category: 'sides',
    name: 'Bolo de Vó (Fatia)',
    description: 'Opções do dia: Cenoura com calda bem cremosa de chocolate ou Fubá cremoso com goiabada.',
    price: 10.00
  },
  {
    id: 'tapioca',
    category: 'sides',
    name: 'Tapioca na Manteiga',
    description: 'Fininha, crocante e dourada na chapa com manteiga de garrafa.',
    price: 9.00
  },
  {
    id: 'toast_queijo',
    category: 'sides',
    name: 'Toast de Queijo Coalho com Mel',
    description: 'Pão de fermentação natural tostado na chapa com queijo coalho grelhado e fio de mel orgânico.',
    price: 16.00,
    popular: true,
    badge: 'Chef'
  }
];

export default function App() {
  const [siteLang, setSiteLang] = useState<Language>(() => {
    const saved = localStorage.getItem('talkhub_site_language');
    return (saved as Language) || 'pt';
  });

  const t = translations[siteLang] || translations.pt;
  
  const [currentView, setCurrentView] = useState<'home' | 'espacos' | 'chat_cafe' | 'cultura' | 'chat_comunitario' | 'admin_mundo' | 'perfil' | 'cardapio' | 'chat_ideia'>('home');
  const [selectedIdeaId, setSelectedIdeaId] = useState<number | null>(null);
  const [communityIdeas, setCommunityIdeas] = useState<{
    id: number;
    title: string;
    description: string;
    author: string;
    timestamp: string;
    messages: {id: number, text: string, senderName: string, timestamp: string}[];
  }[]>(() => {
    const saved = localStorage.getItem('talkhub_community_ideas');
    if (saved) {
      const parsed = JSON.parse(saved);
      return parsed.map((idea: any) => ({
        ...idea,
        author: idea.author === 'Lúcio' ? 'Bibliotecária' : idea.author
      }));
    }
    return [
      {
        id: 1,
        title: t.defaultIdeas.garden.title,
        description: t.defaultIdeas.garden.description,
        author: 'Barista',
        timestamp: new Date().toLocaleDateString(siteLang === 'pt' ? 'pt-BR' : siteLang === 'es' ? 'es-ES' : 'en-US'),
        messages: []
      },
      {
        id: 2,
        title: t.defaultIdeas.club.title,
        description: t.defaultIdeas.club.description,
        author: 'Bibliotecária',
        timestamp: new Date().toLocaleDateString(siteLang === 'pt' ? 'pt-BR' : siteLang === 'es' ? 'es-ES' : 'en-US'),
        messages: []
      }
    ];
  });

  useEffect(() => {
    localStorage.setItem('talkhub_community_ideas', JSON.stringify(communityIdeas));
  }, [communityIdeas]);

  const [ideaInput, setIdeaInput] = useState({ title: '', description: '' });
  const [showIdeaModal, setShowIdeaModal] = useState(false);
  const [ideaChatInput, setIdeaChatInput] = useState('');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };
  
  // Interface Language & Real Country
  const [realCountry, setRealCountry] = useState<string>(() => {
    return localStorage.getItem('talkhub_real_country') || 'Brasil';
  });

  const [profileTab, setProfileTab] = useState<'persona' | 'badges' | 'real_language'>('persona');

  // Badges System State & Helpers
  const [badgesState, setBadgesState] = useState<Record<string, BadgeState>>(() => getSavedBadges());
  const [badgeToast, setBadgeToast] = useState<{ id: string; name: string; description: string; icon: string } | null>(null);
  const [selectedBadge, setSelectedBadge] = useState<BadgeWithState | null>(null);
  const [badgeFilter, setBadgeFilter] = useState<BadgeCategory>('todas');
  const [visitedViews, setVisitedViews] = useState<Set<string>>(() => new Set(['home']));
  const [communitySentCount, setCommunitySentCount] = useState<number>(0);

  const unlockBadge = (id: string) => {
    setBadgesState(prev => {
      if (prev[id]?.unlocked) return prev;
      const nowStr = new Date().toLocaleDateString('pt-BR', { 
        day: '2-digit', 
        month: '2-digit', 
        year: 'numeric', 
        hour: '2-digit', 
        minute: '2-digit' 
      });
      const updated = {
        ...prev,
        [id]: { unlocked: true, unlockedAt: nowStr }
      };
      saveBadgesState(updated);

      const def = INITIAL_BADGES.find(b => b.id === id);
      if (def) {
        setBadgeToast({
          id: def.id,
          name: def.name,
          description: def.description,
          icon: def.icon
        });
        setTimeout(() => {
          setBadgeToast(prevToast => (prevToast?.id === id ? null : prevToast));
        }, 5000);
      }
      return updated;
    });
  };

  const navigateToView = (view: typeof currentView) => {
    setCurrentView(view);
    setVisitedViews(prev => {
      const next = new Set(prev);
      next.add(view);
      if (next.size >= 3) {
        unlockBadge('viajante');
      }
      return next;
    });
    if (view === 'cultura') {
      unlockBadge('curioso');
    }
  };

  const allBadgesList = INITIAL_BADGES.map(def => {
    const isUnlocked = Boolean(badgesState[def.id]?.unlocked);
    const unlockedAt = badgesState[def.id]?.unlockedAt;

    if (def.isSecret && !isUnlocked) {
      return {
        ...def,
        unlocked: false,
        unlockedAt: undefined,
        displayName: '???',
        displayIcon: '🔒',
        displayDescription: 'Uma história ainda não descoberta.',
      };
    }

    if (!isUnlocked) {
      return {
        ...def,
        unlocked: false,
        unlockedAt: undefined,
        displayName: def.name,
        displayIcon: '🔒',
        displayDescription: def.description,
      };
    }

    return {
      ...def,
      unlocked: true,
      unlockedAt,
      displayName: def.name,
      displayIcon: def.icon,
      displayDescription: def.description,
    };
  });

  const unlockedBadgeCount = allBadgesList.filter(b => b.unlocked).length;

  useEffect(() => {
    localStorage.setItem('talkhub_site_language', siteLang);
  }, [siteLang]);

  useEffect(() => {
    localStorage.setItem('talkhub_real_country', realCountry);
  }, [realCountry]);

  // User Profile
  const [userProfile, setUserProfile] = useState<{
    name: string;
    gender: string;
    age: string;
    country: string;
    realName?: string;
    livingCountry?: string;
    livingState?: string;
  }>(() => {
    const saved = localStorage.getItem('talkhub_user_profile');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return {
          name: parsed.name || '',
          gender: parsed.gender || '',
          age: parsed.age || '',
          country: parsed.country || 'Brasil',
          realName: parsed.realName || '',
          livingCountry: parsed.livingCountry || parsed.country || 'Brasil',
          livingState: parsed.livingState || ''
        };
      } catch (e) {
        console.error('Error parsing talkhub_user_profile', e);
      }
    }
    return { name: '', gender: '', age: '', country: 'Brasil', realName: '', livingCountry: 'Brasil', livingState: '' };
  });

  const [user, setUser] = useState<FirebaseUser | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser && !userProfile.name) {
        setUserProfile(prev => ({ ...prev, name: currentUser.displayName || '' }));
      }
    });
    return () => unsubscribe();
  }, [userProfile.name]);

  const handleGoogleLogin = async () => {
    try {
      await signInWithGoogle();
      showToast('Login realizado com sucesso! 🎉');
    } catch (error) {
      showToast('Erro ao fazer login com Google.');
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      showToast('Você saiu da conta.');
    } catch (error) {
      showToast('Erro ao sair da conta.');
    }
  };

  useEffect(() => {
    localStorage.setItem('talkhub_user_profile', JSON.stringify(userProfile));
  }, [userProfile]);

  // Barista Memory State (Cliente Fixo)
  const [baristaMemory, setBaristaMemory] = useState<{
    visitCount: number;
    totalCoffeesOrdered: number;
    favoriteCoffee: string;
    personalityNotes: string;
    lastResetAt?: string;
  }>(() => {
    try {
      const saved = localStorage.getItem('talkhub_barista_memory');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Error reading talkhub_barista_memory', e);
    }
    return {
      visitCount: 1,
      totalCoffeesOrdered: 0,
      favoriteCoffee: 'Latte de Castanha',
      personalityNotes: 'Cliente habitual, muito simpático e que aprecia conversas calmas na Latte House.'
    };
  });

  const [showBaristaNotebook, setShowBaristaNotebook] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('talkhub_barista_memory', JSON.stringify(baristaMemory));
      if (baristaMemory.totalCoffeesOrdered >= 10) {
        unlockBadge('cliente_fiel');
      }
    } catch (e) {
      console.error('Error saving talkhub_barista_memory', e);
    }
  }, [baristaMemory]);

  // Menu Order / Cart State
  const [cart, setCart] = useState<{ id: string; name: string; price: number; quantity: number }[]>(() => {
    const saved = localStorage.getItem('talkhub_menu_cart');
    return saved ? JSON.parse(saved) : [];
  });
  const [menuFilter, setMenuFilter] = useState<'all' | 'hot' | 'iced' | 'sides'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isCartExpanded, setIsCartExpanded] = useState(false);

  useEffect(() => {
    localStorage.setItem('talkhub_menu_cart', JSON.stringify(cart));
  }, [cart]);

  const handleAddToCart = (item: MenuItem) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { id: item.id, name: item.name, price: item.price, quantity: 1 }];
    });
    showToast(t.itemAddedToast);
  };

  const handleRemoveFromCart = (id: string) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === id);
      if (existing && existing.quantity > 1) {
        return prev.map(i => i.id === id ? { ...i, quantity: i.quantity - 1 } : i);
      }
      return prev.filter(i => i.id !== id);
    });
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const cartTotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  const checkTimeBadges = () => {
    const hr = new Date().getHours();
    if (hr >= 20 || hr < 6) {
      unlockBadge('encontro_noturno');
    }
  };

  const handleOrderToPrivateChat = () => {
    if (cart.length === 0) return;

    // Trigger Badges
    unlockBadge('pedido_cardapio');
    unlockBadge('primeiro_cafe');
    if (cart.some(item => MENU_ITEMS.find(m => m.id === item.id)?.category === 'sides')) {
      unlockBadge('sabores_artesanais');
    }
    checkTimeBadges();

    // Track orders in Barista Memory
    const itemsCount = cart.reduce((sum, i) => sum + i.quantity, 0);
    const topItem = [...cart].sort((a, b) => b.quantity - a.quantity)[0];
    setBaristaMemory(prev => {
      const nextCount = prev.totalCoffeesOrdered + itemsCount;
      if (nextCount >= 10) {
        unlockBadge('cliente_fiel');
      }
      return {
        ...prev,
        totalCoffeesOrdered: nextCount,
        favoriteCoffee: topItem ? topItem.name : prev.favoriteCoffee
      };
    });

    const orderSummary = cart.map(i => `${i.quantity}x ${i.name}`).join(', ');
    const orderText = siteLang === 'en'
      ? `Hello! I would like to order: ${orderSummary}.`
      : siteLang === 'es'
      ? `¡Hola! Me gustaría pedir: ${orderSummary}.`
      : `Olá barista! Gostaria de pedir: ${orderSummary}.`;

    setInputText(orderText);
    navigateToView('chat_cafe');
  };

  const handleOrderToCommunityTable = () => {
    if (cart.length === 0) return;

    // Trigger Badges
    unlockBadge('pedido_cardapio');
    unlockBadge('primeiro_cafe');
    if (cart.some(item => MENU_ITEMS.find(m => m.id === item.id)?.category === 'sides')) {
      unlockBadge('sabores_artesanais');
    }
    checkTimeBadges();

    // Track orders in Barista Memory
    const itemsCount = cart.reduce((sum, i) => sum + i.quantity, 0);
    const topItem = [...cart].sort((a, b) => b.quantity - a.quantity)[0];
    setBaristaMemory(prev => {
      const nextCount = prev.totalCoffeesOrdered + itemsCount;
      if (nextCount >= 10) {
        unlockBadge('cliente_fiel');
      }
      return {
        ...prev,
        totalCoffeesOrdered: nextCount,
        favoriteCoffee: topItem ? topItem.name : prev.favoriteCoffee
      };
    });

    const orderSummary = cart.map(i => `${i.quantity}x ${i.name}`).join(', ');
    const orderText = siteLang === 'en'
      ? `Hey barista, I would like to order at the table: ${orderSummary}.`
      : siteLang === 'es'
      ? `Opa barista, me gustaría pedir a la mesa: ${orderSummary}.`
      : `Opa barista! Gostaria de pedir para a mesa: ${orderSummary}.`;

    setCommunityInputText(orderText);
    navigateToView('chat_comunitario');
  };

  // World Weather Overrides (Admin)
  const [weatherOverrides, setWeatherOverrides] = useState<Record<string, { condition: string, temp: number }>>(() => {
    const saved = localStorage.getItem('talkhub_weather_overrides');
    return saved ? JSON.parse(saved) : {};
  });

  useEffect(() => {
    localStorage.setItem('talkhub_weather_overrides', JSON.stringify(weatherOverrides));
  }, [weatherOverrides]);
  
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const getWeatherDescription = (condition: string | undefined) => {
    if (!condition) return "";
    const lower = condition.toLowerCase();
    if (lower.includes('chuva') || lower.includes('chuvisco') || lower.includes('rain') || lower.includes('lluvia')) {
      return t.weatherAtmosphere.rainy;
    }
    if (lower.includes('ensolarado') || lower.includes('limpo') || lower.includes('sunny') || lower.includes('clear') || lower.includes('soleado') || lower.includes('despejado')) {
      return t.weatherAtmosphere.sunny;
    }
    if (lower.includes('tempestade') || lower.includes('trovoada') || lower.includes('storm') || lower.includes('thunderstorm') || lower.includes('tormenta')) {
      return t.weatherAtmosphere.stormy;
    }
    if (lower.includes('nublado') || lower.includes('encoberto') || lower.includes('cloudy') || lower.includes('overcast')) {
      return t.weatherAtmosphere.cloudy;
    }
    if (lower.includes('neblina') || lower.includes('nevoeiro') || lower.includes('fog') || lower.includes('mist') || lower.includes('niebla')) {
      return t.weatherAtmosphere.foggy;
    }
    return t.weatherAtmosphere.default;
  };

  const getTranslatedWeatherCondition = (condition: string | undefined) => {
    if (!condition) return "";
    const lower = condition.toLowerCase();
    if (lower.includes('ensolarado') || lower.includes('sunny')) return t.weatherCondition.sunny;
    if (lower.includes('nublado') || lower.includes('cloudy') || lower.includes('encoberto') || lower.includes('overcast')) return t.weatherCondition.cloudy;
    if (lower.includes('chuva') || lower.includes('rain') || lower.includes('chuvisco') || lower.includes('drizzle')) return t.weatherCondition.rainy;
    if (lower.includes('tempestade') || lower.includes('storm') || lower.includes('trovoada') || lower.includes('thunderstorm')) return t.weatherCondition.stormy;
    if (lower.includes('nevoeiro') || lower.includes('fog') || lower.includes('neblina') || lower.includes('mist')) return t.weatherCondition.foggy;
    if (lower.includes('neve') || lower.includes('snow')) return t.weatherCondition.snowy;
    if (lower.includes('limpo') || lower.includes('clear')) return t.weatherCondition.clear;
    return condition;
  };

  const [messages, setMessages] = useState<{id: number, text: string, sender: 'me' | 'other'}[]>(() => {
    const savedMessages = localStorage.getItem('latte_house_messages');
    if (savedMessages) {
      try {
        return JSON.parse(savedMessages);
      } catch (e) {
        console.error('Error parsing saved messages', e);
      }
    }
    return [
      { id: 1, text: t.initialGreeting, sender: 'other' }
    ];
  });

  useEffect(() => {
    setMessages(prev => {
      if (prev.length === 1 && prev[0].sender === 'other') {
        return [{ ...prev[0], text: t.initialGreeting }];
      }
      return prev;
    });
  }, [t.initialGreeting]);

  useEffect(() => {
    localStorage.setItem('latte_house_messages', JSON.stringify(messages));
  }, [messages]);
  const [inputText, setInputText] = useState('');

  const [isLoading, setIsLoading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Community Chat State
  const [socket, setSocket] = useState<Socket | null>(null);
  const [communityMessages, setCommunityMessages] = useState<any[]>([]);
  const [communityInputText, setCommunityInputText] = useState('');
  const [onlineCount, setOnlineCount] = useState(0);
  const [isBotTyping, setIsBotTyping] = useState(false);
  const [hasJoinedCommunity, setHasJoinedCommunity] = useState(false);
  const [userName, setUserName] = useState('');
  const [isRoomFull, setIsRoomFull] = useState(false);

  // Unread message tracking with persistent lastRead IDs
  const [lastReadPrivateMsgId, setLastReadPrivateMsgId] = useState<number>(() => {
    const saved = localStorage.getItem('latte_house_last_read_id');
    if (saved) return parseInt(saved, 10);
    const savedMessagesStr = localStorage.getItem('latte_house_messages');
    if (savedMessagesStr) {
      try {
        const parsed = JSON.parse(savedMessagesStr);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return Math.max(...parsed.map((m: any) => m.id || 0), 0);
        }
      } catch (e) {
        console.error('Error parsing saved messages for unread calculation', e);
      }
    }
    return 1;
  });

  const [lastReadCommunityMsgId, setLastReadCommunityMsgId] = useState<number>(() => {
    return parseInt(localStorage.getItem('latte_house_community_last_read_id') || '0', 10);
  });

  const privateUnreadCount = messages.filter(m => m.sender === 'other' && m.id > lastReadPrivateMsgId).length;
  const communityUnreadCount = communityMessages.filter(m => m.senderName !== userName && (m.id || 0) > lastReadCommunityMsgId).length;
  const unreadCount = privateUnreadCount + communityUnreadCount;

  const currentStates = getEstados(userProfile.livingCountry || userProfile.country || 'Brasil');

  const [selectedState, setSelectedState] = useState(() => {
    return localStorage.getItem('talkhub_user_state') || userProfile.livingState || '';
  });
  
  const [weatherData, setWeatherData] = useState<{temp: number, condition: string, location: string, time: string} | null>(null);

  const handleAddIdea = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ideaInput.title || !ideaInput.description) return;

    const newIdea = {
      id: Date.now(),
      title: ideaInput.title,
      description: ideaInput.description,
      author: userProfile.name || (siteLang === 'pt' ? 'Anônimo' : siteLang === 'es' ? 'Anónimo' : 'Anonymous'),
      timestamp: new Date().toLocaleDateString(siteLang === 'pt' ? 'pt-BR' : siteLang === 'es' ? 'es-ES' : 'en-US'),
      messages: []
    };

    setCommunityIdeas(prev => [newIdea, ...prev]);
    setIdeaInput({ title: '', description: '' });
    setShowIdeaModal(false);
    showToast(t.ideaSharedToast);
  };

  const handleSendIdeaMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ideaChatInput.trim() || selectedIdeaId === null) return;

    const newMessage = {
      id: Date.now(),
      text: ideaChatInput,
      senderName: userProfile.name || (siteLang === 'pt' ? 'Anônimo' : siteLang === 'es' ? 'Anónimo' : 'Anonymous'),
      timestamp: new Date().toLocaleTimeString(siteLang === 'pt' ? 'pt-BR' : siteLang === 'es' ? 'es-ES' : 'en-US', { hour: '2-digit', minute: '2-digit' })
    };

    setCommunityIdeas(prev => prev.map(idea => 
      idea.id === selectedIdeaId 
        ? { ...idea, messages: [...idea.messages, newMessage] }
        : idea
    ));
    setIdeaChatInput('');
  };

  const selectedIdea = communityIdeas.find(i => i.id === selectedIdeaId);
  
  const [currentTimeStr, setCurrentTimeStr] = useState(() => {
    return new Date().toLocaleTimeString(siteLang === 'pt' ? 'pt-BR' : siteLang === 'es' ? 'es-ES' : 'en-US', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit' });
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTimeStr(new Date().toLocaleTimeString(siteLang === 'pt' ? 'pt-BR' : siteLang === 'es' ? 'es-ES' : 'en-US', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit' }));
    }, 60000);
    return () => clearInterval(timer);
  }, [siteLang]);

  useEffect(() => {
    if (selectedState) {
      localStorage.setItem('talkhub_user_state', selectedState);
    }
  }, [selectedState]);

  useEffect(() => {
    if (!selectedState) {
      setWeatherData(null);
      return;
    }

    const fetchWeather = async () => {
      try {
        const stateInfo = currentStates.find(e => e.nome === selectedState);
        if (!stateInfo) return;
        
        // 1. Check if there's a manual world override for this state
        if (weatherOverrides[selectedState]) {
          setWeatherData({
            temp: weatherOverrides[selectedState].temp,
            condition: weatherOverrides[selectedState].condition,
            location: `${stateInfo.capital}, ${selectedState}`,
            time: new Date().toLocaleTimeString('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit' })
          });
          return;
        }

        const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(stateInfo.capital)}&count=1&language=pt&format=json`);
        const geoData = await geoRes.json();
        
        if (geoData.results && geoData.results.length > 0) {
          const { latitude, longitude } = geoData.results[0];
          
          const weatherRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&timezone=America%2FSao_Paulo`);
          const weatherJson = await weatherRes.json();
          
          if (weatherJson.current_weather) {
            const { temperature, weathercode, time } = weatherJson.current_weather;
            
            const weatherCodes: Record<number, string> = {
              0: 'Céu limpo',
              1: 'Predominantemente limpo',
              2: 'Parcialmente nublado',
              3: 'Encoberto',
              45: 'Nevoeiro',
              48: 'Nevoeiro',
              51: 'Chuvisco leve',
              53: 'Chuvisco moderado',
              55: 'Chuvisco forte',
              61: 'Chuva leve',
              63: 'Chuva moderada',
              65: 'Chuva forte',
              71: 'Neve leve',
              73: 'Neve moderada',
              75: 'Neve forte',
              77: 'Grãos de neve',
              80: 'Pancadas de chuva leve',
              81: 'Pancadas de chuva moderada',
              82: 'Pancadas de chuva forte',
              95: 'Trovoada',
              96: 'Trovoada com granizo',
              99: 'Trovoada com granizo',
            };
            
            const condition = weatherCodes[weathercode] || 'Desconhecido';
            
            const now = new Date();
            const timeStr = now.toLocaleTimeString('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit' });
            
            setWeatherData({
              temp: temperature,
              condition: condition,
              location: `${stateInfo.capital}, ${selectedState}`,
              time: timeStr
            });
          }
        }
      } catch (error) {
        console.error("Erro ao buscar clima:", error);
      }
    };

    fetchWeather();
    const interval = setInterval(fetchWeather, 30 * 60 * 1000);
    return () => clearInterval(interval);
  }, [selectedState, weatherOverrides]);

  // Mark private chat messages as read when viewing chat_cafe
  useEffect(() => {
    if (currentView === 'chat_cafe' && messages.length > 0) {
      const maxId = Math.max(...messages.map(m => m.id), 0);
      if (maxId > lastReadPrivateMsgId) {
        setLastReadPrivateMsgId(maxId);
        localStorage.setItem('latte_house_last_read_id', maxId.toString());
      }
    }
  }, [currentView, messages, lastReadPrivateMsgId]);

  // Mark community chat messages as read when viewing chat_comunitario
  useEffect(() => {
    if (currentView === 'chat_comunitario' && communityMessages.length > 0) {
      const maxId = Math.max(...communityMessages.map(m => m.id || 0), 0);
      if (maxId > lastReadCommunityMsgId) {
        setLastReadCommunityMsgId(maxId);
        localStorage.setItem('latte_house_community_last_read_id', maxId.toString());
      }
    }
  }, [currentView, communityMessages, lastReadCommunityMsgId]);
  
  const communityMessagesEndRef = useRef<HTMLDivElement>(null);
  const scrollToBottomCommunity = () => {
    communityMessagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };
  useEffect(() => {
    scrollToBottomCommunity();
  }, [communityMessages, isBotTyping]);

  useEffect(() => {
    if (currentView === 'chat_comunitario' && hasJoinedCommunity && !socket) {
      const newSocket = io();
      setSocket(newSocket);

      newSocket.on('history', (history: any[]) => {
        setCommunityMessages(history);
      });

      newSocket.on('message', (msg: any) => {
        setCommunityMessages(prev => {
          // Idempotent check
          if (prev.some(m => m.id === msg.id)) return prev;
          return [...prev, msg];
        });
      });

      newSocket.on('user_count', (count: number) => {
        setOnlineCount(count);
      });

      newSocket.on('room_full', (data: any) => {
        setIsRoomFull(true);
        newSocket.disconnect();
      });
      
      newSocket.on('bot_typing', (typing: boolean) => {
        setIsBotTyping(typing);
      });

      return () => {
        newSocket.disconnect();
      };
    }
    
    if (currentView !== 'chat_comunitario' && socket) {
      socket.disconnect();
      setSocket(null);
      setHasJoinedCommunity(false);
    }
  }, [currentView, hasJoinedCommunity]);

  const handleJoinCommunity = (e: React.FormEvent) => {
    e.preventDefault();
    if (userName.trim()) {
      setHasJoinedCommunity(true);
    }
  };

  const handleSendCommunityMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!communityInputText.trim() || !socket) return;
    
    // Trigger Badges
    unlockBadge('investigador');
    setCommunitySentCount(prev => {
      const next = prev + 1;
      if (next >= 5) {
        unlockBadge('voz_comunidade');
      }
      return next;
    });
    checkTimeBadges();

    const chatContext = {
      weather: weatherData ? {
        state: selectedState,
        condition: weatherData.condition,
        temp: weatherData.temp,
        time: weatherData.time
      } : null,
      userProfile: userProfile,
      siteLang: siteLang,
      realCountry: realCountry,
      order: cart,
      baristaMemory: baristaMemory
    };

    socket.emit('message', {
      text: communityInputText,
      senderName: userName,
      context: chatContext
    });
    
    setCommunityInputText('');
  };

  const [copiedMessageId, setCopiedMessageId] = useState<number | string | null>(null);

  const handleCopy = async (text: string, id: number | string) => {
    try {
      const cleanText = stripMarkdown(text);
      await navigator.clipboard.writeText(cleanText);
      setCopiedMessageId(id);
      setTimeout(() => setCopiedMessageId(null), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const handleClearChat = () => {
    const hasUserMessages = messages.some(m => m.sender === 'me');
    let nextVisits = baristaMemory.visitCount;

    if (hasUserMessages) {
      nextVisits += 1;
      setBaristaMemory(prev => ({
        ...prev,
        visitCount: nextVisits,
        lastResetAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }));
    }

    const currentFav = baristaMemory.favoriteCoffee || 'Latte de Castanha';
    const resetGreetings: Record<string, string> = {
      pt: hasUserMessages
        ? `Olá novamente! Que bom te ver de novo por aqui na Latte House! Como seu barista, fico muito feliz em te receber para a sua ${nextVisits}ª conversa. Quer pedir o de sempre (${currentFav})?`
        : `Olá! Como seu barista, continuo pronto para te atender na sua ${nextVisits}ª visita. O que gostaria de conversar ou pedir?`,
      en: hasUserMessages
        ? `Hello again! So good to see you back at Latte House! As your barista, I'm happy to welcome you for your visit #${nextVisits}. Want to order your usual (${currentFav})?`
        : `Hello! As your barista, I remain ready for visit #${nextVisits}. What would you like to chat about or order?`,
      es: hasUserMessages
        ? `¡Hola de nuevo! ¡Qué bueno verte de nuevo por Latte House! Como tu barista, me alegra darte la bienvenida a tu visita #${nextVisits}. ¿Quieres pedir tu de siempre (${currentFav})?`
        : `¡Hola! Como tu barista, sigo listo para la visita #${nextVisits}. ¿Qué te gustaría conversar o pedir?`
    };

    const greetingText = resetGreetings[siteLang] || resetGreetings.pt;
    const newMsg = { id: Date.now(), text: greetingText, sender: 'other' as const };
    setMessages([newMsg]);
    setLastReadPrivateMsgId(newMsg.id);
    localStorage.setItem('latte_house_last_read_id', newMsg.id.toString());

    if (hasUserMessages) {
      showToast('☕ O Barista registrou uma nova visita! Conversa gravada na memória.');
    } else {
      showToast('☕ Conversa limpa. (A contagem de visitas só aumenta quando há mensagens enviadas)');
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isLoading) return;
    
    const userMessage = { id: Date.now(), text: inputText, sender: 'me' as const };
    const newMessages = [...messages, userMessage];

    // Trigger Badges
    unlockBadge('primeiro_cafe');
    const myMsgs = newMessages.filter(m => m.sender === 'me').length;
    if (myMsgs >= 8 || /origem|história|historia|segredo|passado|fundação|fundacao/i.test(inputText)) {
      unlockBadge('barista_segredo');
    }
    checkTimeBadges();
    
    setMessages(newMessages);
    setInputText('');
    setIsLoading(true);
    
    try {
      const chatContext = {
        weather: weatherData ? {
          state: selectedState,
          condition: weatherData.condition,
          temp: weatherData.temp,
          time: weatherData.time
        } : null,
        userProfile: userProfile,
        siteLang: siteLang,
        realCountry: realCountry,
        order: cart,
        baristaMemory: baristaMemory
      };

      const response = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages, context: chatContext }),
      });
      
      const data = await response.json();
      
      if (response.ok && data.text) {
        setMessages(prev => [...prev, { id: Date.now(), text: data.text, sender: 'other' }]);
      } else {
        console.error('Gemini chat API error:', data);
        const errText = siteLang === 'en' ? 'Sorry, a communication error occurred.' : siteLang === 'es' ? 'Lo siento, ocurrió un error de comunicación.' : 'Desculpe, ocorreu um erro de comunicação.';
        setMessages(prev => [...prev, { id: Date.now(), text: errText, sender: 'other' }]);
      }
    } catch (error) {
      console.error('Network error during chat:', error);
      const connErrText = siteLang === 'en' ? 'Sorry, connection to the coffee shop was lost.' : siteLang === 'es' ? 'Lo siento, se perdió la conexión con la cafetería.' : 'Desculpe, a conexão com o café caiu.';
      setMessages(prev => [...prev, { id: Date.now(), text: connErrText, sender: 'other' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full h-full min-h-screen bg-[#F5F2ED] dark:bg-zinc-950 flex flex-col overflow-y-auto text-[#3D3D3D] dark:text-zinc-200 font-sans relative">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-8 left-1/2 -translate-x-1/2 bg-[#2D2D2A] dark:bg-zinc-800 text-white px-6 py-3 rounded-full text-sm font-medium shadow-lg z-50 animate-fade-in transition-all">
          {toastMessage}
        </div>
      )}

      <nav className="flex items-center justify-between px-4 sm:px-6 md:px-12 py-4 sm:py-8 border-b border-[#DCD7D0] dark:border-zinc-800">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => setCurrentView('home')}>
          <div className="w-10 h-10 bg-[#5A5A40] dark:bg-zinc-800 rounded-full flex items-center justify-center text-white font-serif text-xl italic shadow-xs">
            t
          </div>
          <span className="text-xl font-medium tracking-tight">TalkHub</span>
        </div>
        <div className="hidden md:flex gap-8 text-sm uppercase tracking-widest font-semibold text-[#8B867E] dark:text-zinc-400">
          <button onClick={() => setCurrentView('home')} className={`hover:text-[#5A5A40] dark:hover:text-zinc-300 transition-colors cursor-pointer ${currentView === 'home' ? 'text-[#5A5A40] dark:text-zinc-200 font-bold' : ''}`}>
            {t.community}
          </button>
          <button onClick={() => setCurrentView('espacos')} className={`relative hover:text-[#5A5A40] dark:hover:text-zinc-300 transition-colors cursor-pointer ${currentView === 'espacos' || currentView === 'chat_cafe' || currentView === 'chat_comunitario' ? 'text-[#5A5A40] dark:text-zinc-200 font-bold' : ''}`}>
            {t.spaces}
            {unreadCount > 0 && (
              <span className="absolute -top-2 -right-3 bg-red-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>
          <button onClick={() => setCurrentView('cultura')} className={`hover:text-[#5A5A40] dark:hover:text-zinc-300 transition-colors cursor-pointer ${currentView === 'cultura' ? 'text-[#5A5A40] dark:text-zinc-200 font-bold' : ''}`}>{t.culture}</button>
          <button onClick={() => setCurrentView('cardapio')} className={`relative hover:text-[#5A5A40] dark:hover:text-zinc-300 transition-colors cursor-pointer ${currentView === 'cardapio' ? 'text-[#5A5A40] dark:text-zinc-200 font-bold' : ''}`}>
            {t.menu}
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-3 bg-[#5A5A40] dark:bg-zinc-700 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Header Quick Language Selector */}
          <div className="relative flex items-center mr-1">
            <Globe size={15} className="absolute left-2.5 text-[#8B867E] dark:text-zinc-400 pointer-events-none" />
            <select
              value={siteLang}
              onChange={(e) => setSiteLang(e.target.value as Language)}
              className="pl-7 pr-2 py-1.5 bg-[#E8E4DE] dark:bg-zinc-800 text-[#3D3D3D] dark:text-zinc-200 text-xs font-bold rounded-full outline-none cursor-pointer border border-transparent hover:border-[#DCD7D0] dark:hover:border-zinc-700 transition-colors uppercase tracking-wider"
              title={t.realLanguageLabel}
            >
              <option value="pt">PT 🇧🇷</option>
              <option value="en">EN 🇺🇸</option>
              <option value="es">ES 🇪🇸</option>
            </select>
          </div>

          {/* Quick Persona Access Button */}
          <button 
            onClick={() => {
              setCurrentView('perfil');
              setProfileTab('persona');
            }} 
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer border ${currentView === 'perfil' ? 'bg-[#5A5A40] dark:bg-zinc-800 text-white border-[#5A5A40] dark:border-zinc-700' : 'bg-[#E8E4DE] dark:bg-zinc-800/80 text-[#3D3D3D] dark:text-zinc-300 border-transparent hover:border-[#DCD7D0] dark:hover:border-zinc-700'}`}
            aria-label={t.profile}
            title={t.profile}
          >
            <User size={15} />
            <span className="max-w-[70px] sm:max-w-[110px] truncate">
              {userProfile.name ? userProfile.name : t.profile}
            </span>
          </button>

          <button 
            onClick={() => setIsDarkMode(!isDarkMode)} 
            className="p-2 rounded-full text-[#8B867E] dark:text-zinc-400 hover:bg-[#E8E4DE] dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            aria-label="Alternar tema"
          >
            {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </nav>

      <main className="flex-1 flex flex-col lg:flex-row px-4 sm:px-6 md:px-12 py-6 sm:py-10 pb-28 md:pb-10 gap-8 md:gap-10 max-w-[1440px] mx-auto w-full">
        {currentView === 'home' && (
          <>
            <section className="flex-[1.5] flex flex-col justify-between gap-12 lg:gap-0">
              <div className="pt-4">
                <h1 className="text-6xl md:text-[100px] font-serif italic text-[#2D2D2A] dark:text-zinc-100 leading-tight mb-4">
                  {t.welcomeTitle1} <br />
                  {t.welcomeTitle2}
                </h1>
                <p className="text-lg md:text-xl text-[#6D6860] dark:text-zinc-300 max-w-md leading-relaxed">
                  {t.welcomeSubtitle}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1 bg-white dark:bg-zinc-900 p-6 rounded-[32px] shadow-sm border border-[#E8E4DE] dark:border-zinc-800">
                  <div className="flex justify-between items-start">
                    <span className="text-[#5A5A40] dark:text-zinc-400 text-xs font-bold uppercase tracking-wider">
                      {t.localWeather}
                    </span>
                    <div className="relative">
                      <select 
                        value={selectedState} 
                        onChange={(e) => setSelectedState(e.target.value)}
                        className="appearance-none bg-[#F5F2ED] dark:bg-zinc-950 border border-[#E8E4DE] dark:border-zinc-800 text-[#5A5A40] dark:text-zinc-300 text-xs rounded-full pl-3 pr-8 py-1.5 outline-none cursor-pointer hover:border-[#DCD7D0] dark:hover:border-zinc-700 transition-colors shadow-sm focus:ring-2 focus:ring-[#5A5A40]/20 dark:focus:ring-zinc-600/50"
                      >
                        <option value="">{t.selectRegion}</option>
                        {currentStates.filter(e => e.nome !== userProfile.country && e.nome !== 'Brasil').map(est => (
                          <option key={est.nome} value={est.nome}>{est.nome}</option>
                        ))}
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-[#8B867E] dark:text-zinc-400">
                        <ChevronDown size={12} strokeWidth={3} />
                      </div>
                    </div>
                  </div>
                  
                  {weatherData ? (
                    <>
                      <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-4xl font-light">{Math.round(weatherData.temp)}°C</span>
                        <span className="text-sm text-[#8B867E] dark:text-zinc-400">{getTranslatedWeatherCondition(weatherData.condition)}</span>
                      </div>
                      <p className="mt-2 text-xs text-[#8B867E] dark:text-zinc-400">{weatherData.location} • {currentTimeStr}</p>
                    </>
                  ) : (
                    <div className="mt-4 py-2">
                      <span className="text-sm text-[#8B867E] dark:text-zinc-400">
                        {selectedState ? t.loadingWeather : t.selectRegionPrompt}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex-1 bg-[#D97757] dark:bg-orange-900 p-6 rounded-[32px] shadow-sm text-[#F5F2ED]">
                  <span className="text-white/80 text-xs font-bold uppercase tracking-wider">
                    {t.inspiration}
                  </span>
                  <p className="mt-2 text-lg italic leading-snug">
                    {t.quoteText}
                  </p>
                  <p className="mt-2 text-xs text-white/60">— Lao Tzu</p>
                </div>
              </div>
            </section>

            <section className="flex-1 bg-white/50 dark:bg-zinc-900/50 border border-[#E8E4DE] dark:border-zinc-800 rounded-[40px] p-8 flex flex-col">
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-xl font-serif italic text-[#2D2D2A] dark:text-zinc-100">{t.upcomingActivities}</h2>
                <button 
                  onClick={() => setShowIdeaModal(true)}
                  className="bg-[#5A5A40] dark:bg-zinc-800 text-white px-4 py-1.5 rounded-full text-[10px] uppercase font-bold tracking-wider hover:bg-opacity-90 transition-all cursor-pointer flex items-center gap-2"
                >
                  <Plus size={14} /> {t.suggestIdea}
                </button>
              </div>

              <div className="space-y-4 overflow-y-auto max-h-[400px] pr-2 custom-scrollbar">
                {communityIdeas.length === 0 ? (
                  <p className="text-sm text-[#8B867E] dark:text-zinc-500 italic text-center py-8">{t.noIdeasYet}</p>
                ) : (
                  communityIdeas.map(idea => (
                    <div 
                      key={idea.id}
                      onClick={() => {
                        setSelectedIdeaId(idea.id);
                        setCurrentView('chat_ideia');
                      }}
                      className="group p-4 bg-white dark:bg-zinc-900 rounded-2xl border border-[#E8E4DE] dark:border-zinc-800 hover:border-[#5A5A40] dark:hover:border-zinc-500 transition-all cursor-pointer shadow-sm hover:shadow-md"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-bold text-sm text-[#3D3D3D] dark:text-zinc-200 group-hover:text-[#5A5A40] transition-colors">{idea.title}</h3>
                        <span className="text-[10px] text-[#8B867E] dark:text-zinc-500">{idea.timestamp}</span>
                      </div>
                      <p className="text-xs text-[#6D6860] dark:text-zinc-400 line-clamp-2 leading-relaxed mb-3">
                        {idea.description}
                      </p>
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-medium text-[#5A5A40] dark:text-zinc-400 bg-[#5A5A40]/5 px-2 py-0.5 rounded-md">{t.by}: {idea.author}</span>
                        <div className="flex items-center gap-1 text-[10px] text-[#8B867E] dark:text-zinc-500">
                          <MessageSquare size={10} /> {idea.messages.length} {t.comments}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="mt-auto pt-6 border-t border-[#E8E4DE] dark:border-zinc-800">
                <div className="bg-[#5A5A40]/5 dark:bg-zinc-800/20 p-4 rounded-2xl">
                  <p className="text-[11px] text-[#5A5A40] dark:text-zinc-400 font-medium leading-relaxed flex items-center gap-2">
                    <Sparkles size={14} className="shrink-0" />
                    {t.bestIdeasNote}
                  </p>
                </div>
              </div>
            </section>
          </>
        )}
        
        {currentView === 'espacos' && (
          <section className="flex-1 flex flex-col gap-8 w-full">
            <div className="pt-4">
              <h1 className="text-5xl md:text-[80px] font-serif italic text-[#2D2D2A] dark:text-zinc-100 leading-tight mb-4">
                {t.spacesTitle}
              </h1>
              <p className="text-lg text-[#6D6860] dark:text-zinc-300 max-w-xl leading-relaxed">
                {t.spacesSubtitle}
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
              <div className="bg-white dark:bg-zinc-900 p-6 rounded-[32px] shadow-sm border border-[#E8E4DE] dark:border-zinc-800 flex flex-col gap-4 hover:shadow-md transition-shadow cursor-pointer opacity-70">
                <div className="h-40 bg-[#F5F2ED] dark:bg-zinc-950 rounded-2xl border border-[#E8E4DE] dark:border-zinc-800 flex items-center justify-center">
                  <span className="text-[#8B867E] dark:text-zinc-400 italic font-serif">{t.underMaintenance}</span>
                </div>
                <div>
                  <h3 className="font-medium text-lg text-[#3D3D3D] dark:text-zinc-200">{t.botanicalStudio}</h3>
                  <p className="text-sm text-[#8B867E] dark:text-zinc-400 mt-1">{t.botanicalStudioDesc}</p>
                </div>
                <div className="mt-auto flex justify-between items-center pt-4 border-t border-[#E8E4DE] dark:border-zinc-800">
                  <span className="text-xs font-bold text-[#D97757] uppercase tracking-wider">{t.closed}</span>
                  <span className="text-xs text-[#8B867E] dark:text-zinc-400">{t.temporarily}</span>
                </div>
              </div>

              <div className="bg-white dark:bg-zinc-900 p-6 rounded-[32px] shadow-sm border border-[#E8E4DE] dark:border-zinc-800 flex flex-col gap-4 hover:shadow-md transition-shadow cursor-pointer opacity-70">
                <div className="h-40 bg-[#F5F2ED] dark:bg-zinc-950 rounded-2xl border border-[#E8E4DE] dark:border-zinc-800 flex items-center justify-center">
                  <span className="text-[#8B867E] dark:text-zinc-400 italic font-serif">{t.underMaintenance}</span>
                </div>
                <div>
                  <h3 className="font-medium text-lg text-[#3D3D3D] dark:text-zinc-200">{t.readingRoom}</h3>
                  <p className="text-sm text-[#8B867E] dark:text-zinc-400 mt-1">{t.readingRoomDesc}</p>
                </div>
                <div className="mt-auto flex justify-between items-center pt-4 border-t border-[#E8E4DE] dark:border-zinc-800">
                  <span className="text-xs font-bold text-[#D97757] uppercase tracking-wider">{t.closed}</span>
                  <span className="text-xs text-[#8B867E] dark:text-zinc-400">{t.temporarily}</span>
                </div>
              </div>

              <div onClick={() => setCurrentView('chat_cafe')} className="relative bg-white dark:bg-zinc-900 p-6 rounded-[32px] shadow-sm border border-[#E8E4DE] dark:border-zinc-800 flex flex-col gap-4 hover:shadow-md transition-shadow cursor-pointer">
                {privateUnreadCount > 0 && (
                  <div className="absolute -top-3 -right-3 bg-red-500 text-white text-xs font-bold w-8 h-8 rounded-full flex items-center justify-center shadow-md border-2 border-white dark:border-zinc-900 z-10">
                    {privateUnreadCount}
                  </div>
                )}
                <div className="h-40 bg-[#F5F2ED] dark:bg-zinc-950 rounded-2xl border border-[#E8E4DE] dark:border-zinc-800 flex items-center justify-center overflow-hidden">
                  <img src={cafeImage} alt="Café Comunitário" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </div>
                <div>
                  <h3 className="font-medium text-lg text-[#3D3D3D] dark:text-zinc-200">{t.latteHousePrivate}</h3>
                  <p className="text-sm text-[#8B867E] dark:text-zinc-400 mt-1">{t.latteHousePrivateDesc}</p>
                </div>
                <div className="mt-auto flex justify-between items-center pt-4 border-t border-[#E8E4DE] dark:border-zinc-800">
                  <span className="text-xs font-bold text-[#5A5A40] dark:text-zinc-400 uppercase tracking-wider">{t.openNow}</span>
                  <span className="text-xs text-[#8B867E] dark:text-zinc-400">00:01 - 00:00</span>
                </div>
              </div>

              <div onClick={() => setCurrentView('chat_comunitario')} className="relative bg-[#5A5A40] dark:bg-zinc-800 p-6 rounded-[32px] shadow-sm border border-[#5A5A40] dark:border-zinc-700 flex flex-col gap-4 hover:shadow-md transition-shadow cursor-pointer">
                {communityUnreadCount > 0 && (
                  <div className="absolute -top-3 -right-3 bg-red-500 text-white text-xs font-bold w-8 h-8 rounded-full flex items-center justify-center shadow-md border-2 border-white dark:border-zinc-900 z-10">
                    {communityUnreadCount}
                  </div>
                )}
                <div className="h-40 bg-white/10 dark:bg-zinc-900/50 rounded-2xl border border-white/20 dark:border-zinc-600 flex flex-col items-center justify-center text-[#F5F2ED]">
                  <Users size={32} className="mb-2 opacity-80" />
                  <span className="text-sm font-medium opacity-90">{t.communityTableTitle}</span>
                </div>
                <div>
                  <h3 className="font-medium text-lg text-[#F5F2ED]">{t.latteHouseGroup}</h3>
                  <p className="text-sm text-[#F5F2ED]/70 mt-1">{t.latteHouseGroupDesc}</p>
                </div>
                <div className="mt-auto flex justify-between items-center pt-4 border-t border-white/10 dark:border-zinc-700">
                  <span className="text-xs font-bold text-[#F5F2ED] uppercase tracking-wider">{t.live}</span>
                  <span className="text-xs text-[#F5F2ED]/70">{t.nowAtCafe}</span>
                </div>
              </div>

              <div onClick={() => setCurrentView('cardapio')} className="bg-white dark:bg-zinc-900 p-6 rounded-[32px] shadow-sm border border-[#E8E4DE] dark:border-zinc-800 flex flex-col gap-4 hover:shadow-md transition-shadow cursor-pointer">
                <div className="h-40 bg-[#F5F2ED] dark:bg-zinc-950 rounded-2xl border border-[#E8E4DE] dark:border-zinc-800 flex flex-col items-center justify-center text-[#5A5A40] dark:text-zinc-300">
                  <Coffee size={40} className="mb-2 text-[#5A5A40] dark:text-zinc-400" />
                  <span className="text-sm font-medium">{t.viewMenu}</span>
                </div>
                <div>
                  <h3 className="font-medium text-lg text-[#3D3D3D] dark:text-zinc-200">{t.menuTitle}</h3>
                  <p className="text-sm text-[#8B867E] dark:text-zinc-400 mt-1">{t.menuSubtitle}</p>
                </div>
                <div className="mt-auto flex justify-between items-center pt-4 border-t border-[#E8E4DE] dark:border-zinc-800">
                  <span className="text-xs font-bold text-[#5A5A40] dark:text-zinc-400 uppercase tracking-wider">{t.openNow}</span>
                  <span className="text-xs text-[#5A5A40] dark:text-zinc-300 font-semibold flex items-center gap-1">
                    {t.viewMenu} <ArrowRight size={14} />
                  </span>
                </div>
              </div>
            </div>
          </section>
        )}
        
        {currentView === 'chat_comunitario' && (
          <section className="flex-1 bg-white dark:bg-zinc-900 border border-[#E8E4DE] dark:border-zinc-800 rounded-[28px] sm:rounded-[40px] flex flex-col overflow-hidden w-full h-[78vh] min-h-[480px] max-h-[720px] sm:h-[600px] relative shadow-xs">
            <div className="flex justify-between items-center p-3.5 sm:p-6 border-b border-[#E8E4DE] dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md absolute top-0 left-0 right-0 z-10">
              <div className="flex flex-col">
                <h2 className="text-lg sm:text-xl font-serif italic text-[#2D2D2A] dark:text-zinc-100 flex items-center gap-2">
                  <Users size={18} className="text-[#5A5A40] dark:text-zinc-400" />
                  {t.communityTableTitle}
                </h2>
                {hasJoinedCommunity && (
                  <span className="text-[11px] sm:text-xs text-[#8B867E] dark:text-zinc-400 mt-0.5 flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-green-500 inline-block"></span>
                    {onlineCount} {onlineCount === 1 ? t.personInRoom : t.peopleInRoom}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setCurrentView('espacos')}
                  className="bg-red-500 hover:bg-red-600 text-white w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-colors cursor-pointer"
                  title={t.leaveRoom}
                >
                  ✕
                </button>
              </div>
            </div>
            
            {!hasJoinedCommunity ? (
              <div className="flex-1 flex items-center justify-center p-4 sm:p-6">
                <form onSubmit={handleJoinCommunity} className="bg-[#F5F2ED] dark:bg-zinc-950 p-6 sm:p-8 rounded-[28px] sm:rounded-[32px] border border-[#E8E4DE] dark:border-zinc-800 max-w-sm w-full text-center">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 bg-[#5A5A40] dark:bg-zinc-800 rounded-full flex items-center justify-center text-white mx-auto mb-4">
                    <Users size={28} />
                  </div>
                  <h3 className="text-lg sm:text-xl font-serif text-[#2D2D2A] dark:text-zinc-100 mb-2">{t.enterRoom}</h3>
                  <p className="text-xs sm:text-sm text-[#8B867E] dark:text-zinc-400 mb-6">{t.joinPrompt}</p>
                  
                  {isRoomFull ? (
                    <div className="bg-red-100 text-red-600 p-3 rounded-xl text-sm mb-4">
                      A sala está cheia. Tente novamente mais tarde.
                    </div>
                  ) : (
                    <>
                      {userProfile.name && (
                        <div className="mb-4 flex flex-col gap-2">
                          <p className="text-[10px] uppercase font-bold text-[#8B867E] dark:text-zinc-500 tracking-wider">{t.profileSuggestion}</p>
                          <button 
                            type="button"
                            onClick={() => setUserName(userProfile.name)}
                            className="w-full flex items-center justify-between p-3 rounded-xl bg-white dark:bg-zinc-900 border border-[#E8E4DE] dark:border-zinc-800 hover:border-[#5A5A40] transition-all group cursor-pointer"
                          >
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-full bg-[#F5F2ED] dark:bg-zinc-800 flex items-center justify-center text-[#5A5A40]">
                                <User size={16} />
                              </div>
                              <div className="text-left">
                                <p className="text-xs font-bold text-[#3D3D3D] dark:text-zinc-200">{userProfile.name}</p>
                                <p className="text-[10px] text-[#8B867E] dark:text-zinc-500">{t.usePersonaName}</p>
                              </div>
                            </div>
                            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${userName === userProfile.name ? 'border-[#5A5A40] bg-[#5A5A40] text-white' : 'border-[#E8E4DE]'}`}>
                              {userName === userProfile.name && <Check size={12} />}
                            </div>
                          </button>
                        </div>
                      )}

                      <div className="relative mb-4">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#8B867E]">
                          <MessageSquare size={16} />
                        </div>
                        <input
                          type="text"
                          value={userName}
                          onChange={(e) => setUserName(e.target.value)}
                          placeholder={t.namePlaceholder}
                          className="w-full bg-white dark:bg-zinc-900 border border-[#DCD7D0] dark:border-zinc-700 rounded-xl pl-10 pr-4 py-2.5 sm:py-3 outline-none focus:border-[#5A5A40] dark:focus:border-zinc-500 text-sm text-[#3D3D3D] dark:text-zinc-200"
                          required
                          maxLength={20}
                        />
                      </div>
                      
                      <button type="submit" className="w-full bg-[#5A5A40] dark:bg-zinc-800 text-white rounded-xl py-2.5 sm:py-3 text-sm font-medium hover:bg-opacity-90 transition-colors shadow-sm cursor-pointer">
                        {t.enterTable}
                      </button>
                    </>
                  )}
                </form>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto overscroll-contain p-3.5 sm:p-6 pt-16 sm:pt-24 pb-20 sm:pb-24 bg-white dark:bg-zinc-900 flex flex-col gap-3 sm:gap-4">
                  <div className="text-center mb-4 sm:mb-6 flex flex-col gap-1.5 sm:gap-2">
                    <span className="bg-[#F5F2ED] dark:bg-zinc-950 text-[#8B867E] dark:text-zinc-400 text-[11px] sm:text-xs px-3.5 sm:px-4 py-1.5 rounded-full border border-[#E8E4DE] dark:border-zinc-800 self-center">
                      {t.tableInstruction}
                    </span>
                    {weatherData && (
                      <span className="text-xs italic text-[#8B867E]/80 dark:text-zinc-500 font-serif">
                        {getWeatherDescription(weatherData.condition)}
                      </span>
                    )}
                  </div>
                  {communityMessages.map((msg, index) => {
                    const isMe = msg.senderName === userName;
                    const isBot = msg.senderId === 'bot';
                    
                    return (
                      <div key={msg.id || index} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                        {!isMe && (
                          <span className={`text-[11px] sm:text-xs mb-1 ml-2 ${isBot ? 'text-[#5A5A40] dark:text-zinc-400 font-bold' : 'text-[#8B867E] dark:text-zinc-500'}`}>
                            {msg.senderName}
                          </span>
                        )}
                        <div className={`flex items-end group ${isMe ? 'justify-end' : 'justify-start'} w-full`}>
                          {isMe && (
                            <button onClick={() => handleCopy(msg.text, msg.id || index)} className="opacity-0 group-hover:opacity-100 transition-opacity mr-2 mb-2 text-[#8B867E] hover:text-[#5A5A40] dark:text-zinc-500 dark:hover:text-zinc-300 cursor-pointer" title={t.copyMessage}>
                               {copiedMessageId === (msg.id || index) ? <Check size={14} /> : <Copy size={14} />}
                            </button>
                          )}
                          <div className={`max-w-[85%] sm:max-w-[70%] rounded-2xl p-3 sm:p-4 ${isMe ? 'bg-[#5A5A40] dark:bg-zinc-800 text-[#F5F2ED] rounded-br-none' : isBot ? 'bg-[#E8E4DE] dark:bg-zinc-800 text-[#3D3D3D] dark:text-zinc-200 border border-[#DCD7D0] dark:border-zinc-700 rounded-bl-none' : 'bg-[#F5F2ED] dark:bg-zinc-950 text-[#3D3D3D] dark:text-zinc-200 border border-[#E8E4DE] dark:border-zinc-800 rounded-bl-none'}`}>
                            <div className="text-sm [&>p]:mb-2 [&>p:last-child]:mb-0 [&>ul]:list-disc [&>ul]:ml-4 [&>ul]:mb-2 [&>ul:last-child]:mb-0 [&>ol]:list-decimal [&>ol]:ml-4 [&>ol]:mb-2 [&>ol:last-child]:mb-0 [&_strong]:font-bold [&_em]:italic">
                              <Markdown>{msg.text}</Markdown>
                            </div>
                          </div>
                          {!isMe && (
                            <button onClick={() => handleCopy(msg.text, msg.id || index)} className="opacity-0 group-hover:opacity-100 transition-opacity ml-2 mb-2 text-[#8B867E] hover:text-[#5A5A40] dark:text-zinc-500 dark:hover:text-zinc-300 cursor-pointer" title={t.copyMessage}>
                               {copiedMessageId === (msg.id || index) ? <Check size={14} /> : <Copy size={14} />}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                  {isBotTyping && (
                    <div className="flex flex-col items-start">
                      <span className="text-[11px] sm:text-xs mb-1 ml-2 text-[#5A5A40] dark:text-zinc-400 font-bold">Barista</span>
                      <div className="max-w-[85%] sm:max-w-[70%] rounded-2xl p-3 sm:p-4 bg-[#E8E4DE] dark:bg-zinc-800 text-[#3D3D3D] dark:text-zinc-200 border border-[#DCD7D0] dark:border-zinc-700 rounded-bl-none flex items-center gap-2">
                        <p className="text-sm italic animate-pulse">{t.baristaTyping}</p>
                      </div>
                    </div>
                  )}
                  <div ref={communityMessagesEndRef} />
                </div>

                <div className="p-3 sm:p-4 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md border-t border-[#E8E4DE] dark:border-zinc-800 absolute bottom-0 left-0 right-0 z-10 animate-slide-in-up">
                  <form onSubmit={handleSendCommunityMessage} className="flex gap-2">
                    <input 
                      type="text" 
                      value={communityInputText}
                      onChange={(e) => setCommunityInputText(e.target.value)}
                      placeholder={t.communityInputPlaceholder} 
                      className="flex-1 bg-[#F5F2ED] dark:bg-zinc-950 border border-[#DCD7D0] dark:border-zinc-800 rounded-full px-4 sm:px-6 py-2.5 sm:py-3 outline-none focus:border-[#5A5A40] dark:focus:border-zinc-700 focus:scale-[1.015] focus:bg-white dark:focus:bg-zinc-900 focus:shadow-xs transition-all duration-200 text-sm text-[#3D3D3D] dark:text-zinc-200 placeholder:text-[#8B867E] dark:placeholder:text-zinc-500"
                    />
                    <button 
                      type="submit"
                      disabled={!communityInputText.trim()}
                      className="bg-[#5A5A40] dark:bg-zinc-800 hover:bg-opacity-90 disabled:opacity-50 disabled:hover:bg-[#5A5A40] text-white w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center transition-all shrink-0 cursor-pointer active:scale-95"
                      aria-label="Enviar"
                    >
                      <Send size={18} />
                    </button>
                  </form>
                </div>
              </>
            )}
          </section>
        )}
        
        {currentView === 'chat_cafe' && (
          <section className="flex-1 bg-white dark:bg-zinc-900 border border-[#E8E4DE] dark:border-zinc-800 rounded-[28px] sm:rounded-[40px] flex flex-col overflow-hidden w-full h-[78vh] min-h-[480px] max-h-[720px] sm:h-[600px] relative shadow-xs">
            <div className="flex justify-between items-center p-3.5 sm:p-6 border-b border-[#E8E4DE] dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md absolute top-0 left-0 right-0 z-10">
              <h2 className="text-lg sm:text-xl font-serif italic text-[#2D2D2A] dark:text-zinc-100">{t.privateChatTitle}</h2>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setShowBaristaNotebook(true)}
                  className="bg-[#5A5A40] dark:bg-zinc-800 hover:bg-[#4A4A35] dark:hover:bg-zinc-700 text-white px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
                  title="Ver Caderninho do Barista"
                >
                  <BookOpen size={14} />
                  <span className="hidden xs:inline sm:inline">Memória</span>
                  <span className="bg-amber-200 text-amber-900 px-1.5 py-0.2 rounded-full text-[10px] font-bold">
                    {baristaMemory.visitCount}ª
                  </span>
                </button>
                <button 
                  onClick={handleClearChat}
                  className="bg-[#E8E4DE] dark:bg-zinc-800 hover:bg-[#DCD7D0] dark:hover:bg-zinc-700 text-[#5A5A40] dark:text-zinc-300 w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-colors cursor-pointer"
                  title={t.resetChat}
                >
                  <Trash2 size={16} />
                </button>
                <button 
                  onClick={() => setCurrentView('espacos')}
                  className="bg-red-500 hover:bg-red-600 text-white w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-colors cursor-pointer"
                  title={t.leaveRoom}
                >
                  ✕
                </button>
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto overscroll-contain p-3.5 sm:p-6 pt-16 sm:pt-24 pb-20 sm:pb-24 bg-white dark:bg-zinc-900 flex flex-col gap-3 sm:gap-4">
              {weatherData && (
                <div className="text-center mb-2 sm:mb-4">
                  <span className="text-xs italic text-[#8B867E]/80 dark:text-zinc-500 font-serif">
                    {getWeatherDescription(weatherData.condition)}
                  </span>
                </div>
              )}
              {messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.sender === 'me' ? 'justify-end' : 'justify-start'} group items-end`}>
                  {msg.sender === 'me' && (
                    <button onClick={() => handleCopy(msg.text, msg.id)} className="opacity-0 group-hover:opacity-100 transition-opacity mr-2 mb-2 text-[#8B867E] hover:text-[#5A5A40] dark:text-zinc-500 dark:hover:text-zinc-300 cursor-pointer" title={t.copyMessage}>
                       {copiedMessageId === msg.id ? <Check size={14} /> : <Copy size={14} />}
                    </button>
                  )}
                  <div className={`max-w-[85%] sm:max-w-[70%] rounded-2xl p-3 sm:p-4 ${msg.sender === 'me' ? 'bg-[#5A5A40] dark:bg-zinc-800 text-[#F5F2ED] rounded-br-none' : 'bg-[#F5F2ED] dark:bg-zinc-950 text-[#3D3D3D] dark:text-zinc-200 border border-[#E8E4DE] dark:border-zinc-800 rounded-bl-none'}`}>
                    <div className="text-sm [&>p]:mb-2 [&>p:last-child]:mb-0 [&>ul]:list-disc [&>ul]:ml-4 [&>ul]:mb-2 [&>ul:last-child]:mb-0 [&>ol]:list-decimal [&>ol]:ml-4 [&>ol]:mb-2 [&>ol:last-child]:mb-0 [&_strong]:font-bold [&_em]:italic">
                      <Markdown>{msg.text}</Markdown>
                    </div>
                  </div>
                  {msg.sender === 'other' && (
                    <button onClick={() => handleCopy(msg.text, msg.id)} className="opacity-0 group-hover:opacity-100 transition-opacity ml-2 mb-2 text-[#8B867E] hover:text-[#5A5A40] dark:text-zinc-500 dark:hover:text-zinc-300 cursor-pointer" title={t.copyMessage}>
                       {copiedMessageId === msg.id ? <Check size={14} /> : <Copy size={14} />}
                    </button>
                  )}
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="max-w-[85%] sm:max-w-[70%] rounded-2xl p-3 sm:p-4 bg-[#F5F2ED] dark:bg-zinc-950 text-[#3D3D3D] dark:text-zinc-200 border border-[#E8E4DE] dark:border-zinc-800 rounded-bl-none flex items-center gap-2">
                    <p className="text-sm italic animate-pulse">{t.baristaTyping}</p>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="p-3 sm:p-4 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md border-t border-[#E8E4DE] dark:border-zinc-800 absolute bottom-0 left-0 right-0 z-10 animate-slide-in-up">
              <form onSubmit={handleSendMessage} className="flex gap-2">
                <input 
                  type="text" 
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder={t.chatInputPlaceholder} 
                  className="flex-1 bg-[#F5F2ED] dark:bg-zinc-950 border border-[#E8E4DE] dark:border-zinc-800 rounded-full px-4 sm:px-6 py-2.5 sm:py-3 outline-none focus:border-[#5A5A40] dark:focus:border-zinc-700 focus:scale-[1.015] focus:bg-white dark:focus:bg-zinc-900 focus:shadow-xs transition-all duration-200 text-sm text-[#3D3D3D] dark:text-zinc-200 placeholder:text-[#8B867E] dark:placeholder:text-zinc-500"
                />
                <button 
                  type="submit"
                  disabled={!inputText.trim()}
                  className="bg-[#D97757] dark:bg-orange-900 hover:bg-opacity-90 text-[#F5F2ED] w-10 h-10 sm:w-auto sm:h-auto sm:px-6 sm:py-3 rounded-full text-sm font-bold disabled:opacity-50 transition-all flex items-center justify-center shrink-0 cursor-pointer"
                  aria-label="Enviar"
                >
                  <Send size={18} className="sm:hidden" />
                  <span className="hidden sm:inline">Enviar</span>
                </button>
              </form>
            </div>
          </section>
        )}

        {currentView === 'cultura' && (
          <section className="flex-1 flex flex-col gap-8 w-full">
            <div className="pt-4">
              <h1 className="text-5xl md:text-[80px] font-serif italic text-[#2D2D2A] dark:text-zinc-100 leading-tight mb-4">
                {t.cultureTitle}
              </h1>
              <p className="text-lg text-[#6D6860] dark:text-zinc-300 max-w-xl leading-relaxed">
                {t.cultureSubtitle(userProfile.country || 'Brasil')}
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 w-full pb-8">
              {currentStates.map((estado, index) => (
                <div key={index} className="bg-white dark:bg-zinc-900 p-6 rounded-[32px] shadow-sm border border-[#E8E4DE] dark:border-zinc-800 flex flex-col gap-4 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-medium text-xl text-[#3D3D3D] dark:text-zinc-200">{estado.nome}</h3>
                      <p className="text-xs text-[#8B867E] dark:text-zinc-400 mt-1 italic">Capital: {estado.capital}</p>
                    </div>
                    <span className="text-[10px] font-bold text-[#5A5A40] dark:text-zinc-400 uppercase tracking-wider bg-[#F5F2ED] dark:bg-zinc-950 px-2 py-1 rounded-full">{estado.regiao}</span>
                  </div>
                  <p className="text-sm text-[#8B867E] dark:text-zinc-400 mt-2 leading-relaxed flex-1">
                    {estado.cultura}
                  </p>
                </div>
              ))}

              {/* Secret History Card Trigger */}
              <div 
                onClick={() => {
                  unlockBadge('historia_esquecida');
                  showToast('🔍 Descoberta registrada nas memórias do TalkHub!');
                }}
                className="bg-gradient-to-br from-[#F5F2ED] to-[#E8E4DE] dark:from-zinc-900 dark:to-zinc-950 p-6 rounded-[32px] shadow-sm border border-[#DCD7D0] dark:border-zinc-800 flex flex-col justify-between gap-4 hover:border-[#5A5A40] transition-all cursor-pointer group"
              >
                <div className="flex justify-between items-start">
                  <div className="w-10 h-10 rounded-2xl bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 flex items-center justify-center text-xl">
                    🏛️
                  </div>
                  <span className="text-[10px] font-bold text-[#D97757] uppercase tracking-wider bg-[#D97757]/10 px-2 py-1 rounded-full">
                    Anotação Antiga
                  </span>
                </div>
                <div>
                  <h3 className="font-serif font-bold text-lg text-[#3D3D3D] dark:text-zinc-200 group-hover:text-[#5A5A40] transition-colors">
                    Registro dos Primeiros Encontros
                  </h3>
                  <p className="text-xs text-[#8B867E] dark:text-zinc-400 mt-1 italic leading-relaxed">
                    "Sob o aroma de café recém-passado, vizinhos e viajantes deixaram aqui pequenas memórias esquecidas..."
                  </p>
                </div>
                <div className="pt-3 border-t border-[#DCD7D0] dark:border-zinc-800 flex items-center justify-between text-xs text-[#5A5A40] dark:text-zinc-300 font-bold">
                  <span>Tocar para ler registro</span>
                  <Sparkles size={14} />
                </div>
              </div>
            </div>
          </section>
        )}
        {currentView === 'admin_mundo' && (
          <section className="flex-1 flex flex-col gap-8 w-full max-w-4xl mx-auto">
            <div className="pt-4">
              <h1 className="text-4xl md:text-5xl font-serif italic text-[#2D2D2A] dark:text-zinc-100 leading-tight mb-4 flex items-center gap-3">
                <Settings className="text-[#5A5A40] dark:text-zinc-400" size={32} />
                {t.worldConfigTitle}
              </h1>
              <p className="text-lg text-[#6D6860] dark:text-zinc-300 max-w-2xl leading-relaxed">
                {t.worldConfigSubtitle(userProfile.country || 'Brasil')}
              </p>
            </div>

            <div className="bg-white dark:bg-zinc-900 rounded-[32px] p-8 shadow-sm border border-[#E8E4DE] dark:border-zinc-800">
              <h2 className="text-xl font-medium text-[#3D3D3D] dark:text-zinc-200 mb-6">{t.weatherControl}</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {currentStates.map(estado => {
                  const currentOverride = weatherOverrides[estado.nome];
                  const hasOverride = !!currentOverride;
                  
                  return (
                    <div key={estado.nome} className={`p-5 rounded-2xl border ${hasOverride ? 'border-[#D97757] dark:border-[#D97757] bg-[#FDF9F7] dark:bg-orange-950/20' : 'border-[#E8E4DE] dark:border-zinc-800 bg-[#F5F2ED] dark:bg-zinc-950'} flex flex-col gap-3 transition-colors`}>
                      <div className="flex justify-between items-center">
                        <h3 className="font-medium text-[#3D3D3D] dark:text-zinc-200">{estado.nome}</h3>
                        {hasOverride && <span className="text-[10px] uppercase font-bold text-[#D97757] bg-[#D97757]/10 px-2 py-1 rounded-full">Override</span>}
                      </div>
                      
                      <select 
                        value={currentOverride?.condition || ''} 
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val === '') {
                            const newOverrides = {...weatherOverrides};
                            delete newOverrides[estado.nome];
                            setWeatherOverrides(newOverrides);
                            showToast(`🌤️ Clima de ${estado.nome} voltou ao real.`);
                          } else {
                            setWeatherOverrides({
                              ...weatherOverrides,
                              [estado.nome]: { condition: val, temp: currentOverride?.temp || 25 }
                            });
                            showToast(`🌦️ Clima de ${estado.nome} alterado para ${val}.`);
                          }
                        }}
                        className="w-full bg-white dark:bg-zinc-900 border border-[#DCD7D0] dark:border-zinc-700 rounded-lg px-3 py-2 text-sm text-[#3D3D3D] dark:text-zinc-200 outline-none focus:border-[#5A5A40]"
                      >
                        <option value="">Automático (Clima Real)</option>
                        <option value="Ensolarado">☀️ Ensolarado</option>
                        <option value="Parcialmente nublado">⛅ Parcialmente nublado</option>
                        <option value="Nublado">☁️ Nublado</option>
                        <option value="Chuva">🌧️ Chuva</option>
                        <option value="Tempestade">⛈️ Tempestade</option>
                        <option value="Neblina">🌫️ Neblina</option>
                        <option value="Céu limpo">🌌 Céu limpo</option>
                      </select>

                      {hasOverride && (
                        <div className="flex items-center gap-2">
                          <input 
                            type="number" 
                            value={currentOverride.temp}
                            onChange={(e) => {
                              setWeatherOverrides({
                                ...weatherOverrides,
                                [estado.nome]: { ...currentOverride, temp: parseInt(e.target.value) || 0 }
                              });
                            }}
                            className="w-20 bg-white dark:bg-zinc-900 border border-[#DCD7D0] dark:border-zinc-700 rounded-lg px-3 py-1.5 text-sm text-[#3D3D3D] dark:text-zinc-200 outline-none focus:border-[#5A5A40]"
                          />
                          <span className="text-sm text-[#8B867E] dark:text-zinc-400">°C</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}
        {currentView === 'perfil' && (
          <section className="flex-1 flex flex-col gap-8 w-full max-w-4xl mx-auto">
            <div className="pt-4">
              <h1 className="text-4xl md:text-5xl font-serif italic text-[#2D2D2A] dark:text-zinc-100 leading-tight mb-4 flex items-center gap-3">
                <User className="text-[#5A5A40] dark:text-zinc-400" size={32} />
                {t.yourProfileTitle}
              </h1>
              <p className="text-lg text-[#6D6860] dark:text-zinc-300 leading-relaxed">
                {profileTab === 'persona' 
                  ? t.profileSubtitle 
                  : profileTab === 'badges'
                  ? 'Acompanhe suas conquistas, exploração de espaços e descobertas na comunidade TalkHub.'
                  : t.languageSubtitle}
              </p>
            </div>

            {/* Profile Tabs */}
            <div className="flex border-b border-[#DCD7D0] dark:border-zinc-800 gap-4 sm:gap-6 overflow-x-auto">
              <button
                type="button"
                onClick={() => setProfileTab('persona')}
                className={`pb-3 text-sm font-bold tracking-wider transition-colors flex items-center gap-2 border-b-2 whitespace-nowrap cursor-pointer ${
                  profileTab === 'persona'
                    ? 'border-[#5A5A40] dark:border-zinc-300 text-[#5A5A40] dark:text-zinc-200'
                    : 'border-transparent text-[#8B867E] dark:text-zinc-500 hover:text-[#5A5A40]'
                }`}
              >
                <User size={18} />
                {t.tabPersona}
              </button>
              <button
                type="button"
                onClick={() => setProfileTab('badges')}
                className={`pb-3 text-sm font-bold tracking-wider transition-colors flex items-center gap-2 border-b-2 whitespace-nowrap cursor-pointer ${
                  profileTab === 'badges'
                    ? 'border-[#5A5A40] dark:border-zinc-300 text-[#5A5A40] dark:text-zinc-200'
                    : 'border-transparent text-[#8B867E] dark:text-zinc-500 hover:text-[#5A5A40]'
                }`}
              >
                <Award size={18} />
                {t.tabBadges}
                <span className="text-[10px] bg-[#E8E4DE] dark:bg-zinc-800 text-[#5A5A40] dark:text-zinc-300 px-2 py-0.5 rounded-full font-bold">
                  {unlockedBadgeCount}/{allBadgesList.length}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setProfileTab('real_language')}
                className={`pb-3 text-sm font-bold tracking-wider transition-colors flex items-center gap-2 border-b-2 whitespace-nowrap cursor-pointer ${
                  profileTab === 'real_language'
                    ? 'border-[#5A5A40] dark:border-zinc-300 text-[#5A5A40] dark:text-zinc-200'
                    : 'border-transparent text-[#8B867E] dark:text-zinc-500 hover:text-[#5A5A40]'
                }`}
              >
                <Globe size={18} />
                {t.tabRealLanguage}
              </button>
            </div>

            <div className="bg-white dark:bg-zinc-900 rounded-[32px] p-6 sm:p-8 shadow-sm border border-[#E8E4DE] dark:border-zinc-800">
              {profileTab === 'badges' ? (
                <div className="flex flex-col gap-6">
                  {/* Badges Progress Header */}
                  <div className="bg-[#F5F2ED] dark:bg-zinc-950 p-5 sm:p-6 rounded-2xl border border-[#E8E4DE] dark:border-zinc-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-[#5A5A40] text-white flex items-center justify-center text-2xl shrink-0 shadow-xs">
                        🏆
                      </div>
                      <div>
                        <h3 className="font-serif font-bold text-lg text-[#3D3D3D] dark:text-zinc-100">
                          {t.tabBadges}
                        </h3>
                        <p className="text-xs text-[#8B867E] dark:text-zinc-400 mt-0.5">
                          {unlockedBadgeCount} de {allBadgesList.length} conquistas acumuladas no TalkHub
                        </p>
                      </div>
                    </div>

                    <div className="w-full sm:w-48 flex flex-col gap-1.5">
                      <div className="flex justify-between items-center text-xs font-bold text-[#5A5A40] dark:text-zinc-300">
                        <span>Progresso</span>
                        <span>{Math.round((unlockedBadgeCount / allBadgesList.length) * 100)}%</span>
                      </div>
                      <div className="w-full h-2.5 bg-[#E8E4DE] dark:bg-zinc-800 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-[#5A5A40] dark:bg-zinc-300 transition-all duration-500 rounded-full"
                          style={{ width: `${(unlockedBadgeCount / allBadgesList.length) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Filter Pills */}
                  <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                    {(['todas', 'comum', 'exploracao', 'relacionamento', 'interacao', 'rara', 'secreta'] as BadgeCategory[]).map(cat => {
                      const labels: Record<string, string> = {
                        todas: t.filterAll,
                        comum: 'Comum',
                        exploracao: 'Exploração',
                        relacionamento: 'Relacionamento',
                        interacao: 'Interação',
                        rara: 'Rara',
                        secreta: 'Secretas 🔒'
                      };
                      const isActive = badgeFilter === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setBadgeFilter(cat)}
                          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                            isActive 
                              ? 'bg-[#5A5A40] text-white dark:bg-zinc-200 dark:text-zinc-900 shadow-xs' 
                              : 'bg-[#F5F2ED] dark:bg-zinc-950 text-[#8B867E] dark:text-zinc-400 hover:text-[#5A5A40] border border-[#E8E4DE] dark:border-zinc-800'
                          }`}
                        >
                          {labels[cat] || cat}
                        </button>
                      );
                    })}
                  </div>

                  {/* Badges Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {allBadgesList
                      .filter(b => badgeFilter === 'todas' || b.category === badgeFilter)
                      .map(badge => (
                        <div
                          key={badge.id}
                          onClick={() => setSelectedBadge(badge)}
                          className={`p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                            badge.unlocked
                              ? 'bg-[#F9F7F4] dark:bg-zinc-800/80 border-[#E8E4DE] dark:border-zinc-700 hover:border-[#5A5A40] dark:hover:border-zinc-500 hover:shadow-md'
                              : 'bg-[#F5F2ED]/50 dark:bg-zinc-950/50 border-dashed border-[#DCD7D0] dark:border-zinc-800/80 opacity-80 hover:opacity-100 hover:border-[#8B867E]'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0 ${badge.unlocked ? 'bg-white dark:bg-zinc-900 shadow-xs border border-[#E8E4DE] dark:border-zinc-800' : 'bg-[#E8E4DE]/60 dark:bg-zinc-900 text-zinc-400'}`}>
                              {badge.displayIcon}
                            </div>
                            <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                              badge.unlocked 
                                ? 'bg-[#E8E4DE] dark:bg-zinc-700 text-[#5A5A40] dark:text-zinc-200' 
                                : 'bg-[#DCD7D0]/60 dark:bg-zinc-800 text-[#8B867E] dark:text-zinc-400'
                            }`}>
                              {badge.isSecret && !badge.unlocked ? '🔒 Secreta' : badge.categoryLabel}
                            </span>
                          </div>

                          <div>
                            <h4 className={`font-serif font-bold text-base leading-snug ${badge.unlocked ? 'text-[#3D3D3D] dark:text-zinc-100' : 'text-[#8B867E] dark:text-zinc-400'}`}>
                              {badge.displayName}
                            </h4>
                            <p className="text-xs text-[#8B867E] dark:text-zinc-400 mt-1 line-clamp-2 leading-relaxed">
                              {badge.displayDescription}
                            </p>
                          </div>

                          <div className="pt-2 border-t border-[#E8E4DE]/60 dark:border-zinc-800/60 flex items-center justify-between text-[10px]">
                            {badge.unlocked ? (
                              <span className="text-emerald-700 dark:text-emerald-400 font-bold flex items-center gap-1">
                                ✨ Desbloqueada
                              </span>
                            ) : (
                              <span className="text-[#8B867E] dark:text-zinc-500 font-medium flex items-center gap-1">
                                🔒 Bloqueada
                              </span>
                            )}
                            {badge.unlocked && badge.unlockedAt && (
                              <span className="text-[#8B867E] dark:text-zinc-500">{badge.unlockedAt.split(',')[0]}</span>
                            )}
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-8">
                  {profileTab === 'persona' && (
                    <div className="bg-[#F5F2ED] dark:bg-zinc-950 p-6 rounded-2xl border border-[#E8E4DE] dark:border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-4 animate-slide-in-up">
                      <div className="flex items-center gap-4">
                        {user ? (
                          <div className="relative">
                            <img 
                              src={user.photoURL || ''} 
                              alt={user.displayName || ''} 
                              className="w-14 h-14 rounded-full border-2 border-[#5A5A40] dark:border-zinc-700 shadow-sm"
                              referrerPolicy="no-referrer"
                            />
                            <div className="absolute -bottom-1 -right-1 bg-green-500 w-4 h-4 rounded-full border-2 border-white dark:border-zinc-900" />
                          </div>
                        ) : (
                          <div className="w-14 h-14 rounded-full bg-[#E8E4DE] dark:bg-zinc-800 flex items-center justify-center text-[#8B867E]">
                            <User size={28} />
                          </div>
                        )}
                        <div className="text-center sm:text-left">
                          <h3 className="font-serif font-bold text-lg text-[#3D3D3D] dark:text-zinc-100">
                            {user ? user.displayName : t.login}
                          </h3>
                          <p className="text-xs text-[#8B867E] dark:text-zinc-400 mt-0.5">
                            {user ? `${t.loggedInAs} ${user.email}` : 'Conecte sua conta para salvar seu progresso.'}
                          </p>
                        </div>
                      </div>

                      {user ? (
                        <button
                          onClick={handleLogout}
                          className="flex items-center gap-2 bg-white dark:bg-zinc-900 border border-red-200 dark:border-red-900/30 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 px-4 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer shadow-xs"
                        >
                          <LogOut size={16} />
                          {t.logout}
                        </button>
                      ) : (
                        <button
                          onClick={handleGoogleLogin}
                          className="flex items-center gap-2 bg-[#5A5A40] dark:bg-zinc-800 text-white hover:bg-opacity-90 px-6 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer shadow-sm hover:shadow-md active:scale-95"
                        >
                          <img src="https://www.google.com/favicon.ico" alt="Google" className="w-4 h-4 bg-white rounded-sm p-0.5" />
                          {t.loginWithGoogle}
                        </button>
                      )}
                    </div>
                  )}
                  <form className="flex flex-col gap-6" onSubmit={(e) => { 
                  e.preventDefault(); 
                  if (profileTab === 'persona') {
                    unlockBadge('conhecido_casa');
                  }
                  unlockBadge('cidadao_do_mundo');
                  showToast(t.profileSavedToast); 
                }}>
                  
                  {profileTab === 'persona' ? (
                    <>
                      <div className="flex flex-col gap-2">
                        <label className="text-sm font-medium text-[#3D3D3D] dark:text-zinc-200">{t.nameLabel}</label>
                        <input 
                          type="text" 
                          value={userProfile.name}
                          onChange={(e) => setUserProfile({...userProfile, name: e.target.value})}
                          placeholder={t.namePlaceholder}
                          className="w-full bg-[#F5F2ED] dark:bg-zinc-950 border border-[#DCD7D0] dark:border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-[#5A5A40] dark:focus:border-zinc-700 transition-colors text-sm text-[#3D3D3D] dark:text-zinc-200 placeholder:text-[#8B867E] dark:placeholder:text-zinc-500"
                        />
                      </div>

                      <div className="flex flex-col gap-2">
                        <label className="text-sm font-medium text-[#3D3D3D] dark:text-zinc-200">{t.genderLabel}</label>
                        <input 
                          type="text" 
                          value={userProfile.gender}
                          onChange={(e) => setUserProfile({...userProfile, gender: e.target.value})}
                          placeholder={t.genderPlaceholder}
                          className="w-full bg-[#F5F2ED] dark:bg-zinc-950 border border-[#DCD7D0] dark:border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-[#5A5A40] dark:focus:border-zinc-700 transition-colors text-sm text-[#3D3D3D] dark:text-zinc-200 placeholder:text-[#8B867E] dark:placeholder:text-zinc-500"
                        />
                      </div>

                      <div className="flex flex-col gap-2">
                        <label className="text-sm font-medium text-[#3D3D3D] dark:text-zinc-200">{t.ageLabel}</label>
                        <input 
                          type="number" 
                          value={userProfile.age}
                          onChange={(e) => setUserProfile({...userProfile, age: e.target.value})}
                          placeholder={t.agePlaceholder}
                          className="w-full bg-[#F5F2ED] dark:bg-zinc-950 border border-[#DCD7D0] dark:border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-[#5A5A40] dark:focus:border-zinc-700 transition-colors text-sm text-[#3D3D3D] dark:text-zinc-200 placeholder:text-[#8B867E] dark:placeholder:text-zinc-500"
                        />
                      </div>

                      <div className="flex flex-col gap-2">
                        <label className="text-sm font-medium text-[#3D3D3D] dark:text-zinc-200">{t.realNameLabel}</label>
                        <input 
                          type="text" 
                          value={userProfile.realName}
                          onChange={(e) => setUserProfile({...userProfile, realName: e.target.value})}
                          placeholder={t.realNamePlaceholder}
                          className="w-full bg-[#F5F2ED] dark:bg-zinc-950 border border-[#DCD7D0] dark:border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-[#5A5A40] dark:focus:border-zinc-700 transition-colors text-sm text-[#3D3D3D] dark:text-zinc-200 placeholder:text-[#8B867E] dark:placeholder:text-zinc-500"
                        />
                      </div>

                      <div className="flex flex-col gap-2">
                        <label className="text-sm font-medium text-[#3D3D3D] dark:text-zinc-200">{t.rpCountryLabel}</label>
                        <select
                          value={userProfile.country || 'Brasil'}
                          onChange={(e) => {
                            const newCountry = e.target.value;
                            const nextLiving = userProfile.livingCountry || newCountry;
                            setUserProfile({
                              ...userProfile,
                              country: newCountry,
                              livingCountry: nextLiving
                            });
                          }}
                          className="w-full bg-[#F5F2ED] dark:bg-zinc-950 border border-[#DCD7D0] dark:border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-[#5A5A40] dark:focus:border-zinc-700 transition-colors text-sm text-[#3D3D3D] dark:text-zinc-200"
                        >
                          {Object.keys(worldData).map(country => (
                            <option key={country} value={country}>{country}</option>
                          ))}
                        </select>
                      </div>

                      <div className="flex flex-col gap-2">
                        <label className="text-sm font-medium text-[#3D3D3D] dark:text-zinc-200">{t.livingCountryLabel}</label>
                        <select
                          value={userProfile.livingCountry || userProfile.country || 'Brasil'}
                          onChange={(e) => {
                            const newLivingCountry = e.target.value;
                            const newStates = getEstados(newLivingCountry);
                            const firstState = newStates[0]?.nome || '';
                            setUserProfile({
                              ...userProfile,
                              livingCountry: newLivingCountry,
                              livingState: firstState
                            });
                            setSelectedState(firstState);
                          }}
                          className="w-full bg-[#F5F2ED] dark:bg-zinc-950 border border-[#DCD7D0] dark:border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-[#5A5A40] dark:focus:border-zinc-700 transition-colors text-sm text-[#3D3D3D] dark:text-zinc-200"
                        >
                          {Object.keys(worldData).map(country => (
                            <option key={country} value={country}>{country}</option>
                          ))}
                        </select>
                      </div>

                      <div className="flex flex-col gap-2">
                        <label className="text-sm font-medium text-[#3D3D3D] dark:text-zinc-200">{t.livingStateLabel}</label>
                        <select
                          value={selectedState || userProfile.livingState || (currentStates[0]?.nome || '')}
                          onChange={(e) => {
                            const newState = e.target.value;
                            setSelectedState(newState);
                            setUserProfile({
                              ...userProfile,
                              livingState: newState
                            });
                          }}
                          className="w-full bg-[#F5F2ED] dark:bg-zinc-950 border border-[#DCD7D0] dark:border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-[#5A5A40] dark:focus:border-zinc-700 transition-colors text-sm text-[#3D3D3D] dark:text-zinc-200"
                        >
                          {currentStates.map(s => (
                            <option key={s.nome} value={s.nome}>{s.nome} (Capital: {s.capital})</option>
                          ))}
                        </select>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex flex-col gap-2">
                        <label className="text-sm font-medium text-[#3D3D3D] dark:text-zinc-200">{t.realCountryLabel}</label>
                        <select
                          value={realCountry}
                          onChange={(e) => {
                            const c = e.target.value;
                            setRealCountry(c);
                            if (c === 'Brasil' || c === 'Portugal') setSiteLang('pt');
                            else if (c === 'Estados Unidos' || c === 'Reino Unido' || c === 'Canadá') setSiteLang('en');
                            else if (c === 'Espanha' || c === 'México' || c === 'Argentina') setSiteLang('es');
                          }}
                          className="w-full bg-[#F5F2ED] dark:bg-zinc-950 border border-[#DCD7D0] dark:border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-[#5A5A40] dark:focus:border-zinc-700 transition-colors text-sm text-[#3D3D3D] dark:text-zinc-200"
                        >
                          <option value="Brasil">Brasil 🇧🇷</option>
                          <option value="Portugal">Portugal 🇵🇹</option>
                          <option value="Estados Unidos">Estados Unidos 🇺🇸</option>
                          <option value="Reino Unido">Reino Unido 🇬🇧</option>
                          <option value="Espanha">Espanha 🇪🇸</option>
                          <option value="México">México 🇲🇽</option>
                          <option value="Argentina">Argentina 🇦🇷</option>
                          <option value="Outro">Outro País</option>
                        </select>
                      </div>

                      <div className="flex flex-col gap-2">
                        <label className="text-sm font-medium text-[#3D3D3D] dark:text-zinc-200">{t.realLanguageLabel}</label>
                        <div className="grid grid-cols-3 gap-3 mt-1">
                          <button
                            type="button"
                            onClick={() => setSiteLang('pt')}
                            className={`flex flex-col items-center justify-center p-4 rounded-2xl border transition-all cursor-pointer ${
                              siteLang === 'pt'
                                ? 'bg-[#5A5A40] dark:bg-zinc-800 text-white border-[#5A5A40] dark:border-zinc-700 shadow-sm'
                                : 'bg-[#F5F2ED] dark:bg-zinc-950 border-[#DCD7D0] dark:border-zinc-800 text-[#3D3D3D] dark:text-zinc-300 hover:border-[#5A5A40]'
                            }`}
                          >
                            <span className="text-2xl mb-1">🇧🇷</span>
                            <span className="text-xs font-semibold">Português</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setSiteLang('en')}
                            className={`flex flex-col items-center justify-center p-4 rounded-2xl border transition-all cursor-pointer ${
                              siteLang === 'en'
                                ? 'bg-[#5A5A40] dark:bg-zinc-800 text-white border-[#5A5A40] dark:border-zinc-700 shadow-sm'
                                : 'bg-[#F5F2ED] dark:bg-zinc-950 border-[#DCD7D0] dark:border-zinc-800 text-[#3D3D3D] dark:text-zinc-300 hover:border-[#5A5A40]'
                            }`}
                          >
                            <span className="text-2xl mb-1">🇺🇸</span>
                            <span className="text-xs font-semibold">English</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setSiteLang('es')}
                            className={`flex flex-col items-center justify-center p-4 rounded-2xl border transition-all cursor-pointer ${
                              siteLang === 'es'
                                ? 'bg-[#5A5A40] dark:bg-zinc-800 text-white border-[#5A5A40] dark:border-zinc-700 shadow-sm'
                                : 'bg-[#F5F2ED] dark:bg-zinc-950 border-[#DCD7D0] dark:border-zinc-800 text-[#3D3D3D] dark:text-zinc-300 hover:border-[#5A5A40]'
                            }`}
                          >
                            <span className="text-2xl mb-1">🇪🇸</span>
                            <span className="text-xs font-semibold">Español</span>
                          </button>
                        </div>
                      </div>
                    </>
                  )}

                  <div className="pt-4 border-t border-[#E8E4DE] dark:border-zinc-800 mt-2">
                    <button type="submit" className="w-full bg-[#5A5A40] dark:bg-zinc-800 text-white rounded-xl py-3 font-medium hover:bg-opacity-90 transition-colors cursor-pointer">
                      {t.saveProfile}
                    </button>
                  </div>
                </form>
              </div>
              )}
            </div>
          </section>
        )}

        {currentView === 'chat_ideia' && selectedIdea && (
          <motion.section 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex-1 bg-white dark:bg-zinc-900 border border-[#E8E4DE] dark:border-zinc-800 rounded-[40px] flex flex-col overflow-hidden w-full h-[70vh] min-h-[500px] relative shadow-sm"
          >
            <div className="p-6 border-b border-[#E8E4DE] dark:border-zinc-800 flex justify-between items-center bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md">
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => setCurrentView('home')}
                  className="p-2 hover:bg-[#F5F2ED] dark:hover:bg-zinc-800 rounded-full transition-colors text-[#5A5A40] dark:text-zinc-400 cursor-pointer"
                >
                  <ArrowRight size={20} className="rotate-180" />
                </button>
                <div>
                  <h2 className="text-xl font-serif italic text-[#2D2D2A] dark:text-zinc-100">{selectedIdea.title}</h2>
                  <p className="text-xs text-[#8B867E] dark:text-zinc-400">{t.startedBy} {selectedIdea.author} • {selectedIdea.timestamp}</p>
                </div>
              </div>
              <span className="bg-[#5A5A40]/10 text-[#5A5A40] dark:bg-zinc-800 dark:text-zinc-300 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">{t.ideaTag}</span>
            </div>

            <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6 custom-scrollbar">
              <div className="bg-[#F5F2ED] dark:bg-zinc-950 p-6 rounded-3xl border border-[#E8E4DE] dark:border-zinc-800">
                <p className="text-sm text-[#3D3D3D] dark:text-zinc-200 leading-relaxed italic">"{selectedIdea.description}"</p>
              </div>

              <div className="space-y-4">
                {selectedIdea.messages.map((msg) => (
                  <div key={msg.id} className={`flex flex-col ${msg.senderName === userProfile.name ? 'items-end' : 'items-start'}`}>
                    <div className={`max-w-[80%] p-4 rounded-2xl text-sm ${
                      msg.senderName === userProfile.name 
                        ? 'bg-[#5A5A40] text-white rounded-tr-none' 
                        : 'bg-[#F5F2ED] dark:bg-zinc-800 text-[#3D3D3D] dark:text-zinc-200 rounded-tl-none'
                    }`}>
                      <p className="font-bold text-[10px] mb-1 opacity-70">{msg.senderName}</p>
                      <p>{msg.text}</p>
                      <p className="text-[9px] mt-2 opacity-50 text-right">{msg.timestamp}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <form onSubmit={handleSendIdeaMessage} className="p-6 border-t border-[#E8E4DE] dark:border-zinc-800 bg-white dark:bg-zinc-900 flex gap-3">
              <input 
                type="text" 
                value={ideaChatInput}
                onChange={(e) => setIdeaChatInput(e.target.value)}
                placeholder={t.whatDoYouThink}
                className="flex-1 bg-[#F5F2ED] dark:bg-zinc-950 border border-[#E8E4DE] dark:border-zinc-800 rounded-2xl px-4 py-3 text-sm outline-none focus:border-[#5A5A40] dark:focus:border-zinc-600 transition-all text-[#3D3D3D] dark:text-zinc-200"
              />
              <button 
                type="submit"
                className="bg-[#5A5A40] dark:bg-zinc-800 text-white w-12 h-12 rounded-2xl flex items-center justify-center hover:bg-opacity-90 transition-all cursor-pointer shadow-sm"
              >
                <Send size={18} />
              </button>
            </form>
          </motion.section>
        )}

        {currentView === 'cardapio' && (() => {
          const isMatchSearch = (item: MenuItem) => {
            if (!searchQuery.trim()) return true;
            const q = searchQuery.toLowerCase();
            return item.name.toLowerCase().includes(q) || item.description.toLowerCase().includes(q);
          };

          const hotItems = MENU_ITEMS.filter(item => item.category === 'hot' && isMatchSearch(item));
          const icedItems = MENU_ITEMS.filter(item => item.category === 'iced' && isMatchSearch(item));
          const sideItems = MENU_ITEMS.filter(item => item.category === 'sides' && isMatchSearch(item));

          const totalMatches = 
            (menuFilter === 'all' || menuFilter === 'hot' ? hotItems.length : 0) +
            (menuFilter === 'all' || menuFilter === 'iced' ? icedItems.length : 0) +
            (menuFilter === 'all' || menuFilter === 'sides' ? sideItems.length : 0);

          return (
          <section className="flex-1 flex flex-col gap-8 w-full pb-28">
            <div className="pt-4 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div>
                <h1 className="text-5xl md:text-[80px] font-serif italic text-[#2D2D2A] dark:text-zinc-100 leading-tight mb-4 flex items-center gap-4">
                  <Coffee className="text-[#5A5A40] dark:text-zinc-400 shrink-0" size={56} />
                  {t.menuTitle}
                </h1>
                <p className="text-lg text-[#6D6860] dark:text-zinc-300 max-w-2xl leading-relaxed">
                  {t.menuSubtitle}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-3 shrink-0">
                {/* Search Bar */}
                <div className="relative w-full sm:w-64 md:w-80">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#8B867E] dark:text-zinc-400">
                    <Search size={18} />
                  </div>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.searchMenuPlaceholder}
                    className="w-full bg-white dark:bg-zinc-900 border border-[#E8E4DE] dark:border-zinc-800 rounded-2xl pl-10 pr-9 py-2.5 text-sm text-[#2D2D2A] dark:text-zinc-100 placeholder:text-[#8B867E] dark:placeholder:text-zinc-500 shadow-xs outline-none focus:border-[#5A5A40] dark:focus:border-zinc-600 transition-all"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#8B867E] hover:text-[#2D2D2A] dark:text-zinc-400 dark:hover:text-zinc-200 cursor-pointer"
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>

                {/* Category Filter Pills */}
                <div className="flex flex-wrap gap-2 shrink-0">
                  <button
                    onClick={() => setMenuFilter('all')}
                    className={`px-4 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all ${
                      menuFilter === 'all'
                        ? 'bg-[#5A5A40] dark:bg-zinc-800 text-white shadow-sm'
                        : 'bg-white dark:bg-zinc-900 text-[#3D3D3D] dark:text-zinc-300 border border-[#E8E4DE] dark:border-zinc-800 hover:border-[#5A5A40]'
                    }`}
                  >
                    {siteLang === 'en' ? 'All' : siteLang === 'es' ? 'Todos' : 'Todos'}
                  </button>
                  <button
                    onClick={() => setMenuFilter('hot')}
                    className={`px-4 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all ${
                      menuFilter === 'hot'
                        ? 'bg-[#5A5A40] dark:bg-zinc-800 text-white shadow-sm'
                        : 'bg-white dark:bg-zinc-900 text-[#3D3D3D] dark:text-zinc-300 border border-[#E8E4DE] dark:border-zinc-800 hover:border-[#5A5A40]'
                    }`}
                  >
                    <Coffee size={14} />
                    {t.hotCoffees}
                  </button>
                  <button
                    onClick={() => setMenuFilter('iced')}
                    className={`px-4 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all ${
                      menuFilter === 'iced'
                        ? 'bg-[#5A5A40] dark:bg-zinc-800 text-white shadow-sm'
                        : 'bg-white dark:bg-zinc-900 text-[#3D3D3D] dark:text-zinc-300 border border-[#E8E4DE] dark:border-zinc-800 hover:border-[#5A5A40]'
                    }`}
                  >
                    <Snowflake size={14} />
                    {t.icedCoffees}
                  </button>
                  <button
                    onClick={() => setMenuFilter('sides')}
                    className={`px-4 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all ${
                      menuFilter === 'sides'
                        ? 'bg-[#5A5A40] dark:bg-zinc-800 text-white shadow-sm'
                        : 'bg-white dark:bg-zinc-900 text-[#3D3D3D] dark:text-zinc-300 border border-[#E8E4DE] dark:border-zinc-800 hover:border-[#5A5A40]'
                    }`}
                  >
                    <Utensils size={14} />
                    {t.sidesAndPastries}
                  </button>
                </div>
              </div>
            </div>

            {totalMatches === 0 && (
              <div className="bg-white dark:bg-zinc-900 rounded-[32px] p-12 text-center border border-[#E8E4DE] dark:border-zinc-800 flex flex-col items-center justify-center gap-4 my-8 shadow-xs">
                <div className="w-16 h-16 rounded-full bg-[#F5F2ED] dark:bg-zinc-800 flex items-center justify-center text-[#8B867E] dark:text-zinc-400">
                  <Search size={28} />
                </div>
                <h3 className="text-xl font-serif italic text-[#2D2D2A] dark:text-zinc-100">{t.noSearchResults}</h3>
                <button
                  onClick={() => setSearchQuery('')}
                  className="bg-[#5A5A40] text-white text-xs font-bold uppercase tracking-wider px-5 py-2.5 rounded-full hover:bg-opacity-90 transition-all cursor-pointer"
                >
                  {siteLang === 'en' ? 'Clear Search' : siteLang === 'es' ? 'Limpiar Búsqueda' : 'Limpar Busca'}
                </button>
              </div>
            )}

            {/* Render Hot Coffees Section */}
            {(menuFilter === 'all' || menuFilter === 'hot') && hotItems.length > 0 && (
              <div className="flex flex-col gap-4 mt-2">
                <div className="flex items-center gap-3 border-b border-[#E8E4DE] dark:border-zinc-800 pb-3">
                  <div className="p-2.5 rounded-xl bg-[#5A5A40]/10 dark:bg-zinc-800 text-[#5A5A40] dark:text-zinc-300">
                    <Coffee size={22} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-serif italic text-[#2D2D2A] dark:text-zinc-100">{t.hotCoffees}</h2>
                    <p className="text-xs text-[#8B867E] dark:text-zinc-400">{t.hotCoffeesSubtitle}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {hotItems.map(item => {
                    const cartItem = cart.find(i => i.id === item.id);
                    return (
                      <div key={item.id} className="bg-white dark:bg-zinc-900 p-6 rounded-[28px] shadow-sm border border-[#E8E4DE] dark:border-zinc-800 flex flex-col justify-between gap-4 hover:shadow-md transition-all group">
                        <div>
                          <div className="flex justify-between items-start mb-2 gap-2">
                            <div className="flex flex-wrap gap-1.5 items-center">
                              {item.popular && (
                                <span className="bg-[#D97757] text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full flex items-center gap-1">
                                  <Sparkles size={10} /> {t.popularBadge}
                                </span>
                              )}
                              {item.badge && (
                                <span className="bg-[#5A5A40] dark:bg-zinc-800 text-white dark:text-zinc-200 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full">
                                  {item.badge}
                                </span>
                              )}
                            </div>
                            <span className="text-base font-bold text-[#5A5A40] dark:text-zinc-300 bg-[#F5F2ED] dark:bg-zinc-950 px-3 py-1 rounded-full border border-[#E8E4DE] dark:border-zinc-800 shrink-0">
                              R$ {item.price.toFixed(2).replace('.', ',')}
                            </span>
                          </div>

                          <h3 className="text-xl font-serif italic text-[#2D2D2A] dark:text-zinc-100 group-hover:text-[#5A5A40] dark:group-hover:text-zinc-300 transition-colors">
                            {item.name}
                          </h3>
                          <p className="text-sm text-[#8B867E] dark:text-zinc-400 mt-2 leading-relaxed">
                            {item.description}
                          </p>
                        </div>

                        <div className="pt-4 border-t border-[#E8E4DE] dark:border-zinc-800 flex items-center justify-between">
                          {cartItem ? (
                            <div className="flex items-center gap-3 w-full justify-between bg-[#F5F2ED] dark:bg-zinc-950 p-2 rounded-2xl border border-[#E8E4DE] dark:border-zinc-800">
                              <button
                                onClick={() => handleRemoveFromCart(item.id)}
                                className="w-8 h-8 rounded-xl bg-white dark:bg-zinc-800 text-[#3D3D3D] dark:text-zinc-200 font-bold flex items-center justify-center shadow-xs hover:bg-[#D97757] hover:text-white transition-colors cursor-pointer"
                              >
                                <Minus size={14} />
                              </button>
                              <span className="font-bold text-sm text-[#3D3D3D] dark:text-zinc-200">
                                {cartItem.quantity} {t.orderSelected}
                              </span>
                              <button
                                onClick={() => handleAddToCart(item)}
                                className="w-8 h-8 rounded-xl bg-[#5A5A40] text-white font-bold flex items-center justify-center hover:bg-opacity-90 transition-colors cursor-pointer"
                              >
                                <Plus size={14} />
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => handleAddToCart(item)}
                              className="w-full bg-[#5A5A40] dark:bg-zinc-800 hover:bg-opacity-90 text-white rounded-2xl py-2.5 px-4 font-medium text-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
                            >
                              <Plus size={16} />
                              {t.addToOrder}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Render Iced Coffees Section */}
            {(menuFilter === 'all' || menuFilter === 'iced') && icedItems.length > 0 && (
              <div className="flex flex-col gap-4 mt-6">
                <div className="flex items-center gap-3 border-b border-[#E8E4DE] dark:border-zinc-800 pb-3">
                  <div className="p-2.5 rounded-xl bg-[#5A5A40]/10 dark:bg-zinc-800 text-[#5A5A40] dark:text-zinc-300">
                    <Snowflake size={22} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-serif italic text-[#2D2D2A] dark:text-zinc-100">{t.icedCoffees}</h2>
                    <p className="text-xs text-[#8B867E] dark:text-zinc-400">{t.icedCoffeesSubtitle}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {icedItems.map(item => {
                    const cartItem = cart.find(i => i.id === item.id);
                    return (
                      <div key={item.id} className="bg-white dark:bg-zinc-900 p-6 rounded-[28px] shadow-sm border border-[#E8E4DE] dark:border-zinc-800 flex flex-col justify-between gap-4 hover:shadow-md transition-all group">
                        <div>
                          <div className="flex justify-between items-start mb-2 gap-2">
                            <div className="flex flex-wrap gap-1.5 items-center">
                              {item.popular && (
                                <span className="bg-[#D97757] text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full flex items-center gap-1">
                                  <Sparkles size={10} /> {t.popularBadge}
                                </span>
                              )}
                              {item.badge && (
                                <span className="bg-[#5A5A40] dark:bg-zinc-800 text-white dark:text-zinc-200 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full">
                                  {item.badge}
                                </span>
                              )}
                            </div>
                            <span className="text-base font-bold text-[#5A5A40] dark:text-zinc-300 bg-[#F5F2ED] dark:bg-zinc-950 px-3 py-1 rounded-full border border-[#E8E4DE] dark:border-zinc-800 shrink-0">
                              R$ {item.price.toFixed(2).replace('.', ',')}
                            </span>
                          </div>

                          <h3 className="text-xl font-serif italic text-[#2D2D2A] dark:text-zinc-100 group-hover:text-[#5A5A40] dark:group-hover:text-zinc-300 transition-colors">
                            {item.name}
                          </h3>
                          <p className="text-sm text-[#8B867E] dark:text-zinc-400 mt-2 leading-relaxed">
                            {item.description}
                          </p>
                        </div>

                        <div className="pt-4 border-t border-[#E8E4DE] dark:border-zinc-800 flex items-center justify-between">
                          {cartItem ? (
                            <div className="flex items-center gap-3 w-full justify-between bg-[#F5F2ED] dark:bg-zinc-950 p-2 rounded-2xl border border-[#E8E4DE] dark:border-zinc-800">
                              <button
                                onClick={() => handleRemoveFromCart(item.id)}
                                className="w-8 h-8 rounded-xl bg-white dark:bg-zinc-800 text-[#3D3D3D] dark:text-zinc-200 font-bold flex items-center justify-center shadow-xs hover:bg-[#D97757] hover:text-white transition-colors cursor-pointer"
                              >
                                <Minus size={14} />
                              </button>
                              <span className="font-bold text-sm text-[#3D3D3D] dark:text-zinc-200">
                                {cartItem.quantity} {t.orderSelected}
                              </span>
                              <button
                                onClick={() => handleAddToCart(item)}
                                className="w-8 h-8 rounded-xl bg-[#5A5A40] text-white font-bold flex items-center justify-center hover:bg-opacity-90 transition-colors cursor-pointer"
                              >
                                <Plus size={14} />
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => handleAddToCart(item)}
                              className="w-full bg-[#5A5A40] dark:bg-zinc-800 hover:bg-opacity-90 text-white rounded-2xl py-2.5 px-4 font-medium text-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
                            >
                              <Plus size={16} />
                              {t.addToOrder}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Render Sides Section */}
            {(menuFilter === 'all' || menuFilter === 'sides') && sideItems.length > 0 && (
              <div className="flex flex-col gap-4 mt-6">
                <div className="flex items-center gap-3 border-b border-[#E8E4DE] dark:border-zinc-800 pb-3">
                  <div className="p-2.5 rounded-xl bg-[#5A5A40]/10 dark:bg-zinc-800 text-[#5A5A40] dark:text-zinc-300">
                    <Utensils size={22} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-serif italic text-[#2D2D2A] dark:text-zinc-100">{t.sidesAndPastries}</h2>
                    <p className="text-xs text-[#8B867E] dark:text-zinc-400">{t.sidesSubtitle}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {sideItems.map(item => {
                    const cartItem = cart.find(i => i.id === item.id);
                    return (
                      <div key={item.id} className="bg-white dark:bg-zinc-900 p-6 rounded-[28px] shadow-sm border border-[#E8E4DE] dark:border-zinc-800 flex flex-col justify-between gap-4 hover:shadow-md transition-all group">
                        <div>
                          <div className="flex justify-between items-start mb-2 gap-2">
                            <div className="flex flex-wrap gap-1.5 items-center">
                              {item.popular && (
                                <span className="bg-[#D97757] text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full flex items-center gap-1">
                                  <Sparkles size={10} /> {t.popularBadge}
                                </span>
                              )}
                              {item.badge && (
                                <span className="bg-[#5A5A40] dark:bg-zinc-800 text-white dark:text-zinc-200 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full">
                                  {item.badge}
                                </span>
                              )}
                            </div>
                            <span className="text-base font-bold text-[#5A5A40] dark:text-zinc-300 bg-[#F5F2ED] dark:bg-zinc-950 px-3 py-1 rounded-full border border-[#E8E4DE] dark:border-zinc-800 shrink-0">
                              R$ {item.price.toFixed(2).replace('.', ',')}
                            </span>
                          </div>

                          <h3 className="text-xl font-serif italic text-[#2D2D2A] dark:text-zinc-100 group-hover:text-[#5A5A40] dark:group-hover:text-zinc-300 transition-colors">
                            {item.name}
                          </h3>
                          <p className="text-sm text-[#8B867E] dark:text-zinc-400 mt-2 leading-relaxed">
                            {item.description}
                          </p>
                        </div>

                        <div className="pt-4 border-t border-[#E8E4DE] dark:border-zinc-800 flex items-center justify-between">
                          {cartItem ? (
                            <div className="flex items-center gap-3 w-full justify-between bg-[#F5F2ED] dark:bg-zinc-950 p-2 rounded-2xl border border-[#E8E4DE] dark:border-zinc-800">
                              <button
                                onClick={() => handleRemoveFromCart(item.id)}
                                className="w-8 h-8 rounded-xl bg-white dark:bg-zinc-800 text-[#3D3D3D] dark:text-zinc-200 font-bold flex items-center justify-center shadow-xs hover:bg-[#D97757] hover:text-white transition-colors cursor-pointer"
                              >
                                <Minus size={14} />
                              </button>
                              <span className="font-bold text-sm text-[#3D3D3D] dark:text-zinc-200">
                                {cartItem.quantity} {t.orderSelected}
                              </span>
                              <button
                                onClick={() => handleAddToCart(item)}
                                className="w-8 h-8 rounded-xl bg-[#5A5A40] text-white font-bold flex items-center justify-center hover:bg-opacity-90 transition-colors cursor-pointer"
                              >
                                <Plus size={14} />
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => handleAddToCart(item)}
                              className="w-full bg-[#5A5A40] dark:bg-zinc-800 hover:bg-opacity-90 text-white rounded-2xl py-2.5 px-4 font-medium text-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
                            >
                              <Plus size={16} />
                              {t.addToOrder}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </section>
          );
        })()}
      </main>

      {/* Floating Cart Order Tray */}
      {cart.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-2xl bg-[#2D2D2A] text-white dark:bg-zinc-900 dark:text-zinc-100 p-4 md:p-5 rounded-3xl shadow-2xl border border-[#5A5A40] dark:border-zinc-700 flex flex-col gap-3 transition-all animate-in fade-in slide-in-from-bottom-4">
          {/* Expanded Drawer List */}
          {isCartExpanded && (
            <div className="pb-3 border-b border-white/10 dark:border-zinc-800 max-h-48 overflow-y-auto flex flex-col gap-2">
              <div className="flex justify-between items-center text-xs font-bold uppercase tracking-wider text-[#8B867E] dark:text-zinc-400 mb-1">
                <span>{t.yourOrder}</span>
                <button onClick={handleClearCart} className="text-red-400 hover:underline flex items-center gap-1 cursor-pointer">
                  <Trash2 size={12} /> {t.clearOrder}
                </button>
              </div>
              {cart.map(item => (
                <div key={item.id} className="flex justify-between items-center text-sm bg-white/5 dark:bg-zinc-800 p-2.5 rounded-xl">
                  <span className="font-medium text-white dark:text-zinc-200">{item.quantity}x {item.name}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-[#F5F2ED]/80">R$ {(item.price * item.quantity).toFixed(2).replace('.', ',')}</span>
                    <div className="flex items-center gap-1">
                      <button onClick={() => handleRemoveFromCart(item.id)} className="w-6 h-6 rounded-lg bg-white/10 hover:bg-red-500 text-white flex items-center justify-center font-bold cursor-pointer">
                        <Minus size={12} />
                      </button>
                      <button onClick={() => handleAddToCart(MENU_ITEMS.find(m => m.id === item.id) || { id: item.id, category: 'hot', name: item.name, description: '', price: item.price })} className="w-6 h-6 rounded-lg bg-[#5A5A40] hover:bg-[#5A5A40]/80 text-white flex items-center justify-center font-bold cursor-pointer">
                        <Plus size={12} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Bar summary & actions */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 w-full">
            <div className="flex items-center gap-3 w-full sm:w-auto cursor-pointer" onClick={() => setIsCartExpanded(!isCartExpanded)}>
              <div className="w-10 h-10 rounded-2xl bg-[#5A5A40] text-white flex items-center justify-center shrink-0 relative">
                <ShoppingBag size={20} />
                <span className="absolute -top-1.5 -right-1.5 bg-[#D97757] text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-[#2D2D2A]">
                  {cartCount}
                </span>
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-1 text-xs text-white/70 font-medium">
                  <span>{t.yourOrder} ({cartCount})</span>
                  {isCartExpanded ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
                </div>
                <span className="text-lg font-bold text-white tracking-tight">
                  Total: R$ {cartTotal.toFixed(2).replace('.', ',')}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                onClick={handleOrderToPrivateChat}
                className="flex-1 sm:flex-none bg-[#5A5A40] hover:bg-opacity-90 text-white px-4 py-2.5 rounded-2xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer"
              >
                <MessageSquare size={14} />
                {t.orderInPrivateChat}
              </button>
              <button
                onClick={handleOrderToCommunityTable}
                className="flex-1 sm:flex-none bg-[#D97757] hover:bg-opacity-90 text-white px-4 py-2.5 rounded-2xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer"
              >
                <Users size={14} />
                {t.orderInCommunityTable}
              </button>
            </div>
          </div>
        </div>
      )}

      <footer className="px-6 md:px-12 py-6 mb-16 md:mb-0 flex flex-col sm:flex-row justify-between items-center gap-4 text-[10px] uppercase tracking-widest text-[#8B867E] dark:text-zinc-400 font-bold border-t border-[#DCD7D0] dark:border-zinc-800">
        <span>{t.copyright}</span>
        <span>{t.privacyTerms}</span>
        <div className="flex gap-4 items-center">
          <button onClick={() => setCurrentView('admin_mundo')} className={`hover:text-[#5A5A40] dark:hover:text-zinc-300 transition-colors ${currentView === 'admin_mundo' ? 'text-[#5A5A40] dark:text-zinc-300' : ''}`} title="Configurações do Mundo" aria-label="Admin">
            <Settings size={14} />
          </button>
          <a href="#" className="hover:text-[#5A5A40] dark:text-zinc-400">Instagram</a>
          <a href="#" className="hover:text-[#5A5A40] dark:text-zinc-400">Journal</a>
        </div>
      </footer>

      {/* Mobile Bottom Navigation Bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md border-t border-[#DCD7D0] dark:border-zinc-800 px-2 py-2 flex justify-around items-center z-40 shadow-lg">
        <button 
          onClick={() => setCurrentView('home')} 
          className={`flex flex-col items-center gap-1 px-3 py-1 rounded-xl transition-all cursor-pointer ${currentView === 'home' ? 'text-[#5A5A40] dark:text-zinc-200 font-bold scale-105' : 'text-[#8B867E] dark:text-zinc-500 hover:text-[#5A5A40]'}`}
        >
          <Coffee size={18} />
          <span className="text-[10px] tracking-tight">{t.community}</span>
        </button>

        <button 
          onClick={() => setCurrentView('espacos')} 
          className={`relative flex flex-col items-center gap-1 px-3 py-1 rounded-xl transition-all cursor-pointer ${currentView === 'espacos' || currentView === 'chat_cafe' || currentView === 'chat_comunitario' ? 'text-[#5A5A40] dark:text-zinc-200 font-bold scale-105' : 'text-[#8B867E] dark:text-zinc-500 hover:text-[#5A5A40]'}`}
        >
          <div className="relative">
            <MessageSquare size={18} />
            {unreadCount > 0 && (
              <span className="absolute -top-1.5 -right-2.5 bg-red-500 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </div>
          <span className="text-[10px] tracking-tight">{t.spaces}</span>
        </button>

        <button 
          onClick={() => setCurrentView('cardapio')} 
          className={`relative flex flex-col items-center gap-1 px-3 py-1 rounded-xl transition-all cursor-pointer ${currentView === 'cardapio' ? 'text-[#5A5A40] dark:text-zinc-200 font-bold scale-105' : 'text-[#8B867E] dark:text-zinc-500 hover:text-[#5A5A40]'}`}
        >
          <div className="relative">
            <Utensils size={18} />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-2.5 bg-[#5A5A40] dark:bg-zinc-700 text-white text-[9px] font-bold px-1 rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </div>
          <span className="text-[10px] tracking-tight">{t.menu}</span>
        </button>

        <button 
          onClick={() => setCurrentView('cultura')} 
          className={`flex flex-col items-center gap-1 px-3 py-1 rounded-xl transition-all cursor-pointer ${currentView === 'cultura' ? 'text-[#5A5A40] dark:text-zinc-200 font-bold scale-105' : 'text-[#8B867E] dark:text-zinc-500 hover:text-[#5A5A40]'}`}
        >
          <Globe size={18} />
          <span className="text-[10px] tracking-tight">{t.culture}</span>
        </button>

        <button 
          onClick={() => {
            setCurrentView('perfil');
            setProfileTab('persona');
          }} 
          className={`relative flex flex-col items-center gap-1 px-3 py-1 rounded-xl transition-all cursor-pointer ${currentView === 'perfil' ? 'text-[#5A5A40] dark:text-zinc-200 font-bold scale-105' : 'text-[#8B867E] dark:text-zinc-500 hover:text-[#5A5A40]'}`}
        >
          <div className="relative">
            <User size={18} />
            {userProfile.name && (
              <span className="absolute -top-0.5 -right-1 w-2 h-2 bg-green-500 rounded-full border border-white dark:border-zinc-900" />
            )}
          </div>
          <span className="text-[10px] tracking-tight max-w-[55px] truncate">{userProfile.name || t.profile}</span>
        </button>
      </div>

      {/* Idea Modal */}
      <AnimatePresence>
        {showIdeaModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm" 
              onClick={() => setShowIdeaModal(false)}
            ></motion.div>
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="relative bg-white dark:bg-zinc-900 w-full max-w-md rounded-[32px] shadow-2xl border border-[#E8E4DE] dark:border-zinc-800 overflow-hidden"
            >
              <div className="p-6 border-b border-[#E8E4DE] dark:border-zinc-800 flex justify-between items-center">
                <h3 className="text-xl font-serif italic text-[#2D2D2A] dark:text-zinc-100 flex items-center gap-2">
                  <Sparkles size={20} className="text-[#5A5A40] dark:text-zinc-400" />
                  {t.suggestIdea}
                </h3>
                <button onClick={() => setShowIdeaModal(false)} className="text-[#8B867E] hover:text-[#3D3D3D] dark:hover:text-zinc-200 cursor-pointer">
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleAddIdea} className="p-6 space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-[#8B867E] dark:text-zinc-500 uppercase tracking-widest mb-1.5 ml-1">{t.ideaTitle}</label>
                  <input 
                    type="text"
                    value={ideaInput.title}
                    onChange={(e) => setIdeaInput({...ideaInput, title: e.target.value})}
                    placeholder="Ex: Noite de Cinema ao Ar Livre"
                    required
                    className="w-full bg-[#F5F2ED] dark:bg-zinc-950 border border-[#E8E4DE] dark:border-zinc-800 rounded-2xl px-4 py-3 text-sm outline-none focus:border-[#5A5A40] dark:focus:border-zinc-600 transition-all text-[#3D3D3D] dark:text-zinc-200"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-[#8B867E] dark:text-zinc-500 uppercase tracking-widest mb-1.5 ml-1">{t.description}</label>
                  <textarea 
                    value={ideaInput.description}
                    onChange={(e) => setIdeaInput({...ideaInput, description: e.target.value})}
                    placeholder="Explique melhor como sua ideia funcionaria..."
                    required
                    rows={4}
                    className="w-full bg-[#F5F2ED] dark:bg-zinc-950 border border-[#E8E4DE] dark:border-zinc-800 rounded-2xl px-4 py-3 text-sm outline-none focus:border-[#5A5A40] dark:focus:border-zinc-600 transition-all resize-none text-[#3D3D3D] dark:text-zinc-200"
                  />
                </div>
                <button 
                  type="submit"
                  className="w-full bg-[#5A5A40] dark:bg-zinc-800 text-white rounded-2xl py-3.5 text-sm font-bold hover:bg-opacity-90 transition-all shadow-md cursor-pointer mt-4"
                >
                  {t.shareIdea}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Badge Toast Notification */}
      {badgeToast && (
        <div className="fixed top-5 right-5 sm:right-8 z-50 animate-slide-in-up bg-[#5A5A40] text-white dark:bg-zinc-800 border border-[#6B6B4D] dark:border-zinc-700 shadow-2xl rounded-2xl p-4 max-w-sm flex items-start gap-3.5 backdrop-blur-md">
          <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-2xl shrink-0 shadow-inner">
            {badgeToast.icon}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-200 flex items-center gap-1">
                <Award size={12} />
                {t.badgeUnlockedToastTitle}
              </span>
              <button 
                onClick={() => setBadgeToast(null)} 
                className="text-white/60 hover:text-white p-0.5 rounded-md transition-colors cursor-pointer"
              >
                <X size={14} />
              </button>
            </div>
            <h5 className="font-serif font-bold text-sm text-white mt-0.5 truncate">{badgeToast.name}</h5>
            <p className="text-xs text-white/80 line-clamp-2 mt-0.5">{badgeToast.description}</p>
          </div>
        </div>
      )}

      {/* Caderninho do Barista Modal */}
      {showBaristaNotebook && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white dark:bg-zinc-900 rounded-[28px] max-w-md w-full p-6 sm:p-8 border border-[#E8E4DE] dark:border-zinc-800 shadow-2xl relative">
            <button 
              onClick={() => setShowBaristaNotebook(false)}
              className="absolute top-5 right-5 p-2 rounded-full text-[#8B867E] hover:text-[#3D3D3D] dark:hover:text-white bg-[#F5F2ED] dark:bg-zinc-800 transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-[#5A5A40] text-white flex items-center justify-center text-2xl shrink-0 shadow-xs">
                📖
              </div>
              <div>
                <h3 className="text-xl font-serif font-bold text-[#3D3D3D] dark:text-zinc-100">
                  Caderninho do Barista
                </h3>
                <p className="text-xs text-[#8B867E] dark:text-zinc-400">
                  Ficha do Cliente Fixo
                </p>
              </div>
            </div>

            <p className="text-xs text-[#6D6860] dark:text-zinc-300 leading-relaxed bg-[#F5F2ED] dark:bg-zinc-950 p-3 rounded-xl border border-[#E8E4DE] dark:border-zinc-800 mb-5">
              "O Barista anota aqui suas preferências e hábitos para te reconhecer como cliente fixo da casa, mantendo suas memórias vivas mesmo quando a conversa for reiniciada!"
            </p>

            <div className="flex flex-col gap-4">
              {/* Visitas & Pedidos */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-[#F5F2ED] dark:bg-zinc-950 p-3.5 rounded-2xl border border-[#E8E4DE] dark:border-zinc-800">
                  <span className="text-[10px] font-bold text-[#8B867E] uppercase tracking-wider block">Visitas Gravadas</span>
                  <span className="text-lg font-serif font-bold text-[#5A5A40] dark:text-zinc-200">
                    {baristaMemory.visitCount}ª conversa
                  </span>
                </div>
                <div className="bg-[#F5F2ED] dark:bg-zinc-950 p-3.5 rounded-2xl border border-[#E8E4DE] dark:border-zinc-800">
                  <span className="text-[10px] font-bold text-[#8B867E] uppercase tracking-wider block">Cafés Pedidos</span>
                  <span className="text-lg font-serif font-bold text-[#5A5A40] dark:text-zinc-200">
                    {baristaMemory.totalCoffeesOrdered} / 10
                  </span>
                </div>
              </div>

              {/* Progresso do Badge Cliente Fiel */}
              <div className="bg-[#F9F7F4] dark:bg-zinc-800/80 p-4 rounded-2xl border border-[#E8E4DE] dark:border-zinc-700 flex flex-col gap-2">
                <div className="flex justify-between items-center text-xs font-bold text-[#3D3D3D] dark:text-zinc-200">
                  <span className="flex items-center gap-1.5">
                    🏆 Conquista: Cliente Fiel
                  </span>
                  <span>{Math.min(100, Math.round((baristaMemory.totalCoffeesOrdered / 10) * 100))}%</span>
                </div>
                <div className="w-full h-2.5 bg-[#E8E4DE] dark:bg-zinc-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-[#5A5A40] dark:bg-zinc-300 transition-all duration-500 rounded-full"
                    style={{ width: `${Math.min(100, (baristaMemory.totalCoffeesOrdered / 10) * 100)}%` }}
                  />
                </div>
                <p className="text-[11px] text-[#8B867E] dark:text-zinc-400 italic">
                  {baristaMemory.totalCoffeesOrdered >= 10 
                    ? '✨ Você é um Cliente Fiel da Latte House! Conquista desbloqueada!' 
                    : `Peça mais ${10 - baristaMemory.totalCoffeesOrdered} café(s) para desbloquear a conquista Cliente Fiel.`}
                </p>
              </div>

              {/* Café Favorito Editável */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-[#3D3D3D] dark:text-zinc-200 flex items-center justify-between">
                  <span>❤️ Café Favorito Conhecido</span>
                  <span className="text-[10px] text-[#8B867E] font-normal">(Lembrado no atendimento)</span>
                </label>
                <select
                  value={baristaMemory.favoriteCoffee}
                  onChange={(e) => {
                    const newFav = e.target.value;
                    setBaristaMemory(prev => ({ ...prev, favoriteCoffee: newFav }));
                    showToast(`☕ O Barista anotou que seu café favorito é ${newFav}!`);
                  }}
                  className="w-full bg-[#F5F2ED] dark:bg-zinc-950 border border-[#DCD7D0] dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-[#3D3D3D] dark:text-zinc-200 font-medium outline-none focus:border-[#5A5A40]"
                >
                  {MENU_ITEMS.map(item => (
                    <option key={item.id} value={item.name}>{item.name}</option>
                  ))}
                </select>
              </div>

              {/* Personalidade & Estilo Editável */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-[#3D3D3D] dark:text-zinc-200">
                  ✍️ Notas de Personalidade & Estilo
                </label>
                <textarea
                  rows={3}
                  value={baristaMemory.personalityNotes}
                  onChange={(e) => {
                    const newNotes = e.target.value;
                    setBaristaMemory(prev => ({ ...prev, personalityNotes: newNotes }));
                  }}
                  placeholder="Ex: Cliente amável, gosta de ler na janela e prefere café forte com pão de queijo..."
                  className="w-full bg-[#F5F2ED] dark:bg-zinc-950 border border-[#DCD7D0] dark:border-zinc-800 rounded-xl p-3 text-xs text-[#3D3D3D] dark:text-zinc-200 outline-none focus:border-[#5A5A40] leading-relaxed resize-none"
                />
              </div>

              <button
                onClick={() => {
                  setShowBaristaNotebook(false);
                  showToast('✨ As memórias do Barista foram guardadas!');
                }}
                className="mt-2 w-full bg-[#5A5A40] dark:bg-zinc-800 text-white rounded-xl py-2.5 font-medium hover:bg-opacity-90 transition-colors text-xs cursor-pointer"
              >
                Guardar Memórias
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Selected Badge Modal Details */}
      {selectedBadge && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white dark:bg-zinc-900 rounded-[28px] max-w-md w-full p-6 sm:p-8 border border-[#E8E4DE] dark:border-zinc-800 shadow-2xl relative">
            <button 
              onClick={() => setSelectedBadge(null)}
              className="absolute top-5 right-5 p-2 rounded-full text-[#8B867E] hover:text-[#3D3D3D] dark:hover:text-white bg-[#F5F2ED] dark:bg-zinc-800 transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>

            <div className="flex flex-col items-center text-center gap-3">
              <div className={`w-20 h-20 rounded-3xl flex items-center justify-center text-4xl shadow-inner ${selectedBadge.unlocked ? 'bg-[#F5F2ED] dark:bg-zinc-800 border border-[#E8E4DE] dark:border-zinc-700' : 'bg-[#E8E4DE]/40 dark:bg-zinc-950/80 border border-dashed border-[#DCD7D0] dark:border-zinc-800 text-zinc-400'}`}>
                {selectedBadge.unlocked ? selectedBadge.displayIcon : (selectedBadge.isSecret ? '🔒' : selectedBadge.displayIcon)}
              </div>

              <div>
                <div className="flex items-center justify-center gap-2 mb-1">
                  <span className="text-[10px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-[#E8E4DE] dark:bg-zinc-800 text-[#5A5A40] dark:text-zinc-300">
                    {selectedBadge.isSecret && !selectedBadge.unlocked ? '🔒 Secreta' : selectedBadge.categoryLabel}
                  </span>
                  {selectedBadge.unlocked && (
                    <span className="text-[10px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300">
                      ✨ Desbloqueada
                    </span>
                  )}
                </div>
                <h3 className="text-xl font-serif font-bold text-[#3D3D3D] dark:text-zinc-100">
                  {selectedBadge.displayName}
                </h3>
              </div>

              <div className="w-full h-px bg-[#E8E4DE] dark:bg-zinc-800 my-1" />

              <p className="text-sm text-[#5A5A40] dark:text-zinc-300 leading-relaxed font-sans">
                {selectedBadge.unlocked ? selectedBadge.displayDescription : (
                  selectedBadge.isSecret ? t.lockedSecretBadgeMsg : selectedBadge.displayDescription
                )}
              </p>

              {selectedBadge.unlocked && selectedBadge.unlockedAt && (
                <div className="text-xs text-[#8B867E] dark:text-zinc-400 bg-[#F5F2ED] dark:bg-zinc-950 px-4 py-2 rounded-xl w-full flex items-center justify-center gap-2 border border-[#E8E4DE] dark:border-zinc-800">
                  <Sparkles size={14} className="text-[#5A5A40] dark:text-zinc-400" />
                  <span>{t.unlockedAtLabel}: <strong>{selectedBadge.unlockedAt}</strong></span>
                </div>
              )}

              {!selectedBadge.unlocked && !selectedBadge.isSecret && selectedBadge.hint && (
                <div className="text-xs text-[#8B867E] dark:text-zinc-400 bg-[#F5F2ED] dark:bg-zinc-950 p-3 rounded-xl w-full text-left border border-[#E8E4DE] dark:border-zinc-800">
                  <span className="font-bold text-[#3D3D3D] dark:text-zinc-200 block mb-0.5">💡 Como desbloquear:</span>
                  <span>{selectedBadge.hint}</span>
                </div>
              )}

              {!selectedBadge.unlocked && selectedBadge.isSecret && (
                <div className="text-xs text-[#8B867E] dark:text-zinc-400 bg-[#F5F2ED] dark:bg-zinc-950 p-3 rounded-xl w-full text-center border border-[#E8E4DE] dark:border-zinc-800 italic">
                  "Uma história escondida no universo do TalkHub. Continue interagindo e descobrindo novos detalhes."
                </div>
              )}

              <button
                onClick={() => setSelectedBadge(null)}
                className="mt-2 w-full bg-[#5A5A40] dark:bg-zinc-800 text-white rounded-xl py-2.5 font-medium hover:bg-opacity-90 transition-colors text-sm cursor-pointer"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
