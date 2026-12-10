import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BotaoClima } from '../../components/BotaoClima/BotaoClima';
import {
  buscarAuditorias,
  aprovarAuditoria,
  rejeitarAuditoria,
  executarAuditoria
} from '../../services/auditoria';
import styles from './Auditoria.module.css';

export default function Auditoria() {
  const navigate = useNavigate();

  const [auditorias, setAuditorias] = useState([]);
  const [filtroStatus, setFiltroStatus] = useState('PENDENTE');
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState('');
  const [usuarioLogado] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem('usuario_logado') || 'null'
      );
    } catch {
      return null;
    }
  });

  async function carregarDados() {
    try {
      setLoading(true);
      setErro('');

      const dados = await buscarAuditorias();

      setAuditorias(Array.isArray(dados) ? dados : []);
    } catch (err) {
      console.error(err);
      setErro('Erro ao carregar os relatórios de auditoria.');
      setAuditorias([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    carregarDados();
  }, []);

  const handleMudarStatus = async (item, novoStatus) => {
    try {
      if (novoStatus === 'APROVADA') {
        await aprovarAuditoria(item.id);
      } else if (novoStatus === 'REJEITADA') {
        await rejeitarAuditoria(item.id);
      }

      await carregarDados();
    } catch (err) {
      console.error(err);

      alert(
        err.response?.data?.erro ||
        'Não foi possível atualizar a solicitação.'
      );
    }
  };

  const parseDescricao = descricao => {
    try {
      if (typeof descricao === 'object' && descricao !== null) {
        return descricao;
      }

      if (
        typeof descricao === 'string' &&
        descricao.trim().startsWith('{')
      ) {
        return JSON.parse(descricao);
      }
    } catch {
      return null;
    }

    return null;
  };

  const handleExecutar = async item => {
    const operacao = item.operacao?.toUpperCase();

    try {
      if (operacao === 'ALTERAR') {
        const dados = parseDescricao(item.descricao);

        if (!dados) {
          alert(
            'Não foi possível interpretar os dados da alteração aprovada.'
          );
          return;
        }

        const dadosMeteorologia = {
          temperaturaMax: dados.temperaturaMax,
          temperaturaMin: dados.temperaturaMin,
          precipitacao: dados.precipitacao
        };

        if (
          dadosMeteorologia.temperaturaMax === undefined ||
          dadosMeteorologia.temperaturaMin === undefined ||
          dadosMeteorologia.precipitacao === undefined
        ) {
          alert(
            'A solicitação não contém todos os dados necessários para alterar a meteorologia.'
          );
          return;
        }

        await executarAuditoria(item.id, dadosMeteorologia);

      } else if (operacao === 'EXCLUIR') {
        await executarAuditoria(item.id, {});

      } else {
        alert('A operação registrada nesta auditoria é inválida.');
        return;
      }

      alert(
        operacao === 'ALTERAR'
          ? 'Alteração executada com sucesso!'
          : 'Exclusão executada com sucesso!'
      );

      await carregarDados();

    } catch (err) {
      console.error(err);

      alert(
        err.response?.data?.erro ||
        'Não foi possível executar a auditoria.'
      );
    }
  };

  const auditoriasFiltradas = auditorias.filter(item =>
    item.status?.toUpperCase() === filtroStatus.toUpperCase()
  );

  return (
    <div className={styles.auditoriaContainer}>
      <div className={styles.topBar}>
        <button
          className={styles.btnVoltar}
          onClick={() => navigate('/home')}
        >
          ← Voltar
        </button>

        <div className={styles.titleWrapper}>
          <h2 className={styles.mainTitle}>Auditoria</h2>
        </div>
      </div>

      <div className={styles.tabsContainer}>
        <button
          className={`${styles.tab} ${filtroStatus === 'APROVADA' ? styles.activeTab : ''}`}
          onClick={() => setFiltroStatus('APROVADA')}
        >
          Aprovadas
        </button>

        <button
          className={`${styles.tab} ${filtroStatus === 'PENDENTE' ? styles.activeTab : ''}`}
          onClick={() => setFiltroStatus('PENDENTE')}
        >
          Pendentes
        </button>

        <button
          className={`${styles.tab} ${filtroStatus === 'REJEITADA' ? styles.activeTab : ''}`}
          onClick={() => setFiltroStatus('REJEITADA')}
        >
          Rejeitadas
        </button>

        <button
          className={`${styles.tab} ${filtroStatus === 'EXECUTADA' ? styles.activeTab : ''}`}
          onClick={() => setFiltroStatus('EXECUTADA')}
        >
          Executadas
        </button>
      </div>

      <div className={styles.contentCard}>
        {erro && (
          <p style={{ color: 'red', textAlign: 'center' }}>
            {erro}
          </p>
        )}

        <div className={styles.listaContainer}>
          {loading ? (
            <p className={styles.emptyMessage}>
              Carregando auditorias...
            </p>
          ) : auditoriasFiltradas.length > 0 ? (
            auditoriasFiltradas.map(item => {
              const dadosJson = parseDescricao(item.descricao);

              const status = item.status?.toUpperCase();
              const operacao = item.operacao?.toUpperCase();

              const isPendente = status === 'PENDENTE';
              const isAprovada = status === 'APROVADA';
              const isExecutada = status === 'EXECUTADA';

              const podeExecutar =
                isAprovada &&
                !item.data_modificacao &&
                Number(item.aprovado_por) ===
                  Number(usuarioLogado?.id);

              return (
                <div
                  key={item.id}
                  className={styles.cardAuditoria}
                >
                  <div className={styles.cardContent}>
                    <div className={styles.cardHeaderInfo}>
                      <h4 className={styles.operadorTitulo}>
                        Operador:{' '}
                        {item.usuario_nome
                          ? `${item.usuario_nome} (ID: ${item.usuario_id})`
                          : `ID ${item.usuario_id}`}
                      </h4>

                      <span className={styles.dataModificacao}>
                        📅{' '}
                        {item.criado_em
                          ? new Date(item.criado_em).toLocaleString('pt-BR')
                          : 'N/A'}
                      </span>
                    </div>

                    <div className={styles.detalhesClimaGrid}>
                      <div className={styles.dadoItem}>
                        <span className={styles.dadoLabel}>
                          Operação
                        </span>

                        <span className={styles.dadoValor}>
                          {operacao === 'ALTERAR'
                            ? '✏️ Alteração'
                            : operacao === 'EXCLUIR'
                              ? '🗑️ Exclusão'
                              : operacao}
                        </span>
                      </div>

                      <div className={styles.dadoItem}>
                        <span className={styles.dadoLabel}>
                          ID Meteorologia
                        </span>

                        <span className={styles.dadoValor}>
                          #{item.meteorologia_id}
                        </span>
                      </div>

                      {dadosJson && (
                        <>
                          {dadosJson.temperaturaMax !== undefined && (
                            <div className={styles.dadoItem}>
                              <span className={styles.dadoLabel}>
                                Temp. Máxima
                              </span>

                              <span className={styles.dadoValor}>
                                🌡️ {dadosJson.temperaturaMax}°C
                              </span>
                            </div>
                          )}

                          {dadosJson.temperaturaMin !== undefined && (
                            <div className={styles.dadoItem}>
                              <span className={styles.dadoLabel}>
                                Temp. Mínima
                              </span>

                              <span className={styles.dadoValor}>
                                🌡️ {dadosJson.temperaturaMin}°C
                              </span>
                            </div>
                          )}

                          {dadosJson.precipitacao !== undefined && (
                            <div className={styles.dadoItem}>
                              <span className={styles.dadoLabel}>
                                Precipitação
                              </span>

                              <span className={styles.dadoValor}>
                                🌧️ {dadosJson.precipitacao} mm
                              </span>
                            </div>
                          )}
                        </>
                      )}
                    </div>

                    <div className={styles.justificativaBox}>
                      <strong>Justificativa:</strong>{' '}
                      {dadosJson?.justificativa || item.descricao}
                    </div>

                    {item.aprovador_nome && (
                      <p>
                        <strong>Administrador responsável pela decisão:</strong>{' '}
                        {item.aprovador_nome}
                      </p>
                    )}

                    <div className={styles.footerCard}>
                      <span>
                        ID Meteorologia Alvo:{' '}
                        <strong>#{item.meteorologia_id}</strong>
                      </span>

                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          flexWrap: 'wrap'
                        }}
                      >
                        {isPendente && (
                          <div
                            style={{
                              display: 'flex',
                              gap: '8px'
                            }}
                          >
                            <BotaoClima
                              variant="verde"
                              onClick={() =>
                                handleMudarStatus(item, 'APROVADA')
                              }
                            >
                              ✓ Aprovar
                            </BotaoClima>

                            <BotaoClima
                              variant="vermelho"
                              onClick={() =>
                                handleMudarStatus(item, 'REJEITADA')
                              }
                            >
                              ✕ Rejeitar
                            </BotaoClima>
                          </div>
                        )}

                        {podeExecutar && (
                          <BotaoClima
                            variant="azul"
                            onClick={() => handleExecutar(item)}
                          >
                            {operacao === 'EXCLUIR'
                              ? 'Executar exclusão'
                              : 'Executar alteração'}
                          </BotaoClima>
                        )}

                        {isAprovada && !podeExecutar && (
                          <span>
                            Aguardando execução pelo administrador que aprovou.
                          </span>
                        )}

                        <span
                          className={`
                            ${styles.statusBadge}
                            ${status === 'PENDENTE' ? styles.statusPendente : ''}
                            ${status === 'APROVADA' ? styles.statusAprovado : ''}
                            ${status === 'REJEITADA' ? styles.statusRejeitado : ''}
                          `}
                        >
                          {status}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <p className={styles.emptyMessage}>
              Nenhum registro encontrado para o status "{filtroStatus}".
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
