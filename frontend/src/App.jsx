// frontend/src/App.jsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from 'react-query';
import { Toaster } from 'react-hot-toast';
import Layout from './components/Layout';
import Home from './pages/Home';
import Onboarding from './pages/Onboarding';
import Simulation from './pages/Simulation';
import FutureSelf from './pages/FutureSelf';
import Return from './pages/Return';
import TemporalDNA from './pages/TemporalDNA';
import PossibleSelves from './pages/PossibleSelves';
import FutureSelfExperience from './pages/FutureSelfExperience';
import AppErrorBoundary from './components/AppErrorBoundary';

const queryClient = new QueryClient();

function App() {
  return (
    <AppErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <Router>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="onboarding" element={<Onboarding />} />
            <Route path="simulation" element={<Simulation />} />
            <Route path="future" element={<FutureSelf />} />
            <Route path="temporal-dna" element={<TemporalDNA />} />
            <Route path="possible-selves" element={<PossibleSelves />} />
            <Route path="experience/future-self" element={<FutureSelfExperience />} />
            <Route path="return" element={<Return />} />
            <Route path="*" element={<Home />} />
          </Route>
        </Routes>
      </Router>
      <Toaster 
        position="bottom-center"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#1a1a24',
            color: '#eaeaef',
            border: '1px solid #3a3a52',
            borderRadius: '12px',
            padding: '16px 24px',
          }
        }}
      />
    </QueryClientProvider>
    </AppErrorBoundary>
  );
}

export default App;
