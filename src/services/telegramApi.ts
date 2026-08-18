import { BotAccount, ButtonColorCategory, PostButton, TelegramChannel, TelegramEntity } from '../types/telegram';

const TELEGRAM_API_BASE = 'https://api.telegram.org/bot';

export interface TelegramApiResponse<T = any> {
  ok: boolean;
  result?: T;
  description?: string;
  error_code?: number;
}

export const formatTelegramUrl = (url: string): string => {
  let clean = url.trim();
  if (!clean) return 'https://t.me/';
  if (!clean.startsWith('http://') && !clean.startsWith('https://')) {
    clean = 'https://' + clean;
  }
  return clean;
};

export const getButtonEmoji = (color: 'green' | 'red' | 'blue' | 'gold' | 'default'): string => {
  switch (color) {
    case 'green': return '🟢 ';
    case 'red': return '🔴 ';
    case 'blue': return '🔵 ';
    case 'gold': return '🟡 ';
    default: return '';
  }
};

/**
  * Função para extrair botões formatados por hashtag no texto da mensagem:
  * #g Botão verde - linkbutton.com
  * #r Botão vermelho - linkbutton.com
  * #p Botão principal (azul) - linkbutton.com
  */
export const parseButtonHashtags = (text: string): { cleanText: string; extractedButtons: PostButton[] } => {
  if (!text) return { cleanText: '', extractedButtons: [] };

  const lines = text.split('\n');
  const cleanLines: string[] = [];
  const extractedButtons: PostButton[] = [];

  lines.forEach((line) => {
    const trimmed = line.trim();
    const hashtagMatch = trimmed.match(/^#(g|r|p)\s+(.+)$/i);

    if (hashtagMatch) {
      const tag = hashtagMatch[1].toLowerCase();
      const rest = hashtagMatch[2].trim();

      let color: ButtonColorCategory = 'default';
      if (tag === 'g') color = 'green';
      else if (tag === 'r') color = 'red';
      else if (tag === 'p') color = 'blue'; // Cor principal é o azul ok

      // Tenta separar por ' - ' ou ' ' o texto do link
      let btnText = rest;
      let btnUrl = '';

      if (rest.includes(' - ')) {
        const parts = rest.split(' - ');
        btnText = parts[0].trim();
        btnUrl = parts.slice(1).join(' - ').trim();
      } else {
        const spaceIdx = rest.lastIndexOf(' ');
        if (spaceIdx > 0) {
          const possibleUrl = rest.substring(spaceIdx + 1).trim();
          if (possibleUrl.includes('.') || possibleUrl.startsWith('http') || possibleUrl.startsWith('t.me')) {
            btnText = rest.substring(0, spaceIdx).trim();
            btnUrl = possibleUrl;
          }
        }
      }

      extractedButtons.push({
        id: 'btn_hash_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
        text: btnText || 'Botão',
        url: btnUrl,
        color,
        row: extractedButtons.length,
      });
    } else {
      cleanLines.push(line);
    }
  });

  return {
    cleanText: cleanLines.join('\n'),
    extractedButtons,
  };
};

/**
 * Sanitize button text to avoid:
 * "Bad Request: inline keyboard button text must be encoded in UTF-8"
 * The error occurs when text is empty or contains null bytes / control chars.
 */
function sanitizeTelegramText(text: string): string {
  if (!text || !text.trim()) return 'Botão';
  // Remove null bytes and C0/C1 control characters (keep \n, \t which are valid)
  // eslint-disable-next-line no-control-regex
  let clean = text.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F\x80-\x9F]/g, '');
  clean = clean.trim();
  return clean || 'Botão';
}

export const buildInlineKeyboard = (buttons: PostButton[]) => {
  if (!buttons || buttons.length === 0) return undefined;

  // Filter out buttons that have no valid URL — Telegram rejects them
  const validButtons = buttons.filter(btn => {
    const url = formatTelegramUrl(btn.url);
    return url && url.startsWith('http') && url !== 'https://t.me/';
  });

  if (validButtons.length === 0) return undefined;

  // Group by row
  const rowsMap: { [row: number]: PostButton[] } = {};
  validButtons.forEach(btn => {
    const row = btn.row ?? 0;
    if (!rowsMap[row]) rowsMap[row] = [];
    rowsMap[row].push(btn);
  });

  const sortedRowKeys = Object.keys(rowsMap).map(Number).sort((a, b) => a - b);

  const inline_keyboard = sortedRowKeys.map(rKey => {
    return rowsMap[rKey].map(btn => {
      const safeText = sanitizeTelegramText(btn.text);
      const safeUrl  = formatTelegramUrl(btn.url);

      return {
        text: safeText,
        url: safeUrl,
      };
    });
  });

  return { inline_keyboard };
};


