import type { ValueTransformer } from 'typeorm';

export const decimalANumero: ValueTransformer = {
  to: (valor: number | null) => valor,
  from: (valor: string | null) => (valor === null ? null : Number(valor)),
};
