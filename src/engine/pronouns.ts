import type { PlayerSex } from '../types/crew';

export interface PlayerPronounSet {
  subject: string;
  object: string;
  possessive: string;
  possessivePronoun: string;
  reflexive: string;
}

export function playerPronouns(sex?: PlayerSex): PlayerPronounSet {
  if (sex === 'male') {
    return {
      subject: 'he',
      object: 'him',
      possessive: 'his',
      possessivePronoun: 'his',
      reflexive: 'himself',
    };
  }
  if (sex === 'female') {
    return {
      subject: 'she',
      object: 'her',
      possessive: 'her',
      possessivePronoun: 'hers',
      reflexive: 'herself',
    };
  }
  return {
    subject: 'they',
    object: 'them',
    possessive: 'their',
    possessivePronoun: 'theirs',
    reflexive: 'themselves',
  };
}

function capitalize(word: string): string {
  return word.length > 0 ? word[0].toUpperCase() + word.slice(1) : word;
}

export function displayName(campaign: { fullName?: string; callsign: string }): string {
  const trimmed = typeof campaign.fullName === 'string' ? campaign.fullName.trim() : '';
  return trimmed || campaign.callsign;
}

export function fillPlayerPronouns(text: string, sex?: PlayerSex, name?: string): string {
  if (!text || !text.includes('{')) return text;
  const p = playerPronouns(sex);
  let out = text
    .replace(/\{pSubj\}/g, p.subject)
    .replace(/\{PSubj\}/g, capitalize(p.subject))
    .replace(/\{pObj\}/g, p.object)
    .replace(/\{PObj\}/g, capitalize(p.object))
    .replace(/\{pPoss\}/g, p.possessive)
    .replace(/\{PPoss\}/g, capitalize(p.possessive))
    .replace(/\{pPossPron\}/g, p.possessivePronoun)
    .replace(/\{PPossPron\}/g, capitalize(p.possessivePronoun))
    .replace(/\{pRefl\}/g, p.reflexive)
    .replace(/\{PRefl\}/g, capitalize(p.reflexive));
  if (name !== undefined) {
    out = out.replace(/\{name\}/g, name);
  }
  return out;
}
