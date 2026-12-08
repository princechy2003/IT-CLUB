import { useContext } from 'react';
import { HackathonContext } from '../context/HackathonContext';

export const useHackathon = () => {
  const context = useContext(HackathonContext);
  if (!context) throw new Error('useHackathon must be used inside <HackathonProvider>');
  return context;
};

export default useHackathon;
