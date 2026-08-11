export type Language = 'pt' | 'en' | 'es';

export interface Translations {
  // Navigation
  community: string;
  spaces: string;
  culture: string;
  profile: string;
  login: string;
  loginWithGoogle: string;
  logout: string;
  loggedInAs: string;

  menu: string;
  menuTitle: string;
  menuSubtitle: string;
  hotCoffees: string;
  hotCoffeesSubtitle: string;
  icedCoffees: string;
  icedCoffeesSubtitle: string;
  sidesAndPastries: string;
  sidesSubtitle: string;
  addToOrder: string;
  orderSelected: string;
  yourOrder: string;
  noItemsSelected: string;
  orderInPrivateChat: string;
  orderInCommunityTable: string;
  clearOrder: string;
  itemAddedToast: string;
  popularBadge: string;
  viewMenu: string;
  searchMenuPlaceholder: string;
  noSearchResults: string;

  // Home
  welcomeTitle1: string;
  welcomeTitle2: string;
  welcomeSubtitle: string;
  localWeather: string;
  selectRegion: string;
  loadingWeather: string;
  selectRegionPrompt: string;
  inspiration: string;
  quoteText: string;
  upcomingActivities: string;
  suggestIdea: string;
  ideaTitle: string;
  description: string;
  shareIdea: string;
  by: string;
  comments: string;
  noIdeasYet: string;
  bestIdeasNote: string;
  whatDoYouThink: string;
  ideaTag: string;
  startedBy: string;
  profileSuggestion: string;
  usePersonaName: string;
  weatherCondition: {
    sunny: string;
    cloudy: string;
    rainy: string;
    stormy: string;
    foggy: string;
    snowy: string;
    clear: string;
  };
  weatherAtmosphere: {
    rainy: string;
    sunny: string;
    stormy: string;
    cloudy: string;
    foggy: string;
    default: string;
  };
  seeAll: string;
  craftFair: string;
  centralSquare: string;
  potteryWorkshop: string;
  communityDinner: string;
  urbanGarden: string;
  neighborMessageNotification: string;

  // Espaços
  spacesTitle: string;
  spacesSubtitle: string;
  underMaintenance: string;
  botanicalStudio: string;
  botanicalStudioDesc: string;
  readingRoom: string;
  readingRoomDesc: string;
  closed: string;
  temporarily: string;
  latteHousePrivate: string;
  latteHousePrivateDesc: string;
  openNow: string;
  latteHouseGroup: string;
  latteHouseGroupDesc: string;
  live: string;
  nowAtCafe: string;

  // Chat
  communityTableTitle: string;
  privateChatTitle: string;
  peopleInRoom: string;
  personInRoom: string;
  enterRoom: string;
  joinPrompt: string;
  enterTable: string;
  leaveRoom: string;
  resetChat: string;
  initialGreeting: string;
  tableInstruction: string;
  baristaTyping: string;
  chatInputPlaceholder: string;
  communityInputPlaceholder: string;
  copyMessage: string;

  // Culture
  cultureTitle: string;
  cultureSubtitle: (country: string) => string;

  // Admin / World Config
  worldConfigTitle: string;
  worldConfigSubtitle: (country: string) => string;
  weatherControl: string;

  // Profile & Preferences
  yourProfileTitle: string;
  tabPersona: string;
  tabRealLanguage: string;
  profileSubtitle: string;
  languageSubtitle: string;
  nameLabel: string;
  namePlaceholder: string;
  genderLabel: string;
  genderPlaceholder: string;
  ageLabel: string;
  agePlaceholder: string;
  rpCountryLabel: string;
  livingCountryLabel: string;
  livingStateLabel: string;
  realNameLabel: string;
  realNamePlaceholder: string;
  realLanguageLabel: string;
  realCountryLabel: string;
  saveProfile: string;
  profileSavedToast: string;
  ideaSharedToast: string;

