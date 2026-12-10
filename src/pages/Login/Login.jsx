import React, { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { useNavigate } from 'react-router-dom'; 
import SolLua from '../../components/SolLua/SolLua';
import { InputClima } from '../../components/InputClima/InputClima';
import { BotaoClima } from '../../components/BotaoClima/BotaoClima';
import styles from './Login.module.css';
import { login } from '../../services/login';

export default function WeatherLogin() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [bgColor, setBgColor] = useState('#3b82f6'); 
  const [erro, setErro] = useState(''); 
  const navigate = useNavigate();

  async function handleLogin(e) {
    e.preventDefault();
    console.log("🔥 CLIQUE RECEBIDO NO HANDLELOGIN!");
    setErro('');

    try {
      const resposta = await login(email, senha);
      
      console.log('Login efetuado com sucesso:', resposta);

      localStorage.setItem('usuario_id', resposta.usuario.id);
      localStorage.setItem('usuario_funcao', resposta.usuario.funcao);
      localStorage.setItem('usuario_nome', resposta.usuario.nome);
      localStorage.setItem('usuario_logado', JSON.stringify(resposta.usuario));
      
      navigate('/home'); 

    } catch (err) {
      const mensagemErro = err.response?.data?.error || 'Erro ao tentar fazer login. Tente novamente.';
      setErro(mensagemErro);
    }
  }

  return (
    <div className={styles.loginContainer} style={{ backgroundColor: bgColor }}>
      
      <div className={styles.canvasBackground}>
        <Canvas gl={{ alpha: true }}>
          <SolLua onColorChange={setBgColor} />
        </Canvas>
      </div>

      <div className={styles.loginCard}>
        <div className={styles.loginHeader}>
          <h1 className={styles.loginTitle}>Clima</h1>
          <p className={styles.loginSubtitle}>Entre</p>
        </div>

        {erro && <p style={{ color: '#ff4d4d', textAlign: 'center', marginBottom: '10px' }}>{erro}</p>}

        <form className={styles.loginForm} onSubmit={handleLogin}>
          <InputClima 
              label="E-mail"
              type="email" 
              placeholder="seu@email.com" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
          />

          <InputClima 
              label="Senha"
              type="password" 
              placeholder="Sua senha" 
              value={senha} 
              onChange={(e) => setSenha(e.target.value)} 
          />
          
          <BotaoClima type="submit" variant="azul" ariaLabel="Botão para entrar na conta">
            Entrar
          </BotaoClima>
        </form>
      </div>
    </div>
  );
}