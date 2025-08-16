// React import removed as it's not needed in React 17+
import { Dashboard, MCPProvider, MCPErrorProvider } from './components/index';

function App() {
  return (
    <MCPErrorProvider>
      <MCPProvider>
        <Dashboard />
      </MCPProvider>
    </MCPErrorProvider>
  );
}

export default App;