  // Badges
  tabBadges: string;
  badgesSubtitle: string;
  badgeUnlockedToastTitle: string;
  unlockedAtLabel: string;
  lockedBadgeTitle: string;
  lockedBadgeMsg: string;
  lockedSecretBadgeMsg: string;
  filterAll: string;
  filterUnlocked: string;
  filterLocked: string;

  // Footer
  copyright: string;
  privacyTerms: string;

  // Default Ideas
  defaultIdeas: {
    garden: { title: string; description: string };
    club: { title: string; description: string };
  };
}

export const translations: Record<Language, Translations> = {
  pt: {
    community: 'Comunidade',
    spaces: 'Espaços',
    culture: 'Cultura',
    profile: 'Perfil',
    login: 'Entrar',
    loginWithGoogle: 'Entrar com Google',
    logout: 'Sair',
    loggedInAs: 'Conectado como',

    menu: 'Cardápio',
    menuTitle: 'Cardápio Latte House',
    menuSubtitle: 'Cafés especiais, bebidas geladas artesanais e acompanhamentos fresquinhos. Monte seu pedido e converse com o barista!',
    hotCoffees: 'Cafés Quentes',
    hotCoffeesSubtitle: 'Para abraçar a alma e aquecer suas conversas',
    icedCoffees: 'Cafés Gelados',
    icedCoffeesSubtitle: 'Para refrescar os dias mais quentes com estilo',
    sidesAndPastries: 'Para Acompanhar',
    sidesSubtitle: 'Quitutes artesanais deliciosos saídos do forno',
    addToOrder: 'Adicionar ao Pedido',
    orderSelected: 'Selecionado',
    yourOrder: 'Seu Pedido no Café',
    noItemsSelected: 'Nenhum item selecionado ainda',
    orderInPrivateChat: 'Pedir no Chat Privado',
    orderInCommunityTable: 'Pedir na Mesa Comunitária',
    clearOrder: 'Limpar Pedido',
    itemAddedToast: '🛒 Item adicionado ao seu pedido!',
    popularBadge: 'Mais Pedido',
    viewMenu: 'Ver Cardápio',
    searchMenuPlaceholder: 'Buscar item no cardápio pelo nome...',
    noSearchResults: 'Nenhum item do cardápio encontrado para a sua busca.',

    welcomeTitle1: 'Olá,',
    welcomeTitle2: 'Bem-vindo.',
    welcomeSubtitle: 'Explore os acontecimentos do mundo do RP e conecte-se com a sua comunidade de forma orgânica e gentil.',
    localWeather: 'Clima Local',
    selectRegion: 'Selecione sua Região',
    loadingWeather: 'Carregando o clima...',
    selectRegionPrompt: 'Selecione um estado ou região',
    inspiration: 'Inspiração',
    quoteText: '"A natureza não se apressa, e ainda assim tudo é realizado."',
    upcomingActivities: 'Ideias',
    suggestIdea: 'Sugerir Ideia',
    ideaTitle: 'Título da Ideia',
    description: 'Descrição',
    shareIdea: 'Compartilhar Ideia',
    by: 'Por',
    comments: 'comentários',
    noIdeasYet: 'Nenhuma ideia compartilhada ainda. Seja o primeiro!',
    bestIdeasNote: 'As melhores ideias da comunidade podem ser implementadas pelo Barista!',
    whatDoYouThink: 'O que você acha dessa ideia? Comente aqui...',
    ideaTag: 'Ideia',
    startedBy: 'Iniciada por',
    profileSuggestion: 'Sugestão do seu Perfil:',
    usePersonaName: 'Usar nome da persona',
    weatherCondition: {
      sunny: 'Ensolarado',
      cloudy: 'Nublado',
      rainy: 'Chuvoso',
      stormy: 'Tempestade',
      foggy: 'Nevoeiro',
      snowy: 'Neve',
      clear: 'Céu Limpo'
    },
    weatherAtmosphere: {
      rainy: 'O som da chuva pode ser ouvido do lado de fora da Latte House enquanto algumas pessoas procuram abrigo.',
      sunny: 'A luz do sol entra pelas janelas da Latte House e ilumina as mesas próximas.',
      stormy: 'Relâmpagos iluminam o céu ocasionalmente enquanto a chuva forte bate contra as janelas.',
      cloudy: 'O dia está nublado lá fora, deixando o interior da cafeteria ainda mais aconchegante e convidativo.',
      foggy: 'Uma neblina espessa cobre a rua lá fora, criando uma atmosfera de mistério em contraste com o calor do café.',
      default: 'O ambiente da Latte House está tranquilo e perfumado com o aroma de café recém-moído.'
    },
    seeAll: 'Ver Tudo',
    craftFair: 'Feira de Artesanato Local',
    centralSquare: 'Praça Central • 10:00 - 18:00',
    potteryWorkshop: 'Workshop de Cerâmica',
    communityDinner: 'Jantar Comunitário',
    urbanGarden: 'Horta Urbana • 19:30',
    neighborMessageNotification: 'Você tem 2 novas mensagens dos seus vizinhos no Espaço Criativo.',

    spacesTitle: 'Espaços',
    spacesSubtitle: 'Descubra locais tranquilos e inspiradores para trabalhar, ler ou simplesmente relaxar.',
    underMaintenance: 'Em manutenção',
    botanicalStudio: 'Estúdio Botânico',
    botanicalStudioDesc: 'Luz natural, plantas e silêncio. Ideal para foco profundo.',
    readingRoom: 'Sala de Leitura Pública',
    readingRoomDesc: 'Acervo colaborativo e poltronas confortáveis.',
    closed: 'Fechado',
    temporarily: 'Temporariamente',
    latteHousePrivate: 'Latte House (Privado)',
    latteHousePrivateDesc: 'Converse a sós com nosso barista e peça o seu café.',
    openNow: 'Aberto agora',
    latteHouseGroup: 'Latte House (Grupo)',
    latteHouseGroupDesc: 'Sente-se à mesa com outros clientes. Máx 20 pessoas.',
    live: 'Ao vivo',
    nowAtCafe: 'Agora no café',

    communityTableTitle: 'Mesa Comunitária',
    privateChatTitle: 'Chat Privado: Latte House',
    peopleInRoom: 'pessoas na sala',
    personInRoom: 'pessoa na sala',
    enterRoom: 'Entrar na Sala',
    joinPrompt: 'Identifique-se para entrar na mesa comunitária do café.',
    enterTable: 'Entrar na Mesa',
    leaveRoom: 'Sair da Sala',
    resetChat: 'Reiniciar Chat',
    initialGreeting: 'Olá! Bem-vindo ao Latte House. O que vai querer pedir hoje?',
    tableInstruction: 'Você entrou na mesa comunitária. Para falar com o barista, mencione "barista" na mensagem.',
    baristaTyping: 'Barista está escrevendo...',
    chatInputPlaceholder: 'Digite sua mensagem...',
    communityInputPlaceholder: 'Diga algo para a mesa ou mencione "barista"...',
    copyMessage: 'Copiar mensagem',

    cultureTitle: 'Cultura',
    cultureSubtitle: (country: string) => `Descubra a rica diversidade cultural das regiões de ${country}.`,

    worldConfigTitle: 'Configuração do Mundo',
    worldConfigSubtitle: (country: string) => `Controle o clima de cada região de ${country}. Essa configuração sobrepõe o clima real e é enviada como contexto para os bots e ambientes da plataforma.`,
    weatherControl: 'Controle Climático (RP)',

    yourProfileTitle: 'Seu Perfil & Preferências',
    tabPersona: 'Persona (RP)',
    tabRealLanguage: 'País & Idioma Real',
    profileSubtitle: 'Configure sua persona para o RP. Essas informações são usadas para que os bots saibam quem você é e interajam de forma mais natural e personalizada.',
    languageSubtitle: 'Escolha o seu idioma real de preferência para navegar pela interface do TalkHub.',
    nameLabel: 'Nome / Apelido',
    namePlaceholder: 'Seu nome ou apelido na persona',
    genderLabel: 'Gênero (Como quer ser tratado)',
    genderPlaceholder: 'Ex: Masculino, Feminino, Neutro...',
    ageLabel: 'Idade',
    agePlaceholder: 'Sua idade em anos',
    rpCountryLabel: 'País de Origem da Persona (RP)',
    livingCountryLabel: 'País que vive a Persona',
    livingStateLabel: 'Estado/Região que vive a Persona',
    realNameLabel: 'Nome Real (Opcional)',
    realNamePlaceholder: 'Seu nome real para identificação',
    realLanguageLabel: 'Idioma da Interface (Site)',
    realCountryLabel: 'Seu País Real',
    saveProfile: 'Salvar Configurações',
    profileSavedToast: '✅ Configurações salvas com sucesso!',
    ideaSharedToast: '💡 Ideia compartilhada com a comunidade!',

    tabBadges: 'Badges & Conquistas',
    badgesSubtitle: 'Suas conquistas, explorações e memórias registradas ao longo da sua jornada no TalkHub.',
    badgeUnlockedToastTitle: 'Nova Badge Desbloqueada!',
    unlockedAtLabel: 'Desbloqueada em',
    lockedBadgeTitle: 'Conquista Ainda Não Desbloqueada',
    lockedBadgeMsg: 'Esta conquista pode ser desbloqueada realizando interações e explorações pelo universo do TalkHub.',
    lockedSecretBadgeMsg: 'Uma história ainda não descoberta. Continue explorando os espaços e conversas naturalmente para revelá-la.',
    filterAll: 'Todas',
    filterUnlocked: 'Desbloqueadas',
    filterLocked: 'Bloqueadas',

    copyright: '© 2026 TalkHub',
    privacyTerms: 'Privacidade & Termos',
    defaultIdeas: {
      garden: {
        title: 'Horta Comunitária Suspensa',
        description: 'Que tal transformarmos o muro lateral em uma horta vertical de temperos?'
      },
      club: {
        title: 'Clube do Livro Mensal',
        description: 'Poderíamos escolher um livro por mês para debater aqui no café.'
      }
    }
  },
  en: {
    community: 'Community',
    spaces: 'Spaces',
    culture: 'Culture',
    profile: 'Profile',
    login: 'Login',
    loginWithGoogle: 'Sign in with Google',
    logout: 'Logout',
    loggedInAs: 'Logged in as',

    menu: 'Menu',
    menuTitle: 'Latte House Menu',
    menuSubtitle: 'Specialty coffees, handcrafted iced drinks, and freshly baked sides. Build your order and chat with the barista!',
    hotCoffees: 'Hot Coffees',
    hotCoffeesSubtitle: 'To warm your soul and elevate your conversations',
    icedCoffees: 'Iced Coffees',
    icedCoffeesSubtitle: 'To refresh warmer days with handcrafted style',
    sidesAndPastries: 'Sides & Pastries',
    sidesSubtitle: 'Delicious artisan treats fresh from the oven',
    addToOrder: 'Add to Order',
    orderSelected: 'Selected',
    yourOrder: 'Your Order at the Cafe',
    noItemsSelected: 'No items selected yet',
    orderInPrivateChat: 'Order in Private Chat',
    orderInCommunityTable: 'Order at Community Table',
    clearOrder: 'Clear Order',
    itemAddedToast: '🛒 Item added to your order!',
    popularBadge: 'Most Popular',
    viewMenu: 'View Menu',
    searchMenuPlaceholder: 'Search menu item by name...',
    noSearchResults: 'No menu items found matching your search.',

    welcomeTitle1: 'Hello,',
    welcomeTitle2: 'Welcome.',
    welcomeSubtitle: 'Explore the events of the RP world and connect with your community in an organic and gentle way.',
    localWeather: 'Local Weather',
    selectRegion: 'Select your Region',
    loadingWeather: 'Loading weather...',
    selectRegionPrompt: 'Select a state or region',
    inspiration: 'Inspiration',
    quoteText: '"Nature does not hurry, yet everything is accomplished."',
    upcomingActivities: 'Ideas',
    suggestIdea: 'Suggest Idea',
    ideaTitle: 'Idea Title',
    description: 'Description',
    shareIdea: 'Share Idea',
    by: 'By',
    comments: 'comments',
    noIdeasYet: 'No ideas shared yet. Be the first!',
    bestIdeasNote: 'The best community ideas can be implemented by the Barista!',
    whatDoYouThink: 'What do you think of this idea? Comment here...',
    ideaTag: 'Idea',
    startedBy: 'Started by',
    profileSuggestion: 'Profile Suggestion:',
    usePersonaName: 'Use persona name',
    weatherCondition: {
      sunny: 'Sunny',
      cloudy: 'Cloudy',
      rainy: 'Rainy',
      stormy: 'Stormy',
      foggy: 'Foggy',
      snowy: 'Snowy',
      clear: 'Clear Sky'
    },
    weatherAtmosphere: {
      rainy: 'The sound of rain can be heard outside Latte House while some people seek shelter.',
      sunny: 'Sunlight streams through the windows of Latte House, illuminating the nearby tables.',
      stormy: 'Lightning occasionally lights up the sky as heavy rain beats against the windows.',
      cloudy: 'The day is cloudy outside, making the cafe interior even cozier and more inviting.',
      foggy: 'A thick fog covers the street outside, creating a mysterious atmosphere in contrast to the warmth of the coffee.',
      default: 'The atmosphere at Latte House is peaceful and scented with the aroma of freshly ground coffee.'
    },
    seeAll: 'See All',
    craftFair: 'Local Craft Fair',
    centralSquare: 'Central Square • 10:00 - 18:00',
    potteryWorkshop: 'Pottery Workshop',
    communityDinner: 'Community Dinner',
    urbanGarden: 'Urban Garden • 19:30',
    neighborMessageNotification: 'You have 2 new messages from your neighbors in the Creative Space.',

    spacesTitle: 'Spaces',
    spacesSubtitle: 'Discover quiet and inspiring places to work, read, or simply relax.',
    underMaintenance: 'Under maintenance',
    botanicalStudio: 'Botanical Studio',
    botanicalStudioDesc: 'Natural light, plants, and silence. Ideal for deep focus.',
    readingRoom: 'Public Reading Room',
    readingRoomDesc: 'Collaborative collection and cozy armchairs.',
    closed: 'Closed',
    temporarily: 'Temporarily',
    latteHousePrivate: 'Latte House (Private)',
    latteHousePrivateDesc: 'Chat one-on-one with our barista and order your coffee.',
    openNow: 'Open now',
    latteHouseGroup: 'Latte House (Group)',
    latteHouseGroupDesc: 'Sit at the table with other customers. Max 20 people.',
    live: 'Live',
    nowAtCafe: 'Now at the cafe',

    communityTableTitle: 'Community Table',
    privateChatTitle: 'Private Chat: Latte House',
    peopleInRoom: 'people in the room',
    personInRoom: 'person in the room',
    enterRoom: 'Join Room',
    joinPrompt: 'Identify yourself to join the coffee community table.',
    enterTable: 'Enter Table',
    leaveRoom: 'Leave Room',
    resetChat: 'Reset Chat',
    initialGreeting: 'Hello! Welcome to Latte House. What would you like to order today?',
    tableInstruction: 'You joined the community table. To speak with the barista, mention "barista" in your message.',
    baristaTyping: 'Barista is typing...',
    chatInputPlaceholder: 'Type your message...',
    communityInputPlaceholder: 'Say something to the table or mention "barista"...',
    copyMessage: 'Copy message',

    cultureTitle: 'Culture',
    cultureSubtitle: (country: string) => `Discover the rich cultural diversity of regions in ${country}.`,

    worldConfigTitle: 'World Settings',
    worldConfigSubtitle: (country: string) => `Control the weather for each region of ${country}. This setting overrides real weather and is sent as context to bots.`,
    weatherControl: 'Weather Control (RP)',

    yourProfileTitle: 'Your Profile & Preferences',
    tabPersona: 'Persona (RP)',
    tabRealLanguage: 'Real Country & Language',
    profileSubtitle: 'Set up your persona for RP. This information helps bots know who you are and interact naturally.',
    languageSubtitle: 'Choose your preferred real-world language to navigate the TalkHub interface.',
    nameLabel: 'Name / Nickname',
    namePlaceholder: 'Your persona name or nickname',
    genderLabel: 'Gender (Pronouns)',
    genderPlaceholder: 'E.g., Male, Female, Non-binary...',
    ageLabel: 'Age',
    agePlaceholder: 'Your age in years',
    rpCountryLabel: 'Persona Country of Origin (RP)',
    livingCountryLabel: 'Persona Country of Residence',
    livingStateLabel: 'Persona State/Region of Residence',
    realNameLabel: 'Real Name (Optional)',
    realNamePlaceholder: 'Your real name for identification',
    realLanguageLabel: 'Interface Language (Website)',
    realCountryLabel: 'Your Real Country',
    saveProfile: 'Save Settings',
    profileSavedToast: '✅ Settings saved successfully!',
    ideaSharedToast: '💡 Idea shared with the community!',

    tabBadges: 'Badges & Achievements',
    badgesSubtitle: 'Your achievements, discoveries, and memories recorded throughout your journey in TalkHub.',
    badgeUnlockedToastTitle: 'New Badge Unlocked!',
    unlockedAtLabel: 'Unlocked on',
    lockedBadgeTitle: 'Achievement Not Yet Unlocked',
    lockedBadgeMsg: 'This achievement can be unlocked by exploring and interacting throughout the TalkHub universe.',
    lockedSecretBadgeMsg: 'A story not yet discovered. Continue exploring spaces and conversations naturally to reveal it.',
    filterAll: 'All',
    filterUnlocked: 'Unlocked',
    filterLocked: 'Locked',

    copyright: '© 2026 TalkHub',
    privacyTerms: 'Privacy & Terms',
    defaultIdeas: {
      garden: {
        title: 'Suspended Community Garden',
        description: 'How about we transform the side wall into a vertical spice garden?'
      },
      club: {
        title: 'Monthly Book Club',
        description: 'We could choose one book per month to discuss here at the cafe.'
      }
    }
  },
  es: {
    community: 'Comunidad',
    spaces: 'Espacios',
    culture: 'Cultura',
    profile: 'Perfil',
    login: 'Iniciar sesión',
    loginWithGoogle: 'Entrar con Google',
    logout: 'Cerrar sesión',
    loggedInAs: 'Conectado como',

    menu: 'Menú',
    menuTitle: 'Menú Latte House',
    menuSubtitle: 'Cafés de especialidad, bebidas heladas artesanales y acompañamientos recién horneados. ¡Arma tu pedido y habla con el barista!',
    hotCoffees: 'Cafés Calientes',
    hotCoffeesSubtitle: 'Para reconfortar el alma y calentar tus conversaciones',
    icedCoffees: 'Cafés Helados',
    icedCoffeesSubtitle: 'Para refrescar los días calurosos con estilo artesanal',
    sidesAndPastries: 'Para Acompañar',
    sidesSubtitle: 'Delicias artesanales recién salidas del horno',
    addToOrder: 'Añadir al Pedido',
    orderSelected: 'Seleccionado',
    yourOrder: 'Tu Pedido en el Café',
    noItemsSelected: 'Aún no has seleccionado ningún producto',
    orderInPrivateChat: 'Pedir en Chat Privado',
    orderInCommunityTable: 'Pedir en Mesa Comunitaria',
    clearOrder: 'Limpiar Pedido',
    itemAddedToast: '🛒 ¡Producto añadido a tu pedido!',
    popularBadge: 'Más Pedido',
    viewMenu: 'Ver Menú',
    searchMenuPlaceholder: 'Buscar producto en el menú por nombre...',
    noSearchResults: 'No se encontraron productos en el menú para tu búsqueda.',

    welcomeTitle1: 'Hola,',
    welcomeTitle2: 'Bienvenido.',
    welcomeSubtitle: 'Explora los acontecimientos del mundo del RP y conéctate con tu comunidad de forma orgánica y amable.',
    localWeather: 'Clima Local',
    selectRegion: 'Selecciona tu Región',
    loadingWeather: 'Cargando el clima...',
    selectRegionPrompt: 'Selecciona un estado o región',
    inspiration: 'Inspiración',
    quoteText: '"La naturaleza no se apresura, y sin embargo todo se realiza."',
    upcomingActivities: 'Ideas',
    suggestIdea: 'Sugerir Idea',
    ideaTitle: 'Título de la Idea',
    description: 'Descripción',
    shareIdea: 'Compartir Idea',
    by: 'Por',
    comments: 'comentarios',
    noIdeasYet: '¡Ninguna idea compartida aún. Sé o primero!',
    bestIdeasNote: '¡Las mejores ideas de la comunidad pueden ser implementadas por el Barista!',
    whatDoYouThink: '¿Qué te parece esta idea? Comenta aquí...',
    ideaTag: 'Idea',
    startedBy: 'Iniciada por',
    profileSuggestion: 'Sugerencia de tu Perfil:',
    usePersonaName: 'Usar nombre de la persona',
    weatherCondition: {
      sunny: 'Soleado',
      cloudy: 'Nublado',
      rainy: 'Lluvioso',
      stormy: 'Tormenta',
      foggy: 'Niebla',
      snowy: 'Nieve',
      clear: 'Cielo Despejado'
    },
    weatherAtmosphere: {
      rainy: 'El sonido de la lluvia se puede escuchar fuera de Latte House mientras algunas personas buscan refugio.',
      sunny: 'La luz del sol entra por las ventanas de Latte House e ilumina las mesas cercanas.',
      stormy: 'Los relámpagos iluminan el cielo ocasionalmente mientras la lluvia fuerte golpea las ventanas.',
      cloudy: 'El día está nublado afuera, lo que hace que el interior de la cafetería sea aún más acogedor e invitante.',
      foggy: 'Una niebla espesa cubre la calle afuera, creando una atmósfera de misterio en contraste con el calor del café.',
      default: 'El ambiente de Latte House es tranquilo y perfumado con el aroma de café recién molido.'
    },
    seeAll: 'Ver Todo',
    craftFair: 'Feria de Artesanía Local',
    centralSquare: 'Plaza Central • 10:00 - 18:00',
    potteryWorkshop: 'Taller de Cerámica',
    communityDinner: 'Cena Comunitaria',
    urbanGarden: 'Huerto Urbano • 19:30',
    neighborMessageNotification: 'Tienes 2 mensajes nuevos de tus vecinos en el Espacio Creativo.',

    spacesTitle: 'Espacios',
    spacesSubtitle: 'Descubre lugares tranquilos e inspiradores para trabajar, leer o simplemente relajarte.',
    underMaintenance: 'En mantenimiento',
    botanicalStudio: 'Estudio Botánico',
    botanicalStudioDesc: 'Luz natural, plantas y silencio. Ideal para un enfoque profundo.',
    readingRoom: 'Sala de Lectura Pública',
    readingRoomDesc: 'Colección colaborativa y cómodos sillones.',
    closed: 'Cerrado',
    temporarily: 'Temporalmente',
    latteHousePrivate: 'Latte House (Privado)',
    latteHousePrivateDesc: 'Chatea a solas con nuestro barista y pide tu café.',
    openNow: 'Abierto ahora',
    latteHouseGroup: 'Latte House (Grupo)',
    latteHouseGroupDesc: 'Siéntate a la mesa con otros clientes. Máx 20 personas.',
    live: 'En vivo',
    nowAtCafe: 'Ahora en el café',

    communityTableTitle: 'Mesa Comunitaria',
    privateChatTitle: 'Chat Privado: Latte House',
    peopleInRoom: 'personas en la sala',
    personInRoom: 'persona en la sala',
    enterRoom: 'Entrar en la Sala',
    joinPrompt: 'Identifícate para entrar a la mesa comunitaria del café.',
    enterTable: 'Entrar a la Mesa',
    leaveRoom: 'Salir de la Sala',
    resetChat: 'Reiniciar Chat',
    initialGreeting: '¡Hola! Bienvenido a Latte House. ¿Qué te gustaría pedir hoy?',
    tableInstruction: 'Te has unido a la mesa comunitaria. Para hablar con el barista, menciona "barista" en tu mensaje.',
    baristaTyping: 'El barista está escribiendo...',
    chatInputPlaceholder: 'Escribe tu mensaje...',
    communityInputPlaceholder: 'Di algo a la mesa o menciona "barista"...',
    copyMessage: 'Copiar mensaje',

    cultureTitle: 'Cultura',
    cultureSubtitle: (country: string) => `Descubre la rica diversidad cultural de las regiones de ${country}.`,

    worldConfigTitle: 'Configuración del Mundo',
    worldConfigSubtitle: (country: string) => `Controla el clima de cada región de ${country}. Esta configuración superpone el clima real y se envía como contexto para los bots.`,
    weatherControl: 'Control Climático (RP)',

    yourProfileTitle: 'Tu Perfil y Preferencias',
    tabPersona: 'Persona (RP)',
    tabRealLanguage: 'País e Idioma Real',
    profileSubtitle: 'Configura tu persona para el RP. Esta información la usan los bots para saber quién eres e interactuar naturalmente.',
    languageSubtitle: 'Elige tu idioma real de preferencia para navegar por la interfaz de TalkHub.',
    nameLabel: 'Nombre / Apodo',
    namePlaceholder: 'Tu nombre o apodo para la persona',
    genderLabel: 'Género',
    genderPlaceholder: 'Ej: Masculino, Femenino, Neutro...',
    ageLabel: 'Edad',
    agePlaceholder: 'Tu edad en años',
    rpCountryLabel: 'País de Origen de la Persona (RP)',
    livingCountryLabel: 'País donde vive la Persona',
    livingStateLabel: 'Estado/Región donde vive la Persona',
    realNameLabel: 'Nombre Real (Opcional)',
    realNamePlaceholder: 'Tu nombre real para identificación',
    realLanguageLabel: 'Idioma de la Interfaz (Sitio)',
    realCountryLabel: 'Tu País Real',
    saveProfile: 'Guardar Configuración',
    profileSavedToast: '¡✅ Configuración guardada con éxito!',
    ideaSharedToast: '¡💡 Idea compartida con la comunidad!',

    tabBadges: 'Insignias y Logros',
    badgesSubtitle: 'Tus logros, descubrimientos y recuerdos registrados a lo largo de tu viaje en TalkHub.',
    badgeUnlockedToastTitle: '¡Nueva Insignia Desbloqueada!',
    unlockedAtLabel: 'Desbloqueada el',
    lockedBadgeTitle: 'Logro Aún No Desbloqueado',
    lockedBadgeMsg: 'Este logro se puede desbloquear realizando interacciones y explorando el universo de TalkHub.',
    lockedSecretBadgeMsg: 'Una historia aún no descubierta. Continúa explorando los espacios y conversaciones naturalmente para revelarla.',
    filterAll: 'Todas',
    filterUnlocked: 'Desbloqueadas',
    filterLocked: 'Bloqueadas',

    copyright: '© 2026 TalkHub',
    privacyTerms: 'Privacidad & Términos',
    defaultIdeas: {
      garden: {
        title: 'Huerto Comunitario Suspendido',
        description: '¿Qué tal si transformamos el muro lateral en un huerto vertical de especias?'
      },
      club: {
        title: 'Club de Lectura Mensual',
        description: 'Podríamos elegir un libro por mes para debatir aquí en el café.'
      }
    }
  }
};
