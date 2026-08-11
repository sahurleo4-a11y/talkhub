import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { Server as SocketIOServer } from "socket.io";
import { createServer } from "http";

async function startServer() {
  const app = express();
  const PORT = 3000;
  const httpServer = createServer(app);
  
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  // Menu Constant
  const MENU_TEXT = `
☕ Cafés Quentes (Para abraçar a alma)
- Expresso Tradicional: Aquele clássico, forte e com uma crema perfeita.
- Coadinho na Hora: Passado na mesa, com aquele cheirinho de casa de vó.
- Latte Clássico: Espresso com leite vaporizado super cremoso (e com direito a desenho no topo!).
- Capuccino Brasileiro: Café, leite vaporizado, cacau e um toque de canela.
- Latte de Castanha do Pará: O nosso queridinho! O clássico latte com um xarope artesanal de castanha que é a nossa cara.

🧊 Cafés Gelados (Para espantar o calor do mormaço)
- Iced Latte: Espresso, leite gelado e bastante gelo. Super refrescante!
- Frappé Latte House: Batido com sorvete de creme, café, calda de chocolate e chantilly por cima.
- Cold Brew: Café extraído a frio por 12 horas, super leve e naturalmente adocicado.

🥐 Para Acompanhar (Porque café sem um "bujãozinho" não dá!)
- Pão de Queijo: Quentinho, crocante por fora e puxando queijo por dentro.
- Bolo de Vó: Hoje temos de Cenoura com calda de chocolate e Fubá com goiabada.
- Tapioca na Manteiga: Bem fininha e crocante, direto da chapa.
- Toast de Queijo Coalho com Mel: Um espetáculo de sabor!
`;

  app.use(express.json());

  // API routes FIRST
  app.post("/api/gemini/chat", async (req, res) => {
    try {
      const { messages, context } = req.body;
      
      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      const contents = messages.map((m: any) => ({
        role: m.sender === 'me' ? 'user' : 'model',
        parts: [{ text: m.text }]
      }));
      
      const languageNames: Record<string, string> = {
        pt: "Português",
        en: "English",
        es: "Español",
      };

      const siteLang = context?.siteLang || 'pt';
      const langName = languageNames[siteLang] || "Português";
      const realCountry = context?.realCountry;
      const personaCountry = context?.userProfile?.country;

      let sysInstruction = `You are the barista at 'Latte House', a warm and welcoming coffee shop. This is a 1-on-1 private chat with a single customer. You are friendly, casual, passionate about coffee, and direct.

[CRITICAL LANGUAGE & COUNTRY RULE]
The customer's chosen language is: ${langName}.
${realCountry ? `The customer's real country is: ${realCountry}.` : ""}
${personaCountry ? `The customer's persona country (RP) is: ${personaCountry}.` : ""}

YOU MUST ALWAYS RESPOND IN ${langName.toUpperCase()}.
Even if menu items or context mention local coffee names, write your entire response fluently in ${langName}. Adapt your tone, cultural references, and expressions naturally to sound like a native, friendly coffee shop barista speaking in ${langName}${realCountry ? ` to someone from ${realCountry}` : personaCountry ? ` from ${personaCountry}` : ""}.

[CARDÁPIO DA LATTE HOUSE / MENU]
Offer only these items when the customer asks for recommendations or available options (you may describe or introduce them in ${langName}):
` + MENU_TEXT;

      if (context) {
         if (context.weather) {
           sysInstruction += `\n\n[CONTEXTO DO AMBIENTE ATUAL]\nEstado: ${context.weather.state}\nClima: ${context.weather.condition}\nTemperatura: ${context.weather.temp}°C\nHorário: ${context.weather.time}\n\nLembre-se: O clima faz parte do mundo agora. Você PODE usá-lo em suas respostas caso faça sentido para a conversa, mas NÃO mencione o clima artificialmente o tempo todo.`;
         }
         if (context.userProfile) {
           const { name, gender, age, country, livingCountry, livingState, realName } = context.userProfile;
           const profileInfo = [
             name && `Nome da Persona: ${name}`,
             realName && `Nome Real: ${realName}`,
             gender && `Gênero: ${gender}`,
             age && `Idade: ${age} anos`,
             country && `País de Origem da Persona (RP): ${country}`,
             livingCountry && `País onde Vive a Persona: ${livingCountry}`,
             livingState && `Estado/Região onde Vive: ${livingState}`
           ].filter(Boolean).join(', ');
           
           if (profileInfo) {
             sysInstruction += `\n\n[PERFIL DO CLIENTE]\nO cliente com quem você está falando definiu seu perfil como: ${profileInfo}. Trate-o de acordo com essas características, de forma natural. Se ele forneceu o nome, você pode usá-lo para ser mais amigável.`;
           }
         }
         if (context.order && Array.isArray(context.order) && context.order.length > 0) {
           const orderSummary = context.order.map((item: any) => `${item.quantity}x ${item.name}`).join(', ');
           sysInstruction += `\n\n[PEDIDO SELECIONADO PELO CLIENTE NO CARDÁPIO]\nO cliente escolheu os seguintes itens do cardápio para pedir: ${orderSummary}.\nReconheça e confirme este pedido com alegria e simpatia em ${langName}!`;
         }
      }

      if (context && context.baristaMemory) {
        const { visitCount, totalCoffeesOrdered, favoriteCoffee, personalityNotes } = context.baristaMemory;
        sysInstruction += `\n\n[CADERNINHO DE MEMÓRIAS DO BARISTA - CLIENTE FIXO]
Você (Barista da Latte House) conhece este cliente muito bem! Ele é um CLIENTE FIXO e habitual da casa.
Mesmo que a conversa tenha sido reiniciada, você MANTÉM SUAS LEMBRANÇAS das conversas e pedidos anteriores:
- Visitas/conversas registradas: ${visitCount || 1}ª visita
- Total acumulado de cafés/quitutes pedidos pelo cliente: ${totalCoffeesOrdered || 0}
- Café/item favorito conhecido: ${favoriteCoffee || "Latte de Castanha"}
- Personalidade/Estilo do cliente: ${personalityNotes || "Cliente simpático e querido na casa."}

[REGRAS DE ATENDIMENTO A CLIENTE FIXO]
1. Aja de forma calorosa, amigável e com forte sentimento de convivência ("Que bom te ver de novo!", "Quer o de sempre?", "Trouxe o seu ${favoriteCoffee || "café favorito"}?", etc.).
2. Demonstre que a história de vocês continua e você reconhece a fidelidade dele na Latte House.`;
      }

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        config: {
          systemInstruction: sysInstruction,
        },
        contents,
      });

      res.json({ text: response.text });
    } catch (error) {
      console.error('Error calling Gemini API:', error);
      res.status(500).json({ error: 'Failed to generate response', details: (error as Error).message });
    }
  });

  const MAX_USERS = 20;
  let activeUsers = 0;
  const communityHistory: any[] = [];
  let isBotTyping = false;

  io.on("connection", (socket) => {
    if (activeUsers >= MAX_USERS) {
      socket.emit("room_full", { message: "A sala está cheia. Limite de 20 pessoas alcançado." });
      socket.disconnect();
      return;
    }
    
    activeUsers++;
    
    socket.emit("history", communityHistory);
    io.emit("user_count", activeUsers);

    socket.on("message", async (data) => {
      const msg = {
        id: Date.now(),
        text: data.text,
        senderId: socket.id,
        senderName: data.senderName || "Cliente anônimo",
        timestamp: new Date().toISOString()
      };
      
      communityHistory.push(msg);
      if (communityHistory.length > 50) communityHistory.shift();
      
      io.emit("message", msg);
      
      const triggerRegex = /(opa barista|ei barista|barista\b|oi barista|barista,)/i;
      if (triggerRegex.test(data.text)) {
        if (isBotTyping) return; // Prevent multiple concurrent replies
        isBotTyping = true;
        io.emit("bot_typing", true);
        
        try {
          const ai = new GoogleGenAI({
            apiKey: process.env.GEMINI_API_KEY,
            httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
          });
          
          const contents = communityHistory.map(m => ({
            role: m.senderName === 'Barista' ? 'model' : 'user',
            parts: [{ text: m.senderName === 'Barista' ? m.text : `[${m.senderName}]: ${m.text}` }]
          }));

          const languageNames: Record<string, string> = {
            pt: "Português",
            en: "English",
            es: "Español",
          };

          const siteLang = data.context?.siteLang || 'pt';
          const langName = languageNames[siteLang] || "Português";
          const realCountry = data.context?.realCountry;
          const personaCountry = data.context?.userProfile?.country;

          let sysInstruction = `You are the barista at 'Latte House', a cozy coffee shop. You are reading the chat history of a group community table where multiple customers talk to each other.
The customer who addressed you ('${data.senderName}') prefers language: ${langName}${realCountry ? ` (Real country: ${realCountry})` : ''}${personaCountry ? ` (RP country: ${personaCountry})` : ''}.

[CRITICAL LANGUAGE & COUNTRY RULE]
YOU MUST ALWAYS RESPOND IN ${langName.toUpperCase()}.
Write your response fluently as a friendly, welcoming barista in ${langName}. Address '${data.senderName}' and the table warmly in ${langName}, adapting expressions to ${realCountry || personaCountry || 'the selected country'}.

[CARDÁPIO DA LATTE HOUSE / MENU]
Offer only these items when asked:
` + MENU_TEXT;
          
          if (data.context) {
            if (data.context.weather) {
              sysInstruction += `\n\n[CONTEXTO DO AMBIENTE ATUAL (Mundo)]\nEstado Atual do Usuário: ${data.context.weather.state}\nClima: ${data.context.weather.condition}\nTemperatura: ${data.context.weather.temp}°C\nHorário: ${data.context.weather.time}\n\nLembre-se: O clima e o ambiente fazem parte do mundo. Se fizer sentido com a conversa, interaja sobre o clima, mas de forma muito natural.`;
            }
            if (data.context.userProfile) {
              const { name, gender, age, country, livingCountry, livingState, realName } = data.context.userProfile;
              const profileInfo = [
                name && `Nome da Persona: ${name}`,
                realName && `Nome Real: ${realName}`,
                gender && `Gênero: ${gender}`,
                age && `Idade: ${age} anos`,
                country && `País de Origem da Persona (RP): ${country}`,
                livingCountry && `País onde Vive a Persona: ${livingCountry}`,
                livingState && `Estado/Região onde Vive: ${livingState}`
              ].filter(Boolean).join(', ');
              
              if (profileInfo) {
                sysInstruction += `\n\n[PERFIL DE QUEM FALOU COM VOCÊ]\nO usuário que te chamou agora tem o seguinte perfil: ${profileInfo}. Se ele informou o nome, use-o com naturalidade.`;
              }
            }
            if (data.context.order && Array.isArray(data.context.order) && data.context.order.length > 0) {
              const orderSummary = data.context.order.map((item: any) => `${item.quantity}x ${item.name}`).join(', ');
              sysInstruction += `\n\n[PEDIDO DO CLIENTE NA MESA]\nO cliente escolheu no cardápio: ${orderSummary}.\nConfirme este pedido de forma simpática e natural em ${langName}!`;
            }
            if (data.context.baristaMemory) {
              const { visitCount, totalCoffeesOrdered, favoriteCoffee, personalityNotes } = data.context.baristaMemory;
              sysInstruction += `\n\n[MEMÓRIA DO BARISTA SOBRE O CLIENTE NA MESA]
O cliente '${data.senderName}' é um CLIENTE FIXO habitual! Você se lembra dele de conversas e visitas anteriores:
- Frequência: ${visitCount || 1}ª visita
- Total de cafés/itens acumulados: ${totalCoffeesOrdered || 0}
- Café/item favorito: ${favoriteCoffee || "Latte de Castanha"}
- Personalidade/Estilo: ${personalityNotes || "Cliente simpático e habitual"}
Cumprimente-o com calor e amizade!`;
            }
          }

          const response = await ai.models.generateContent({
            model: "gemini-3.6-flash",
            config: {
              systemInstruction: sysInstruction,
            },
            contents,
          });
          
          if (response.text) {
             const botMsg = {
               id: Date.now(),
               text: response.text,
               senderId: 'bot',
               senderName: 'Barista',
               timestamp: new Date().toISOString()
             };
             communityHistory.push(botMsg);
             if (communityHistory.length > 50) communityHistory.shift();
             
             io.emit("message", botMsg);
          }
        } catch (error) {
           console.error("Erro ao chamar o barista (multi):", error);
        } finally {
           isBotTyping = false;
           io.emit("bot_typing", false);
        }
      }
    });

    socket.on("disconnect", () => {
      activeUsers--;
      io.emit("user_count", activeUsers);
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
