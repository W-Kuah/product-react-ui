import './App.css';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import ButtonAppBar from "./components/ButtonAppBar";
import Product from "./components/Products";
const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <div className="App">
        <ButtonAppBar></ButtonAppBar>
        <Product></Product>
      </div>
    </QueryClientProvider>
    
  );
}

export default App;
