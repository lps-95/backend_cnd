// src/application/schemas/company.schema.ts
import { z } from 'zod';

// Exemplo de regex simples para CEP (8 dígitos)
const cepRegex = /^[0-9]{8}$/;

// Exemplo de regex simples para CNPJ (14 dígitos)
const cnpjRegex = /^[0-9]{14}$/;

// Exemplo de regex para telefone (você pode adaptar conforme o padrão desejado)
const phoneRegex = /^[0-9]{10,11}$/;

export const createCompanySchema = z.object({
  // Código do estabelecimento, caso você use
  codeEstabelecimento: z.string().optional(),

  // Razão Social (mínimo de 3 caracteres)
  name: z.string().min(3, 'A razão social deve ter pelo menos 3 caracteres'),

  // Nome Fantasia (opcional)
  fantasyName: z.string().optional(),

  // CNPJ (14 dígitos)
  cnpj: z.string().regex(cnpjRegex, 'CNPJ deve conter 14 dígitos numéricos'),

  // Inscrição Estadual (IE) - caso exista
  ie: z.string().optional(),

  // Inscrição Municipal (IM) - caso exista
  im: z.string().optional(),

  // Natureza Jurídica (opcional)
  naturezaJuridica: z.string().optional(),

  // E-mail
  email: z.string().email('Formato de e-mail inválido').optional(),

  // Telefone (10 ou 11 dígitos)
  phone: z.string().regex(phoneRegex, 'Telefone inválido').optional(),

  // CEP (8 dígitos)
  cep: z.string().regex(cepRegex, 'CEP deve conter 8 dígitos').optional(),

  // Endereço completo (Rua + número + complemento, se preferir quebrar em campos separados)
  address: z.string().optional(),

  // Número do endereço
  number: z.string().optional(),

  // Bairro
  district: z.string().optional(),

  // Município
  city: z.string().optional(),

  // UF (2 caracteres)
  state: z.string().length(2, 'UF deve conter 2 caracteres').optional(),

  // Campo para representantes, caso queira armazenar um array de objetos
  // Cada representante poderia ter nome, CPF, cargo, etc.
  representatives: z
    .array(
      z.object({
        name: z.string().min(3),
        document: z.string().optional(),
        role: z.string().optional(),
      }),
    )
    .optional(),

  // Outras inscrições ST, se precisar
  inscricoesST: z
    .array(
      z.object({
        uf: z.string().length(2).optional(),
        inscricao: z.string().optional(),
      }),
    )
    .optional(),

  // Exemplo de certificado digital A1, se quiser guardar alguma info
  certificadoDigital: z
    .object({
      nomeArquivo: z.string(),
      validade: z.string().optional(),
    })
    .optional(),
});

// Exportando o tipo inferido do schema
export type CreateCompanySchema = z.infer<typeof createCompanySchema>;
