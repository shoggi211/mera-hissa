// Sarvam Prism decides HOW two names differ. Ordinary code decides WHETHER they differ.
import { decide } from './sarvam.js';
import { sameName } from '../public/names.js';

export const SURE = 0.9; // below this the app asks the person instead of deciding

const QUESTION = {
  type: 'choice',
  instructions: 'Two papers from India each show a name. What best explains the difference between the two names?',
  criteria: {
    spelling: 'Same person. Every part of the name is there in both, but a word is spelt differently and sounds the same or nearly the same, such as Laxmi and Lakshmi',
    short: 'Same person. One name uses initials, leaves out a middle or last part, joins or splits words, or puts the same words in another order',
    surname: 'Could be the same person after marriage or a legal name change. The first name matches but the surname is a completely different surname',
    person: 'Two different people. The first names are different names, even if the surname is the same',
  },
};

export async function compare(a, b) {
  if (sameName(a, b)) return { kind: 'same', sure: true, p: 1, by: 'code' };
  const { answers, tokens } = await decide({ name_on_first_paper: a, name_on_second_paper: b }, { difference: QUESTION });
  const { choice, probabilities } = answers.difference;
  const p = probabilities[choice];
  return { kind: choice, sure: p >= SURE, p, by: 'prism', tokens };
}
