import React, { createContext, useContext } from 'react';

const TestContext = createContext();

export const useTest = () => {
  const context = useContext(TestContext);
  if (!context) {
    throw new Error('useTest deve ser usado dentro de um TestProvider');
  }
  return context;
};

export const TestProvider = ({ children }) => {
  const value = {
    test: 'Teste funcionando!'
  };

  return (
    <TestContext.Provider value={value}>
      {children}
    </TestContext.Provider>
  );
};
