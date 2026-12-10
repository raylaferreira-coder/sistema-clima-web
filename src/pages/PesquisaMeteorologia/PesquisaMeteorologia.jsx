import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  buscarMeteorologia,
  deleteMeteorologia
} from '../../services/meteorologia';

import { addAuditoria } from '../../services/auditoria';

import { BotaoClima } from '../../components/BotaoClima/BotaoClima';
import Modal from '../../components/Modal/Modal';
import EditarClima from '../EditarClima/EditarClima';

import styles from './PesquisaMeteorologia.module.css';

const LIMITE_HORAS = 24;
const LIMITE_MILISSEGUNDOS = LIMITE_HORAS * 60 * 60 * 1000;

function podeAlterarDiretamente(criadoEm, agora = Date.now()) {
  if (!criadoEm) return false;

  const dataCriacao = new Date(criadoEm).getTime();

  if (Number.isNaN(dataCriacao)) return false;

  const diferenca = agora - dataCriacao;

  return diferenca >= 0 && diferenca <= LIMITE_MILISSEGUNDOS;
}

function formatarData(data) {
  if (!data) return '';

  const [ano, mes, dia] = String(data).split('-');

  return ano && mes && dia
    ? `${dia}/${mes}/${ano}`
    : data;
}

function formatarDataHora(data) {
  if (!data) return 'Não informado';

  const dataObj = new Date(data);

  if (Number.isNaN(dataObj.getTime())) {
    return 'Não informado';
  }

  return dataObj.toLocaleString('pt-BR');
}

