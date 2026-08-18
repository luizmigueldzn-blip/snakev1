import { CustomEmojiRef, TelegramEntity } from '../types/telegram';

const TELEGRAM_API_BASE = 'https://api.telegram.org/bot';

/** Placeholder inserido no editor: [emoji:5368324170671202286] */
export const EMOJI_PLACEHOLDER_REGEX = /\[emoji:(\d+)\]/g;

/**
 * Caractere padrão (2 unidades UTF-16) que substitui o placeholder no texto final.
 * O Telegram renderiza o emoji premium a partir da entidade custom_emoji — o
 * caractere base é só um "slot" com comprimento 2.
 */
export const EMOJI_SLOT = '⭐';

/** Conta unidades UTF-16 (Telegram usa UTF-16, não code points) */
function utf16Length(str: string): number {
  let n = 0;
  for (const ch of str) n += ch.length;
  return n;
}

/**
 * Busca um emoji premium por custom_emoji_id (método getCustomEmojiStickers).
 * Retorna { id, baseEmoji, fileId, thumbnail } ou null se ID inválido/inexistente.
 */
export async function fetchEmojiById(token: string, customEmojiId: string): Promise<{
  id: string;
  baseEmoji: string;
  fileId: string;
  thumbnail?: string;
} | null> {
  try {
    const cleanToken = token.trim();
    if (!cleanToken || !/^\d+$/.test(customEmojiId.trim())) return null;

    const response = await fetch(`${TELEGRAM_API_BASE}${cleanToken}/getCustomEmojiStickers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ custom_emoji_ids: [customEmojiId.trim()] })
    });
    const data = await response.json();

    if (!data.ok || !Array.isArray(data.result) || data.result.length === 0) return null;

    const sticker = data.result[0];
    return {
      id: String(sticker.custom_emoji_id || customEmojiId.trim()),
      baseEmoji: sticker.emoji || '⭐',
      fileId: sticker.file_id,
      thumbnail: sticker.thumbnail?.file_id
    };
  } catch {
    return null;
  }
}

/**
 * Busca um pack de emojis (método getStickerSet) e filtra apenas stickers
 * do tipo custom_emoji. Retorna array vazio se o pack não existir.
 */
export async function fetchEmojiPack(token: string, packName: string): Promise<{
  id: string;
  baseEmoji: string;
  fileId: string;
}[]> {
  try {
    const cleanToken = token.trim();
    const name = packName.trim();
    if (!cleanToken || !name) return [];

    const response = await fetch(`${TELEGRAM_API_BASE}${cleanToken}/getStickerSet`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name })
    });
    const data = await response.json();

    if (!data.ok || !data.result || !Array.isArray(data.result.stickers)) return [];

    return data.result.stickers
      .filter((s: any) => s.is_custom_emoji && s.custom_emoji_id)
      .map((s: any) => ({
        id: String(s.custom_emoji_id),
        baseEmoji: s.emoji || '⭐',
        fileId: s.file_id
      }));
  } catch {
    return [];
  }
}

/** Extrai os refs de emoji premium presentes no texto (para preview) */
export function extractEmojiRefs(text: string): CustomEmojiRef[] {
  const refs: CustomEmojiRef[] = [];
  const seen = new Set<string>();
  const matches = text.matchAll(EMOJI_PLACEHOLDER_REGEX);
  for (const m of matches) {
    const id = m[1];
    if (!seen.has(id)) {
      seen.add(id);
      refs.push({ placeholder: m[0], customEmojiId: id, baseEmoji: '⭐' });
    }
  }
  return refs;
}

/**
 * Substitui placeholders [emoji:ID] pelo emoji base (fallback visual do preview).
 * Se o id não estiver no mapa, usa ⭐.
 */
export function replaceEmojiPlaceholders(text: string, refs: CustomEmojiRef[]): string {
  if (!EMOJI_PLACEHOLDER_REGEX.test(text)) return text;
  EMOJI_PLACEHOLDER_REGEX.lastIndex = 0;

  const map = new Map(refs.map(r => [r.customEmojiId, r.baseEmoji || '⭐']));
  return text.replace(EMOJI_PLACEHOLDER_REGEX, (_, id) => map.get(id) || '⭐');
}

/**
 * Monta { text, entities } pronto para sendMessage com emojis premium.
 *
 * - NUNCA usar parse_mode junto com entities manuais (o Telegram ignora as entities)
 * - Offsets são em UTF-16 code units (padrão Telegram): cada placeholder ASCII é
 *   substituído por um emoji de 2 unidades, então o offset acumula a diferença.
 * - length sempre 2 (um emoji padrão tem 2 unidades UTF-16)
 */
export function buildMessageWithEmojis(
  text: string,
  refs?: CustomEmojiRef[]
): { text: string; entities: TelegramEntity[] } | null {
  const matches = Array.from(text.matchAll(EMOJI_PLACEHOLDER_REGEX));
  if (matches.length === 0) return null;

  const idSet = new Set((refs || []).map(r => r.customEmojiId));
  const entities: TelegramEntity[] = [];
  let delta = 0; // diferença acumulada: (2 - tamanho do placeholder) por match

  for (const m of matches) {
    const id = m[1];
    const idx = m.index ?? 0;
    const placeholderLen = m[0].length;

    // Se temos o mapa de refs e o id não está nele, ignora (não é emoji conhecido)
    if (idSet.size > 0 && !idSet.has(id)) {
      delta += placeholderLen; // placeholder permanece no texto final
      continue;
    }

    const offset = utf16Length(text.slice(0, idx)) + delta;
    entities.push({
      type: 'custom_emoji',
      offset,
      length: 2,
      custom_emoji_id: id
    });
    delta += 2 - placeholderLen;
  }

  if (entities.length === 0) return null;

  return {
    text: text.replace(EMOJI_PLACEHOLDER_REGEX, EMOJI_SLOT),
    entities
  };
}