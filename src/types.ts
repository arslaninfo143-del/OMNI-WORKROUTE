export type MarketPreference = 
  | 'USA' | 'UK' | 'Canada' | 'Germany' | 'France' | 'Saudi Arabia' | 'UAE' | 'Qatar' | 'Kuwait' | 'Japan' 
  | 'Australia' | 'Singapore' | 'Switzerland' | 'Netherlands' | 'Italy' | 'Spain' | 'Brazil' | 'Mexico' 
  | 'India' | 'Global (English)' | 'Austria' | 'Belgium' | 'Bulgaria' | 'Croatia' | 'Cyprus' 
  | 'Czech Republic' | 'Denmark' | 'Estonia' | 'Finland' | 'Greece' | 'Hungary' | 'Ireland' 
  | 'Latvia' | 'Lithuania' | 'Luxembourg' | 'Malta' | 'Poland' | 'Portugal' | 'Romania' 
  | 'Slovakia' | 'Slovenia' | 'Sweden' | 'Israel' | 'South Korea' | 'Turkey' | 'South Africa' 
  | 'Vietnam' | 'Thailand' | 'Indonesia' | 'Malaysia' | 'New Zealand' | 'Argentina' | 'Chile' 
  | 'Colombia' | 'Peru';

export interface UserProfile {
  name: string;
  market: MarketPreference;
  tone: 'Action-Oriented' | 'Formal' | 'Direct' | 'Concise';
  language: 'English' | 'Urdu' | 'Hindi' | 'Spanish' | 'French' | 'German';
}

export interface Task {
  id: string;
  title: string;
  status: 'pending' | 'processing' | 'completed' | 'shredded';
  input: string;
  result?: string;
  certification?: string;
  tags?: string[];
  feedback?: 'factual' | 'correction-needed' | null;
  protocol?: string;
  createdAt?: any;
  updatedAt?: any;
}