export default function PesquisaMeteorologia() {
  const navigate = useNavigate();

  const usuarioId = localStorage.getItem('usuario_id');

  const [historicoCompleto, setHistoricoCompleto] = useState([]);
  const [historicoFiltrado, setHistoricoFiltrado] = useState([]);

  const [filtroData, setFiltroData] = useState('');
  const [dataInicio, setDataInicio] = useState('');
  const [dataFim, setDataFim] = useState('');

  const [paginaAtual, setPaginaAtual] = useState(1);
  const itensPorPagina = 30;

  const [modalEdicaoAberto, setModalEdicaoAberto] = useState(false);
  const [registroSelecionado, setRegistroSelecionado] = useState(null);

  const [loading, setLoading] = useState(true);
  const [excluindoId, setExcluindoId] = useState(null);
  const [erro, setErro] = useState('');

  const [agora, setAgora] = useState(Date.now());

  useEffect(() => {
    const intervalo = setInterval(() => {
      setAgora(Date.now());
    }, 1000);

    return () => clearInterval(intervalo);
  }, []);

  const carregarHistorico = async () => {
    setLoading(true);

    try {
      const dados = await buscarMeteorologia();

      const lista = Array.isArray(dados) ? dados : [];

      const meusDados = lista.filter((item) => {
        const itemUser = item.usuario_id ?? item.usuarioId;

        return Number(itemUser) === Number(usuarioId);
      });

      const dadosFormatadosOrdenados = meusDados
        .map((item) => ({
          ...item,
          dataFormatada: formatarData(item.data)
        }))
        .sort((a, b) => {
          return String(b.data || '').localeCompare(String(a.data || ''));
        });

      setHistoricoCompleto(dadosFormatadosOrdenados);
      setHistoricoFiltrado(dadosFormatadosOrdenados);
      setErro('');
    } catch (err) {
      console.error('Erro ao carregar histórico:', err);

      setErro(
        err.response?.data?.erro ||
        'Erro ao carregar o histórico de medições.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregarHistorico();
  }, []);

  useEffect(() => {
    let resultado = [...historicoCompleto];

    if (filtroData) {
      resultado = resultado.filter((item) =>
        item.dataFormatada?.includes(filtroData)
      );
    }

    if (dataInicio) {
      resultado = resultado.filter(
        (item) => item.data && item.data >= dataInicio
      );
    }

    if (dataFim) {
      resultado = resultado.filter(
        (item) => item.data && item.data <= dataFim
      );
    }

    setHistoricoFiltrado(resultado);
    setPaginaAtual(1);
  }, [filtroData, dataInicio, dataFim, historicoCompleto]);

  const totalPaginas = Math.ceil(
    historicoFiltrado.length / itensPorPagina
  );

  const dadosPaginados = useMemo(() => {
    const inicio = (paginaAtual - 1) * itensPorPagina;

    return historicoFiltrado.slice(
      inicio,
      inicio + itensPorPagina
    );
  }, [historicoFiltrado, paginaAtual]);

  const handleAbrirEdicao = (registro) => {
    setRegistroSelecionado(registro);
    setModalEdicaoAberto(true);
  };

  const handleFecharEdicao = () => {
    setModalEdicaoAberto(false);
    setRegistroSelecionado(null);
  };

  const handleSucessoEdicao = async () => {
    await carregarHistorico();

    setRegistroSelecionado(null);
    setModalEdicaoAberto(false);
  };

  const handleExcluir = async (registro) => {
    const dentroDoPrazo = podeAlterarDiretamente(
      registro.criado_em,
      Date.now()
    );

    const mensagem = dentroDoPrazo
      ? `Deseja realmente excluir a medição de ${registro.dataFormatada}?`
      : `Este registro ultrapassou 24 horas. Deseja solicitar a exclusão da medição de ${registro.dataFormatada} por auditoria?`;

    const confirmar = window.confirm(mensagem);

    if (!confirmar) return;

    setExcluindoId(registro.id);
    setErro('');

    try {
      if (dentroDoPrazo) {
        await deleteMeteorologia(registro.id);

        alert('Registro meteorológico excluído com sucesso!');
      } else {
        await addAuditoria({
          meteorologia_id: Number(registro.id),
          descricao: 'Solicitação de exclusão do registro meteorológico.',
          operacao: 'EXCLUIR'
        });

        alert(
          'Solicitação de exclusão enviada ao administrador! O registro permanecerá no sistema até a aprovação e execução da auditoria.'
        );
      }

      await carregarHistorico();
    } catch (err) {
      console.error('Erro ao excluir ou solicitar exclusão:', err);

      setErro(
        err.response?.data?.erro ||
        err.response?.data?.error ||
        'Não foi possível realizar a operação.'
      );
    } finally {
      setExcluindoId(null);
    }
  };

  return (
    <div className={styles.pesquisaContainer}>
      <header className={styles.pesquisaHeader}>
        <div className={styles.headerTop}>
          <button
            type="button"
            className={styles.btnVoltar}
            onClick={() => navigate('/home')}
          >
            ← Voltar
          </button>

          <div>
            <h1 className={styles.title}>
              Consulta de Medições Anteriores
            </h1>

            <p className={styles.subtitle}>
              Gerencie os registros climáticos lançados por você
            </p>
          </div>
        </div>
      </header>

      <section className={styles.filterSectionCentralized}>
        <div className={styles.searchBarWrapper}>
          <span className={styles.searchIcon}>🔍</span>

          <input
            type="text"
            placeholder="Pesquisar por data (Ex: 19/10/2026)..."
            value={filtroData}
            onChange={(e) => setFiltroData(e.target.value)}
            className={styles.inputSearchCentered}
          />
        </div>

        <div className={styles.rangeFilterGroup}>
          <div className={styles.filterField}>
            <label htmlFor="dataInicio">De (Data Inicial):</label>

            <input
              id="dataInicio"
              type="date"
              value={dataInicio}
              onChange={(e) => setDataInicio(e.target.value)}
              className={styles.datePickerInput}
            />
          </div>

          <div className={styles.filterField}>
            <label htmlFor="dataFim">Até (Data Final):</label>

            <input
              id="dataFim"
              type="date"
              value={dataFim}
              onChange={(e) => setDataFim(e.target.value)}
              className={styles.datePickerInput}
            />
          </div>
        </div>
      </section>

      {erro && (
        <div className={styles.errorBox}>
          {erro}
        </div>
      )}

      {loading ? (
        <div className={styles.loadingBox}>
          Carregando histórico de medições...
        </div>
      ) : historicoFiltrado.length === 0 ? (
        <div className={styles.emptyBox}>
          Nenhum registro meteorológico encontrado para os filtros aplicados.
        </div>
      ) : (
        <>
          <div className={styles.tableWrapper}>
            <table className={styles.dataTable}>
              <thead>
                <tr>
                  <th>Data</th>
                  <th>Região ID</th>
                  <th>Temp. Máxima</th>
                  <th>Temp. Mínima</th>
                  <th>Precipitação</th>
                  <th>Criado em</th>
                  <th style={{ textAlign: 'center' }}>Ações</th>
                </tr>
              </thead>

              <tbody>
                {dadosPaginados.map((item) => (
                  <tr key={item.id}>
                    <td className={styles.dateCell}>
                      {item.dataFormatada}
                    </td>

                    <td>
                      {item.regiao_id || item.id_regiao}
                    </td>

                    <td className={styles.tempMax}>
                      {item.temperaturaMax}°C
                    </td>

                    <td className={styles.tempMin}>
                      {item.temperaturaMin}°C
                    </td>

                    <td>
                      {item.precipitacao} mm
                    </td>

                    <td>
                      {formatarDataHora(item.criado_em)}
                    </td>

                    <td style={{ textAlign: 'center' }}>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'center',
                          alignItems: 'center',
                          gap: '8px'
                        }}
                      >
                        <BotaoClima
                          type="button"
                          variant="laranja"
                          onClick={() => handleAbrirEdicao(item)}
                          ariaLabel="Editar este registro"
                        >
                          ✏️ Editar
                        </BotaoClima>

                        <BotaoClima
                          type="button"
                          variant="cinza"
                          onClick={() => handleExcluir(item)}
                          disabled={excluindoId === item.id}
                          ariaLabel="Excluir ou solicitar exclusão deste registro"
                        >
                          {excluindoId === item.id
                            ? '⏳'
                            : '🗑️'}
                        </BotaoClima>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className={styles.paginationWrapper}>
            <BotaoClima
              type="button"
              variant="cinza"
              disabled={paginaAtual === 1}
              onClick={() => setPaginaAtual((p) => p - 1)}
            >
              ← Anterior
            </BotaoClima>

            <span className={styles.paginationInfo}>
              Página <strong>{paginaAtual}</strong> de{' '}
              <strong>{totalPaginas || 1}</strong> (
              {historicoFiltrado.length} registros)
            </span>

            <BotaoClima
              type="button"
              variant="cinza"
              disabled={paginaAtual >= totalPaginas}
              onClick={() => setPaginaAtual((p) => p + 1)}
            >
              Próxima →
            </BotaoClima>
          </div>
        </>
      )}

      <Modal
        isOpen={modalEdicaoAberto}
        onClose={handleFecharEdicao}
        titulo="Alterar Medição Existente"
      >
        <EditarClima
          registro={registroSelecionado}
          onClose={handleFecharEdicao}
          onSucesso={handleSucessoEdicao}
        />
      </Modal>
    </div>
  );
}
