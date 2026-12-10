import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext";
import CardClima from "../../components/CardClima/CardClima";
import styles from "./Home.module.css";
import CadastroClima from "../CadastroClima/CadastroClima";
import MeuPerfil from "../MeuPerfil/MeuPerfil";

export default function Home() {
  const [nome, setNome] = useState('');
  const [funcao, setFuncao] = useState('');
  const [usuarioLogado, setUsuarioLogado] = useState(null);
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const [showCadastro, setShowCadastro] = useState(false);
  const [mostrarPerfil, setMostrarPerfil] = useState(false);

  useEffect(() => {
    const nomeUsuario = localStorage.getItem('usuario_nome');
    const funcaoUsuario = localStorage.getItem('usuario_funcao');
    const usuarioSalvoStr = localStorage.getItem('usuario_logado');

    if (!funcaoUsuario || !nomeUsuario) {
      navigate('/', { replace: true });
      return;
    }

    if (usuarioSalvoStr) {
      try {
        const userObj = JSON.parse(usuarioSalvoStr);
        setUsuarioLogado(userObj);
      } catch (e) {
        console.error("Erro ao ler usuário do storage", e);
      }
    }

    setNome(nomeUsuario);
    setFuncao(funcaoUsuario.trim().toUpperCase());
  }, [navigate]);

  function atualizarDadosDoPainel(usuarioAtualizado) {
  if (usuarioAtualizado.nome) {
    setNome(usuarioAtualizado.nome);
    localStorage.setItem("usuario_nome", usuarioAtualizado.nome);
  }
  const usuarioAtualizadoCompleto = {
    ...usuarioLogado,
    ...usuarioAtualizado
  };

  setUsuarioLogado(usuarioAtualizadoCompleto);

  localStorage.setItem(
    "usuario_logado",
    JSON.stringify(usuarioAtualizadoCompleto)
  );
}

  return (
    <div className={styles.homeContainer}>
      <header className={styles.homeHeader}>
        <h1 className={styles.welcomeTitle}>Painel Meteorológico</h1>
        <p className={styles.welcomeSubtitle}>
          Bem-vindo(a), <span className={styles.userNameHighlight}>{nome}</span> — Nível de Acesso: <span className={styles.roleTag}>{funcao}</span>
        </p>
      </header>

      <main className={styles.cardGrid}>
        <CardClima 
          titulo="Análise e Estatísticas" 
          descricao="Visualizar médias gerais, temperaturas máximas/mínimas absolutas e comparativos estatísticos do sistema." 
          onClick={() => navigate('/analise')}
        />
       
        {funcao !== 'ADMINISTRADOR' && (
          <>
            <CardClima 
              titulo="Cadastro de Dados" 
              descricao="Inserir registros meteorológicos atuais, pressões atmosféricas e atualizar os dados das estações ativas em tempo real." 
              onClick={() => setShowCadastro(true)}
            />

            <CardClima 
              titulo="Pesquisar Dados Anteriores" 
              descricao="Consultar histórico de medições cadastradas, filtrar registros por data, estação ou operador e exportar relatórios." 
              onClick={() => navigate('/pesquisa')}
            />
          </>
        )}

        {funcao === 'ADMINISTRADOR' && (
          <>
            <CardClima 
              titulo="Gestão de Usuários" 
              descricao="Adicionar, editar permissões ou remover operadores do sistema de monitoramento." 
              onClick={() => navigate('/gestao')}
            />
            <CardClima 
              titulo="Relatórios de Auditoria" 
              descricao="Consultar logs de segurança, acessos ao banco e histórico completo de operações." 
              onClick={() => navigate('/auditoria')}
            />
            <CardClima 
              titulo="Gestão de Regiões" 
              descricao="Adicionar, editar ou remover regiões geográficas do sistema." 
              onClick={() => navigate('/gestao-regioes')}
            />
          </>
        )}

         <CardClima
          titulo="Meu Perfil"
          descricao="Visualize e atualize seus dados pessoais e endereço."
          onClick={() => setMostrarPerfil(!mostrarPerfil)}
        />
      </main>
      {mostrarPerfil && (
  <MeuPerfil
    usuarioId={usuarioLogado?.id}
    onUsuarioAtualizado={atualizarDadosDoPainel}
  />
)}
    
      <CadastroClima 
        isOpen={showCadastro} 
        onClose={() => setShowCadastro(false)} 
        usuario={usuarioLogado}
        onSucesso={() => console.log('Dados salvos!')}
      />
    </div>
  );
}