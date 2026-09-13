// frontend/src/store/useStore.js
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useStore = create(
  persist(
    (set, get) => ({
      user: null,
      digitalSelf: null,
      sessionId: null,
      answers: {},
      progress: { total: 15, answered: 0 },
      
      setUser: (user) => set({ user }),
      setDigitalSelf: (digitalSelf) => set({ digitalSelf }),
      setSessionId: (sessionId) => set({ sessionId }),
      addAnswer: (questionId, answer) => set((state) => ({
        answers: { ...state.answers, [questionId]: answer },
        progress: { 
          ...state.progress, 
          answered: Object.keys(state.answers).length + 1 
        }
      })),
      
      reset: () => set({ 
        user: null, 
        digitalSelf: null, 
        sessionId: null, 
        answers: {}, 
        progress: { total: 15, answered: 0 } 
      })
    }),
    {
      name: 'after-storage',
    }
  )
);

export default useStore;