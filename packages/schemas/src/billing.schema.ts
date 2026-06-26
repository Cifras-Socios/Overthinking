import { z } from 'zod';

/** Strips non-digits and validates a CPF (length + check digits). */
function isValidCpf(raw: string): boolean {
  const cpf = raw.replace(/\D/g, '');
  if (cpf.length !== 11) return false;
  if (/^(\d)\1{10}$/.test(cpf)) return false; // all same digit

  const digits = cpf.split('').map(Number);
  for (let t = 9; t < 11; t++) {
    let sum = 0;
    for (let i = 0; i < t; i++) {
      sum += digits[i] * (t + 1 - i);
    }
    let check = (sum * 10) % 11;
    if (check === 10) check = 0;
    if (check !== digits[t]) return false;
  }
  return true;
}

/** Luhn check on the card number (digits only). */
function isValidCardNumber(raw: string): boolean {
  const num = raw.replace(/\D/g, '');
  if (num.length < 13 || num.length > 19) return false;
  let sum = 0;
  let alt = false;
  for (let i = num.length - 1; i >= 0; i--) {
    let n = Number(num[i]);
    if (alt) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alt = !alt;
  }
  return sum % 10 === 0;
}

export const CardSchema = z.object({
  holderName: z.string().min(2).max(100),
  number: z
    .string()
    .transform((v) => v.replace(/\D/g, ''))
    .refine(isValidCardNumber, { message: 'Número de cartão inválido' }),
  expMonth: z.coerce.number().int().min(1).max(12),
  expYear: z.coerce.number().int().min(2024).max(2100),
  cvv: z.string().regex(/^\d{3,4}$/, 'CVV inválido'),
});

export const CheckoutSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(8).max(72),
  cpf: z
    .string()
    .transform((v) => v.replace(/\D/g, ''))
    .refine(isValidCpf, { message: 'CPF inválido' }),
  plan: z.literal('premium'),
  card: CardSchema,
});

export type CardDto = z.infer<typeof CardSchema>;
export type CheckoutDto = z.infer<typeof CheckoutSchema>;
