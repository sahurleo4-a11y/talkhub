export type BadgeCategory = 
  | 'todas'
  | 'comum' 
  | 'exploracao' 
  | 'relacionamento' 
  | 'interacao' 
  | 'evento' 
  | 'secreta' 
  | 'rara';

export interface BadgeDefinition {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: BadgeCategory;
  categoryLabel: string;
  isSecret: boolean;
  hint?: string;
}

export interface BadgeState {
  unlocked: boolean;
  unlockedAt?: string;
}

export interface BadgeWithState extends BadgeDefinition {
  unlocked: boolean;
  unlockedAt?: string;
  // Visual presentation helpers
  displayName: string;
  displayIcon: string;
  displayDescription: string;
}

export const INITIAL_BADGES: BadgeDefinition[] = [
  {
    id: 'primeiro_cafe',
    name: 'Primeiro Café',
    description: 'Realizou seu primeiro pedido ou momento especial na Latte House.',
    icon: '☕',
    category: 'comum',
    categoryLabel: 'Comum',
    isSecret: false,
    hint: 'Visite a Latte House e converse com o Barista ou faça um pedido.'
  },
  {
    id: 'pedido_cardapio',
    name: 'Pedido pelo Cardápio',
    description: 'Descobriu e utilizou o cardápio interativo da Latte House para escolher e realizar um pedido oficial.',
    icon: '📜',
    category: 'interacao',
    categoryLabel: 'Interação',
    isSecret: false,
    hint: 'Escolha itens no cardápio da Latte House e confirme seu pedido no próprio cardápio.'
  },
  {
    id: 'cliente_fiel',
    name: 'Cliente Fiel',
    description: 'Tornou-se um cliente habitual da Latte House ao acumular o pedido de 10 cafés ou quitutes no cardápio.',
    icon: '☕',
    category: 'relacionamento',
    categoryLabel: 'Relacionamento',
    isSecret: false,
    hint: 'Peça um total de 10 cafés ou quitutes no cardápio da Latte House.'
  },
  {
    id: 'curioso',
    name: 'Curioso',
    description: 'Descobriu e explorou os detalhes da história e cultura do universo do TalkHub.',
    icon: '📚',
    category: 'exploracao',
    categoryLabel: 'Exploração',
    isSecret: false,
    hint: 'Explore a página de Cultura para descobrir detalhes sobre a comunidade.'
  },
  {
    id: 'viajante',
    name: 'Viajante',
    description: 'Navegou por diferentes recantos e espaços do mundo do TalkHub.',
    icon: '🌎',
    category: 'exploracao',
    categoryLabel: 'Exploração',
    isSecret: false,
    hint: 'Visite 3 ou mais áreas diferentes da plataforma.'
  },
  {
    id: 'conhecido_casa',
    name: 'Conhecido da Casa',
    description: 'Personalizou e registrou sua Persona de RP, tornando-se uma figura marcante na comunidade.',
    icon: '🤝',
    category: 'relacionamento',
    categoryLabel: 'Relacionamento',
    isSecret: false,
    hint: 'Configure e salve as informações da sua Persona na aba de Perfil.'
  },
  {
    id: 'investigador',
    name: 'Investigador',
    description: 'Participou do diálogo coletivo e compartilhou ideias na Mesa Comunitária.',
    icon: '🔍',
    category: 'interacao',
    categoryLabel: 'Interação',
    isSecret: false,
    hint: 'Participe do diálogo na Mesa Comunitária da plataforma.'
  },
  {
    id: 'sabores_artesanais',
    name: 'Paladar Refinado',
    description: 'Adicionou quitutes ou acompanhamentos artesanais ao seu pedido no cardápio.',
    icon: '🥐',
    category: 'comum',
    categoryLabel: 'Comum',
    isSecret: false,
    hint: 'Escolha acompanhamentos artesanais no cardápio.'
  },
  {
    id: 'cidadao_do_mundo',
    name: 'Cidadão do Mundo',
    description: 'Ajustou a região e vivenciou o clima e atmosfera da sua persona.',
    icon: '🌤️',
    category: 'exploracao',
    categoryLabel: 'Exploração',
    isSecret: false,
    hint: 'Personalize o clima e localização da persona no TalkHub.'
  },
  {
    id: 'voz_comunidade',
    name: 'Voz da Comunidade',
    description: 'Participou ativamente com mais de 5 mensagens na Mesa Comunitária.',
    icon: '💬',
    category: 'rara',
    categoryLabel: 'Rara',
    isSecret: false,
    hint: 'Troque várias ideias na Mesa Comunitária.'
  },
  // BADGES SECRETAS (Lore & Descobertas)
  {
    id: 'historia_esquecida',
    name: 'Uma História Esquecida',
    description: 'Você encontrou uma peça que não deveria estar ali. Um registro sutil sobre o passado do espaço.',
    icon: '🏛️',
    category: 'secreta',
    categoryLabel: 'Secreta',
    isSecret: true,
    hint: 'Uma história ainda não descoberta.'
  },
  {
    id: 'barista_segredo',
    name: 'Confidências do Barista',
    description: 'O Barista compartilhou detalhes sobre as origens do café e do espaço que poucos conhecem.',
    icon: '🗝️',
    category: 'secreta',
    categoryLabel: 'Secreta',
    isSecret: true,
    hint: 'Você ainda não encontrou esta história.'
  },
  {
    id: 'encontro_noturno',
    name: 'Ecos da Noite',
    description: 'Aproveitou o acolhimento do TalkHub durante o horário noturno com um ambiente tranquilo.',
    icon: '🌙',
    category: 'secreta',
    categoryLabel: 'Secreta',
    isSecret: true,
    hint: 'Uma história que acontece sob as luzes da noite.'
  }
];

const LOCAL_STORAGE_KEY = 'talkhub_user_badges';

export function getSavedBadges(): Record<string, BadgeState> {
  try {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    return saved ? JSON.parse(saved) : {};
  } catch (e) {
    console.error('Error loading badges from localStorage', e);
    return {};
  }
}

export function saveBadgesState(badges: Record<string, BadgeState>) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(badges));
  } catch (e) {
    console.error('Error saving badges to localStorage', e);
  }
}

/**
  Formats a badge definition with user unlock state, masking secret attributes if locked.
 */
export function getBadgeWithState(def: BadgeDefinition, savedState?: BadgeState): BadgeWithState {
  const isUnlocked = Boolean(savedState?.unlocked);
  const unlockedAt = savedState?.unlockedAt;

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
}

export function getAllBadgesWithState(): BadgeWithState[] {
  const saved = getSavedBadges();
  return INITIAL_BADGES.map(def => getBadgeWithState(def, saved[def.id]));
}
