export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: 'M' | 'F' | 'Other';
  phone: string;
  departmentInterest: string[]; // e.g., 'Dentistry', 'Dermatology'
  hasConsulted: boolean;
  hasVisited: boolean;
  needsFollowUp: boolean;
  tags: string[]; // e.g., 'Price Sensitive', 'Initial Visit'
  lastInteractionDate?: string;
}

export interface CampaignContent {
  sms?: string;
  wechatArticle?: string;
  socialMedia?: string;
  videoScript?: string;
}
