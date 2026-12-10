
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  buscarUsuario,
  deleteUsuario,
  updateUsuario
} from '../../services/usuario';
import { buscarRegioes } from '../../services/regiao';
import styles from './GestaoUsuario.module.css';
import Modal from '../../components/Modal/Modal';
import CadastroUsuario from '../CadastroUsuario/CadastroUsuario';

export default function GestaoUsuario() {
  const navigate = useNavigate();

  const [termoBusca, setTermoBusca] = useState('');
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [salvandoEdicao, setSalvandoEdicao] = useState(false);
  const [erro, setErro] = useState('');

  const [modalAberto, setModalAberto] = useState(false);
  const [modalExcluirAberto, setModalExcluirAberto] = useState(false);
  const [usuarioParaExcluir, setUsuarioParaExcluir] = useState(null);

  const [modalEditarAberto, setModalEditarAberto] = useState(false);
  const [usuarioParaEditar, setUsuarioParaEditar] = useState(null);

  const [nomeEdit, setNomeEdit] = useState('');
  const [emailEdit, setEmailEdit] = useState('');
  const [funcaoEdit, setFuncaoEdit] = useState('OPERADOR');
  const [regiaoSelecionadaId, setRegiaoSelecionadaId] = useState('');
  const [listaRegioesBanco, setListaRegioesBanco] = useState([]);

  const carregarUsuarios = async () => {
    setLoading(true);

    try {
      const dados = await buscarUsuario();

      console.log('Usuários retornados pela API:', dados);

      setUsuarios(dados);
      setErro('');
    } catch (err) {
      console.error('Erro ao carregar usuários:', err);
      setErro('Erro ao carregar a lista de usuários.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let ativo = true;

    buscarUsuario()
      .then((dados) => {
        if (ativo) {
          console.log('Usuários retornados pela API:', dados);
          setUsuarios(dados);
          setErro('');
        }
      })
      .catch((err) => {
        console.error('Erro ao carregar usuários:', err);

        if (ativo) {
          setErro('Erro ao carregar a lista de usuários.');
        }
      })
      .finally(() => {
        if (ativo) {
          setLoading(false);
        }
      });

    buscarRegioes()
      .then((regioes) => {
        if (ativo) {
          setListaRegioesBanco(regioes || []);
        }
      })
      .catch((err) => {
        console.error('Erro ao carregar regiões:', err);
      });

    return () => {
      ativo = false;
    };
  }, []);

  const normalizarFuncao = (funcao) => {
    return String(funcao || '')
      .trim()
      .toUpperCase()
      .split('.')
      .pop();
  };

  const usuariosFiltrados = usuarios.filter((u) => {
    const funcaoNormalizada = normalizarFuncao(u.funcao);

    const naoEhAdmin = funcaoNormalizada !== 'ADMINISTRADOR';

    const busca = termoBusca.trim().toLowerCase();

    const correspondeBusca =
      (u.nome && u.nome.toLowerCase().includes(busca)) ||
      (u.email && u.email.toLowerCase().includes(busca)) ||
      (u.funcao && String(u.funcao).toLowerCase().includes(busca));

    return naoEhAdmin && correspondeBusca;
  });

  const obterRegiaoDoUsuario = (usuario) => {
    if (!usuario) return null;

    if (usuario.regiao) {
      return usuario.regiao;
    }

    if (usuario.regioes && usuario.regioes.length > 0) {
      return usuario.regioes[0];
    }

    if (usuario.id_regiao) {
      return listaRegioesBanco.find(
        (regiao) => Number(regiao.id) === Number(usuario.id_regiao)
      ) || null;
    }

    return null;
  };

  const obterNomeRegiao = (regiao) => {
    if (!regiao) return 'Região não identificada';

    const nome = regiao.nome || regiao.cidade || regiao.estado || 'Região';
    const tipo = regiao.tipo;

    return tipo
      ? `${nome} (${String(tipo).toUpperCase()})`
      : nome;
  };

  const obterIdRegiao = (usuario) => {
    if (!usuario) return '';

    if (usuario.id_regiao) {
      return String(usuario.id_regiao);
    }

    if (usuario.regiao?.id) {
      return String(usuario.regiao.id);
    }

    if (usuario.regioes && usuario.regioes.length > 0) {
      return String(usuario.regioes[0].id || '');
    }

    return '';
  };

  const abrirModalExcluir = (user) => {
    setUsuarioParaExcluir(user);
    setModalExcluirAberto(true);
  };

  const confirmarExclusao = async () => {
    if (!usuarioParaExcluir) return;

    try {
      await deleteUsuario(usuarioParaExcluir.id);

      setUsuarios((anteriores) =>
        anteriores.filter((u) => u.id !== usuarioParaExcluir.id)
      );

      setModalExcluirAberto(false);
      setUsuarioParaExcluir(null);
    } catch (err) {
      console.error(
        'Erro ao excluir usuário:',
        err.response?.data || err
      );

      alert(
        err.response?.data?.erro ||
        'Erro ao excluir o usuário.'
      );
    }
  };

  const abrirModalEditar = (user) => {
    setUsuarioParaEditar(user);

    setNomeEdit(user.nome || '');
    setEmailEdit(user.email || '');
    setFuncaoEdit(normalizarFuncao(user.funcao) || 'OPERADOR');
    setRegiaoSelecionadaId(obterIdRegiao(user));

    setModalEditarAberto(true);
  };

  const obterRegiaoAtualTexto = () => {
    const regiao = obterRegiaoDoUsuario(usuarioParaEditar);

    if (!regiao) {
      return 'Nenhuma região vinculada';
    }

    return obterNomeRegiao(regiao);
  };

  const handleSalvarEdicao = async (e) => {
    e.preventDefault();

    if (!usuarioParaEditar) return;

    if (!regiaoSelecionadaId) {
      alert('Selecione uma região.');
      return;
    }

    try {
      setSalvandoEdicao(true);

      const dadosAtualizados = {
        funcao: funcaoEdit,
        id_regiao: Number(regiaoSelecionadaId)
      };

      console.log('Atualizando usuário:', usuarioParaEditar.id);
      console.log('Dados enviados para a API:', dadosAtualizados);

      await updateUsuario(
        usuarioParaEditar.id,
        dadosAtualizados
      );


      await carregarUsuarios();

      setModalEditarAberto(false);
      setUsuarioParaEditar(null);

      alert('Usuário atualizado com sucesso!');

    } catch (err) {
      console.error(
        'Erro ao atualizar usuário:',
        err.response?.data || err
      );

      const dadosErro = err.response?.data;

      const mensagemErro =
        dadosErro?.erro ||
        dadosErro?.error ||
        dadosErro?.mensagem ||
        (Array.isArray(dadosErro?.erros)
          ? dadosErro.erros.join('\n')
          : null) ||
        'Erro ao atualizar o usuário.';

      alert(mensagemErro);

    } finally {
      setSalvandoEdicao(false);
    }
  };

  return (
    <div className={styles.gestaoContainer}>

      <div className={styles.topBar}>
        <button
          className={styles.btnVoltar}
          onClick={() => navigate('/home')}
        >
          ← Voltar
        </button>

        <div className={styles.titleWrapper}>
          <h1 className={styles.mainTitle}>Gestão Usuário</h1>
        </div>
      </div>

      <div className={styles.contentCard}>
        <div className={styles.searchSection}>
          <div className={styles.searchBarWrapper}>
            <span className={styles.searchIcon}>🔍</span>

            <input
              type="text"
              placeholder="Pesquisar por nome, e-mail ou função..."
              value={termoBusca}
              onChange={(e) => setTermoBusca(e.target.value)}
              className={styles.inputSearchCentered}
            />
          </div>

          <button
            className={styles.btnNovo}
            onClick={() => setModalAberto(true)}
          >
            + Novo
          </button>
        </div>

        <div className={styles.tableWrapper}>
          {loading ? (
            <div className={styles.emptyRow}>
              Carregando usuários...
            </div>
          ) : erro ? (
            <div
              className={styles.emptyRow}
              style={{ color: '#ef4444' }}
            >
              {erro}
            </div>
          ) : (
            <table className={styles.userTable}>
              <thead>
                <tr>
                  <th>Nome / Operador</th>
                  <th>E-mail</th>
                  <th>Função</th>
                  <th style={{ textAlign: 'center' }}>Ações</th>
                </tr>
              </thead>

              <tbody>
                {usuariosFiltrados.length > 0 ? (
                  usuariosFiltrados.map((user) => (
                    <tr key={user.id}>
                      <td className={styles.userNameCell}>
                        {user.nome}
                      </td>

                      <td>{user.email}</td>

                      <td>{user.funcao}</td>

                      <td className={styles.actionsCell}>
                        <button
                          className={styles.btnEditar}
                          onClick={() => abrirModalEditar(user)}
                          title="Editar"
                        >
                          ✏️ Editar
                        </button>

                        <button
                          className={styles.btnExcluir}
                          onClick={() => abrirModalExcluir(user)}
                          title="Excluir"
                        >
                          🗑️ Excluir
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className={styles.emptyRow}>
                      Nenhum usuário encontrado.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <Modal
        isOpen={modalAberto}
        onClose={() => setModalAberto(false)}
        titulo="Cadastrar Novo Usuário"
      >
        <CadastroUsuario
          onSuccess={carregarUsuarios}
          onClose={() => setModalAberto(false)}
        />
      </Modal>

      <Modal
        isOpen={modalEditarAberto}
        onClose={() => setModalEditarAberto(false)}
        titulo="Editar Usuário e Região"
      >
        <form
          onSubmit={handleSalvarEdicao}
          style={{
            padding: '10px 0',
            maxHeight: '75vh',
            overflowY: 'auto'
          }}
        >

          <div style={{ marginBottom: '16px' }}>
            <label
              style={{
                display: 'block',
                marginBottom: '6px',
                fontWeight: 'bold'
              }}
            >
              Nome Completo (Somente leitura)
            </label>

            <input
              type="text"
              value={nomeEdit}
              disabled
              style={{
                width: '100%',
                padding: '10px',
                borderRadius: '6px',
                border: '1px solid #cbd5e1',
                backgroundColor: '#f1f5f9',
                color: '#64748b',
                boxSizing: 'border-box',
                cursor: 'not-allowed'
              }}
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label
              style={{
                display: 'block',
                marginBottom: '6px',
                fontWeight: 'bold'
              }}
            >
              E-mail (Somente leitura)
            </label>

            <input
              type="email"
              value={emailEdit}
              disabled
              style={{
                width: '100%',
                padding: '10px',
                borderRadius: '6px',
                border: '1px solid #cbd5e1',
                backgroundColor: '#f1f5f9',
                color: '#64748b',
                boxSizing: 'border-box',
                cursor: 'not-allowed'
              }}
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label
              style={{
                display: 'block',
                marginBottom: '6px',
                fontWeight: 'bold'
              }}
            >
              Função
            </label>

            <select
              value={funcaoEdit}
              onChange={(e) => setFuncaoEdit(e.target.value)}
              style={{
                width: '100%',
                padding: '10px',
                borderRadius: '6px',
                border: '1px solid #cbd5e1',
                boxSizing: 'border-box'
              }}
            >
              <option value="OPERADOR">Operador</option>
              <option value="ADMINISTRADOR">Administrador</option>
            </select>
          </div>

          <hr
            style={{
              margin: '20px 0',
              borderColor: '#e2e8f0'
            }}
          />

          <div
            style={{
              backgroundColor: '#eff6ff',
              border: '1px solid #bfdbfe',
              borderRadius: '8px',
              padding: '12px 16px',
              marginBottom: '16px'
            }}
          >
            <p
              style={{
                margin: '0 0 4px 0',
                fontSize: '0.85rem',
                color: '#1e40af',
                fontWeight: '700',
                textTransform: 'uppercase'
              }}
            >
              📍 Região Atual Responsável:
            </p>

            <p
              style={{
                margin: 0,
                fontSize: '0.95rem',
                color: '#1e3a8a',
                fontWeight: '600'
              }}
            >
              {obterRegiaoAtualTexto()}
            </p>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label
              style={{
                display: 'block',
                marginBottom: '6px',
                fontWeight: 'bold'
              }}
            >
              Selecionar Nova Região do Banco
            </label>

            <select
              value={regiaoSelecionadaId}
              onChange={(e) => setRegiaoSelecionadaId(e.target.value)}
              style={{
                width: '100%',
                padding: '10px',
                borderRadius: '6px',
                border: '1px solid #cbd5e1',
                boxSizing: 'border-box'
              }}
              required
            >
              <option value="">
                Selecione uma região cadastrada
              </option>

              {listaRegioesBanco.map((reg) => (
                <option key={reg.id} value={reg.id}>
                  {obterNomeRegiao(reg)}
                </option>
              ))}
            </select>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              gap: '16px',
              marginTop: '24px'
            }}
          >
            <button
              type="button"
              onClick={() => setModalEditarAberto(false)}
              className={styles.btnModalCancelar}
              disabled={salvandoEdicao}
            >
              Cancelar
            </button>

            <button
              type="submit"
              className={styles.btnModalOkay}
              disabled={salvandoEdicao}
            >
              {salvandoEdicao ? 'Salvando...' : 'Salvar Alterações'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={modalExcluirAberto}
        onClose={() => setModalExcluirAberto(false)}
        titulo="Confirmação de Exclusão"
      >
        <div className={styles.modalDeleteContent}>
          <p className={styles.modalDeleteText}>
            Tem certeza que quer excluir o usuário{' '}
            <strong>{usuarioParaExcluir?.nome}</strong>? Se sim aperte okay.
          </p>

          <div className={styles.modalDeleteActions}>
            <button
              type="button"
              onClick={() => setModalExcluirAberto(false)}
              className={styles.btnModalCancelar}
            >
              Cancelar
            </button>

            <button
              type="button"
              onClick={confirmarExclusao}
              className={styles.btnModalOkay}
            >
              Okay
            </button>
          </div>
        </div>
      </Modal>

    </div>
  );
}