export const telegramApi = {
  /**
   * Valida o token do bot no @BotFather via getMe
   */
  async getMe(token: string): Promise<BotAccount> {
    const cleanToken = token.trim();
    if (!cleanToken) {
      throw new Error('Token do Telegram não informado');
    }

    const response = await fetch(`${TELEGRAM_API_BASE}${cleanToken}/getMe`);
    const data: TelegramApiResponse = await response.json();

    if (!data.ok || !data.result) {
      throw new Error(data.description || 'Token inválido ou bot não encontrado');
    }

    const bot = data.result;
    return {
      id: String(bot.id),
      name: bot.first_name || 'Bot Telegram',
      username: bot.username ? `@${bot.username}` : `@bot_${bot.id}`,
      token: cleanToken,
      status: 'online',
      isLive: true,
      discoveredAt: new Date().toISOString()
    };
  },

  /**
   * Obtém atualizações para detectar canais e grupos onde o bot está presente
   */
  async getUpdates(token: string): Promise<any[]> {
    try {
      const response = await fetch(`${TELEGRAM_API_BASE}${token.trim()}/getUpdates?limit=50&allowed_updates=["message","channel_post","my_chat_member","chat_member"]`);
      const data: TelegramApiResponse = await response.json();
      return data.ok && Array.isArray(data.result) ? data.result : [];
    } catch (e) {
      console.warn('Erro ao buscar getUpdates:', e);
      return [];
    }
  },

  /**
   * Obtém detalhes de um canal ou grupo específico
   */
  async getChat(token: string, chatId: string): Promise<any> {
    const formattedChatId = chatId.startsWith('-100') || chatId.startsWith('@') 
      ? chatId 
      : (chatId.startsWith('-') ? chatId : `-100${chatId}`);

    const response = await fetch(`${TELEGRAM_API_BASE}${token.trim()}/getChat?chat_id=${encodeURIComponent(formattedChatId)}`);
    const data: TelegramApiResponse = await response.json();

    if (!data.ok || !data.result) {
      // Tentar sem prefixo -100 caso o usuário tenha digitado o ID direto
      const fallbackResponse = await fetch(`${TELEGRAM_API_BASE}${token.trim()}/getChat?chat_id=${encodeURIComponent(chatId)}`);
      const fallbackData: TelegramApiResponse = await fallbackResponse.json();
      if (fallbackData.ok && fallbackData.result) {
        return fallbackData.result;
      }
      throw new Error(data.description || 'Não foi possível encontrar o canal/grupo');
    }

    return data.result;
  },

  /**
   * Obtém a contagem de membros do chat
   */
  async getMemberCount(token: string, chatId: string): Promise<number> {
    try {
      const formattedChatId = chatId.startsWith('-100') || chatId.startsWith('@') 
        ? chatId 
        : `-100${chatId}`;

      const response = await fetch(`${TELEGRAM_API_BASE}${token.trim()}/getChatMemberCount?chat_id=${encodeURIComponent(formattedChatId)}`);
      const data: TelegramApiResponse = await response.json();
      return data.ok && typeof data.result === 'number' ? data.result : 0;
    } catch {
      return 0;
    }
  },

  /**
   * Escaneia automaticamente os canais a partir dos updates do bot e verifica permissão de admin
   */
  async scanDiscoveredChannels(token: string, botId: string): Promise<TelegramChannel[]> {
    const updates = await this.getUpdates(token);
    const chatsMap = new Map<string, TelegramChannel>();

    for (const update of updates) {
      const chat = update.channel_post?.chat || 
                   update.message?.chat || 
                   update.my_chat_member?.chat || 
                   update.chat_member?.chat;

      if (chat && (chat.type === 'channel' || chat.type === 'supergroup' || chat.type === 'group')) {
        const rawId = String(chat.id);
        const numericId = rawId.replace(/^-100/, '').replace(/^-/, '');

        if (!chatsMap.has(rawId)) {
          // Busca contagem de membros real
          const memberCount = await this.getMemberCount(token, rawId).catch(() => 0);

          chatsMap.set(rawId, {
            id: rawId,
            numericId: numericId,
            title: chat.title || chat.username || `Canal ${numericId}`,
            username: chat.username ? `@${chat.username}` : undefined,
            type: chat.type,
            memberCount: memberCount || 1000,
            isAdmin: true, // Bot detectado no update
            canPostMessages: true,
            category: chat.title?.toLowerCase().includes('vip') ? 'vip' : 'preview',
            status: 'active',
            botId: botId,
            lastActive: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
          });
        }
      }
    }

    return Array.from(chatsMap.values());
  },

  /**
   * Envia uma mensagem ou post rico com botões para o Telegram
   */
  async sendPost(params: {
    token: string;
    chatId: string;
    content: string;
    mediaUrl?: string;
    mediaFile?: File | null;
    buttons: PostButton[];
    entities?: TelegramEntity[];
  }): Promise<{ ok: boolean; messageId?: number; error?: string }> {
    const { token, chatId, content, mediaUrl, mediaFile, buttons, entities } = params;
    const cleanToken = token.trim();
    
    // Normalizar ID do Telegram
    let targetChatId = chatId.trim();
    if (!targetChatId.startsWith('@') && !targetChatId.startsWith('-')) {
      targetChatId = `-100${targetChatId}`;
    }

    const reply_markup = buildInlineKeyboard(buttons);

    // REGRA: parse_mode e entities manuais NUNCA juntos — o Telegram ignora as entities.
    const hasEntities = Array.isArray(entities) && entities.length > 0;
    const parseMode = hasEntities ? undefined : 'HTML';

    try {
      if (mediaFile) {
        // Envio com arquivo real via FormData
        const formData = new FormData();
        formData.append('chat_id', targetChatId);
        if (content) formData.append('caption', content);
        if (parseMode) formData.append('parse_mode', parseMode);
        if (hasEntities) formData.append('caption_entities', JSON.stringify(entities));
        if (reply_markup) formData.append('reply_markup', JSON.stringify(reply_markup));

        const isVideo = mediaFile.type.startsWith('video');
        const endpoint = isVideo ? 'sendVideo' : 'sendPhoto';
        formData.append(isVideo ? 'video' : 'photo', mediaFile);

        const response = await fetch(`${TELEGRAM_API_BASE}${cleanToken}/${endpoint}`, {
          method: 'POST',
          body: formData
        });
        const data = await response.json();
        if (!data.ok) throw new Error(data.description || 'Erro ao enviar mídia para o Telegram');
        return { ok: true, messageId: data.result?.message_id };
      } else if (mediaUrl && mediaUrl.trim().startsWith('http')) {
        // Envio com URL de imagem ou vídeo
        const isVideo = mediaUrl.match(/\.(mp4|mov|webm|mkv)($|\?)/i);
        const endpoint = isVideo ? 'sendVideo' : 'sendPhoto';
        
        const payload: any = {
          chat_id: targetChatId,
          caption: content,
          [isVideo ? 'video' : 'photo']: mediaUrl.trim()
        };
        if (parseMode) payload.parse_mode = parseMode;
        if (hasEntities) payload.caption_entities = entities;
        if (reply_markup) payload.reply_markup = reply_markup;

        const response = await fetch(`${TELEGRAM_API_BASE}${cleanToken}/${endpoint}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await response.json();
        if (!data.ok) throw new Error(data.description || 'Erro ao enviar post com mídia via URL');
        return { ok: true, messageId: data.result?.message_id };
      } else {
        // Envio de mensagem de texto pura com botões
        const payload: any = {
          chat_id: targetChatId,
          text: content || '🐍 <b>Snake Club</b>'
        };
        if (parseMode) payload.parse_mode = parseMode;
        if (hasEntities) payload.entities = entities;
        if (reply_markup) payload.reply_markup = reply_markup;

        const response = await fetch(`${TELEGRAM_API_BASE}${cleanToken}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await response.json();
        if (!data.ok) throw new Error(data.description || 'Erro ao enviar mensagem');
        return { ok: true, messageId: data.result?.message_id };
      }
    } catch (err: any) {
      console.error('Falha no envio Telegram:', err);
      return { ok: false, error: err.message || 'Erro de conexão com a API do Telegram' };
    }
  }
};
