import { createContext, useContext } from 'react';
import { UserProfile } from './Types';

export const ProfileContext = createContext<UserProfile | null>(null);
export const useProfile = () => useContext(ProfileContext);