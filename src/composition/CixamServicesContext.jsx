import { createContext, useContext } from 'react';

const CixamServicesContext = createContext(null);

export function CixamServicesProvider({ services, children }) {
  return (
    <CixamServicesContext.Provider value={services}>
      {children}
    </CixamServicesContext.Provider>
  );
}

export function useCixamServices() {
  const services = useContext(CixamServicesContext);
  if (!services) {
    throw new Error('Les services CIXAM doivent être fournis à la racine de l’application.');
  }
  return services;
}
