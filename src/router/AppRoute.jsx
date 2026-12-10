import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Login from '../pages/Login/Login'
import Home from '../pages/Home/Home';  
import CadastroClima from '../pages/CadastroClima/CadastroClima' 
import PesquisaMeteorologia from '../pages/PesquisaMeteorologia/PesquisaMeteorologia';
import GestaoUsuario from '../pages/GestaoUsuario/GestaoUsuario';
import CadastroUsuario from '../pages/CadastroUsuario/CadastroUsuario';
import Auditoria from '../pages/Auditoria/Auditoria';
import AnaliseClima from '../pages/AnaliseClima/AnaliseClima';
import GestaoRegioes from '../pages/GestaoRegiao/GestaoRegioes';
import MeuPerfil from '../pages/MeuPerfil/MeuPerfil';

export function AppRoute() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />

      <Route path="/home" element={<Home />} />

      <Route path="/cadastro/clima" element={<CadastroClima/>}/>

      <Route path='/pesquisa' element={<PesquisaMeteorologia/>}/>

      <Route path='/gestao' element={<GestaoUsuario/>}/>

      <Route path='/gestao/cadastro/usuario' element={<CadastroUsuario/>}/>

      <Route path="/auditoria" element={<Auditoria />} />

      <Route path="/analise" element={<AnaliseClima />} />

      <Route path="/gestao-regioes" element={<GestaoRegioes />} />

      <Route path="/meu-perfil" element={<MeuPerfil usuarioId={localStorage.getItem('usuario_id')} />} />
     
    </Routes>
  );
}
