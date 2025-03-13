export interface Orgao {
  name: string;
  city: string;
  state: string;
  certificate: string;
  type: 'MANUAL' | 'ROBÔ' | 'BPO';
  robot: 'SIM' | 'NÃO';
}

export interface Certificate {
  certificateNumber: string;
  issuedDate: string;
  validUntil: string;
}

