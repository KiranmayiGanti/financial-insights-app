declare module '*.jsx' {
  import { ComponentType } from 'react';
  const component: ComponentType<any>;
  export default component;
  
  // Also allow named exports
  export const MCPErrorProvider: ComponentType<any>;
  export const useMCPError: () => any;
  export const MCPProvider: ComponentType<any>;
  export const useMCPContext: () => any;
}

declare module '*.js' {
  import { ComponentType } from 'react';
  const component: ComponentType<any>;
  export default component;
}
