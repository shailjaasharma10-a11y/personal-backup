export type Screen =
  | 'splash'
  | 'onboarding_carousel'
  | 'auth_landing'
  | 'auth_email'
  | 'auth_otp'
  | 'onboarding_ball'
  | 'home'
  | 'explore'
  | 'messages'
  | 'profile'
  | 'community'
  | 'event'
  | 'challenge';

export type Navigate = (screen: Screen, params?: any) => void;

export interface User {
  email: string;
  name?: string;
  interests: string[];
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
}
