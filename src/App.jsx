import React from 'react';
import { BrowserRouter, useLocation } from 'react-router-dom';
import NavBar from './components/NavBar/NavBar'; 
import { AppRoute } from './router/AppRoute';


function MainLayout() {
  const location = useLocation();
  const isLoginPage = location.pathname === '/';

  return (
    <div className="App">
      {!isLoginPage && <NavBar />}
      <main style={{ paddingTop: !isLoginPage ? '70px' : '0' }}>
        <AppRoute />
      </main>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <MainLayout />
    </BrowserRouter>
  );
}