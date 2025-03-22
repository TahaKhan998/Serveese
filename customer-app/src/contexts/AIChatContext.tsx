import React, { createContext, useContext, ReactNode } from 'react';

interface AiChatContextType {
  error: string | null;
}

const AiChatContext = createContext<AiChatContextType | undefined>(undefined);

export const AiChatProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  

  return (
    <AiChatContext.Provider value={{ error: null }}>
      {children}
    </AiChatContext.Provider>
  );
};


export const useAiChat = (): AiChatContextType => {
  const context = useContext(AiChatContext);
  if (!context) {
    throw new Error('useAiChat must be used within an AiChatProvider');
  }
  return context;
};


