import { useState, useEffect } from 'react';
import { addMeteorologia } from '../../services/meteorologia';
import { buscarRegioes } from '../../services/regiao';
import { BotaoClima } from '../../components/BotaoClima/BotaoClima'; 
import Modal from '../../components/Modal/Modal'; 
import styles from './CadastroClima.module.css';

export default function CadastroClima({ isOpen, onClose, onSucesso, usuario }) {
  
  const usuarioId = localStorage.getItem('usuario_id');
  const [hoje] = useState(() => {
    const dataLocal = new Date();
    dataLocal.setMinutes(dataLocal.getMinutes() - dataLocal.getTimezoneOffset());
    return dataLocal.toISOString().slice(0, 10);
  });
  const [todasMinhasRegioes, setTodasMinhasRegioes] = useState([]);
  const [estadosDisponiveis, setEstadosDisponiveis] = useState([]);
  const [estadoSelecionado, setEstadoSelecionado] = useState('');
  const cidadesFiltradas = todasMinhasRegioes.filter(
    (item) => item.estado === estadoSelecionado
  );

  const [formData, setFormData] = useState({
    id_regiao: '',
    temperaturaMax: '',
    temperaturaMin: '',
    precipitacao: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState('');

  useEffect(() => {
    if (!isOpen) return;

    let ativo = true;
    async function carregarRegioesDoUsuario() {
      try {
        let usuarioAtual = usuario;
        if (!usuarioAtual) {
          const salvo = localStorage.getItem('usuario_logado');
          usuarioAtual = salvo ? JSON.parse(salvo) : null;
        }

        const vinculadas = Array.isArray(usuarioAtual?.regioes)
          ? usuarioAtual.regioes
          : [];
        const todasRegioes = await buscarRegioes();
        const regioesDisponiveis = [];

        vinculadas.forEach((vinculada) => {
          const regiao = todasRegioes.find((item) => Number(item.id) === Number(vinculada.id));
          if (!regiao) return;

          if (String(regiao.tipo).toUpperCase() === 'CIDADE') {
            const estado = todasRegioes.find(
              (item) => Number(item.id) === Number(regiao.id_regiao_pai)
            );
            if (estado) {
              regioesDisponiveis.push({
                id: regiao.id,
                cidade: regiao.nome,
                estado: estado.nome
              });
            }
          } else if (String(regiao.tipo).toUpperCase() === 'ESTADO') {
            todasRegioes
              .filter((item) =>
                String(item.tipo).toUpperCase() === 'CIDADE' &&
                Number(item.id_regiao_pai) === Number(regiao.id)
              )
              .forEach((cidade) => regioesDisponiveis.push({
                id: cidade.id,
                cidade: cidade.nome,
                estado: regiao.nome
              }));
          }
        });

        if (!ativo) return;
        setTodasMinhasRegioes(regioesDisponiveis);
        const estadosUnicos = [...new Set(regioesDisponiveis.map((item) => item.estado))];
        setEstadosDisponiveis(estadosUnicos);
        setEstadoSelecionado(estadosUnicos[0] || '');
        setFormData((prev) => ({
          ...prev,
          id_regiao: regioesDisponiveis[0]?.id.toString() || ''
        }));
        setErro(regioesDisponiveis.length
          ? ''
          : 'Nenhuma cidade vinculada à região de responsabilidade da sua conta.');
      } catch (err) {
        console.error('Erro ao carregar regiões:', err);
        if (ativo) setErro(err.response?.data?.erro || 'Falha ao carregar as regiões da sua conta.');
      }
    }

    carregarRegioesDoUsuario();
    return () => { ativo = false; };
  }, [usuario, isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro('');
    
    if (!formData.id_regiao) {
      setErro('Por favor, selecione uma cidade válida.');
      return;
    }

    const tempMax = parseFloat(formData.temperaturaMax);
    const tempMin = parseFloat(formData.temperaturaMin);

    if (tempMax < tempMin) {
      setErro('A temperatura máxima não pode ser menor que a temperatura mínima.');
      return;
    }

    if (tempMax === tempMin) {
      setErro('A temperatura máxima e a temperatura mínima não podem ser iguais.');
      return;
    }

    setLoading(true);

    try {
      await addMeteorologia(
        Number(formData.id_regiao),
        Number(usuarioId),
        hoje,
        tempMax,
        tempMin,
        parseFloat(formData.precipitacao)
      );

      alert('Dados meteorológicos cadastrados com sucesso!');
      if (onSucesso) onSucesso();
      onClose(); 
    } catch (err) {
      console.error(err);
      setErro(err.response?.data?.erro || err.response?.data?.error || 'Erro ao tentar enviar os dados.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} titulo="Lançar Dados Meteorológicos">
      
      {erro && <p className={styles.errorMsg}>{erro}</p>}

      <form onSubmit={handleSubmit} className={styles.modalForm}>
        
        <div className={styles.formGroupRow}>
          <div className={styles.formGroup}>
            <label>Estado Responsável</label>
            <select 
              value={estadoSelecionado} 
              onChange={(e) => {
                const estado = e.target.value;
                const primeiraCidade = todasMinhasRegioes.find((item) => item.estado === estado);
                setEstadoSelecionado(estado);
                setFormData((prev) => ({
                  ...prev,
                  id_regiao: primeiraCidade?.id.toString() || ''
                }));
              }}
              className={styles.selectInput}
              disabled={estadosDisponiveis.length === 0}
              required
            >
              {estadosDisponiveis.length === 0 ? (
                <option value="">Nenhum estado associado</option>
              ) : (
                estadosDisponiveis.map((estado, idx) => (
                  <option key={idx} value={estado}>{estado}</option>
                ))
              )}
            </select>
          </div>

          <div className={styles.formGroup}>
            <label>Cidade Responsável</label>
            <select 
              name="id_regiao"
              value={formData.id_regiao} 
              onChange={handleChange}
              className={styles.selectInput}
              disabled={cidadesFiltradas.length === 0}
              required
            >
              {cidadesFiltradas.length === 0 ? (
                <option value="">Selecione o estado primeiro</option>
              ) : (
                cidadesFiltradas.map((regiao) => (
                  <option key={regiao.id} value={regiao.id}>{regiao.cidade}</option>
                ))
              )}
            </select>
          </div>
        </div>

        <div className={styles.formGroup}>
          <label>Data de Hoje</label>
          <input type="text" value={hoje} disabled className={styles.disabledInput} />
        </div>

        <div className={styles.formGroupRow}>
          <div className={styles.formGroup}>
            <label>Temp. Máxima (°C)</label>
            <input type="number" name="temperaturaMax" required step="0.1" value={formData.temperaturaMax} onChange={handleChange} placeholder="Ex: 28.4" />
          </div>
          <div className={styles.formGroup}>
            <label>Temp. Mínima (°C)</label>
            <input type="number" name="temperaturaMin" required step="0.1" value={formData.temperaturaMin} onChange={handleChange} placeholder="Ex: 16.2" />
          </div>
        </div>

        <div className={styles.formGroup}>
          <label>Precipitação da Chuva (mm)</label>
          <input type="number" name="precipitacao" required step="0.1" min="0" value={formData.precipitacao} onChange={handleChange} placeholder="Ex: 5.0" />
        </div>

        <div className={styles.actions}>
          <BotaoClima variant="cinza" onClick={onClose} disabled={loading}>
            Voltar
          </BotaoClima>
          <BotaoClima type="submit" variant="azul" disabled={loading}>
            {loading ? 'Transmitindo...' : 'Salvar Dados'}
          </BotaoClima>
        </div>
      </form>
    </Modal>
  );
}