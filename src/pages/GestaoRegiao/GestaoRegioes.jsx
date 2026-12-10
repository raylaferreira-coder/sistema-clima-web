import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  buscarRegioes,
  addRegiao,
  updateRegiao,
  deleteRegiao
} from "../../services/regiao";

import Modal from "../../components/Modal/Modal";
import styles from "./GestaoRegioes.module.css";

export default function GestaoRegioes() {
  const navigate = useNavigate();
  const [regioes, setRegioes] = useState([]);
  const [selectedId, setSelectedId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [salvando, setSalvando] = useState(false);

  const [erro, setErro] = useState("");
  const [erroFormulario, setErroFormulario] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const [formData, setFormData] = useState({
    nome: "",
    tipo: "ESTADO",
    id_regiao_pai: "",
    novaCidade: ""
  });

  const obterId = (regiao) =>
    regiao?.id ?? regiao?.id_regiao;

  const obterIdPai = (regiao) => {
    const id =
      regiao?.id_regiao_pai ??
      regiao?.regiao_pai_id ??
      regiao?.estado_id ??
      regiao?.id_estado ??
      regiao?.regiao_pai?.id ??
      regiao?.regiao_pai?.id_regiao ??
      regiao?.estado?.id ??
      regiao?.estado?.id_regiao;

    return id === null || id === undefined
      ? ""
      : String(id);
  };

  const normalizarTexto = (texto) =>
    String(texto || "")
      .trim()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();

  const carregarDados = async () => {
    setLoading(true);
    try {
      const response = await buscarRegioes();
      const lista = response?.data ?? response;

      setRegioes(Array.isArray(lista) ? lista : []);
      setErro("");

    } catch (error) {
      setErro(
        "Não foi possível carregar as regiões. Tente novamente."
      );

      console.error(error);

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let ativo = true;

    buscarRegioes()
      .then((response) => {
        if (!ativo) return;
        const lista = response?.data ?? response;
        setRegioes(Array.isArray(lista) ? lista : []);
        setErro("");
      })
      .catch((error) => {
        console.error(error);
        if (ativo) setErro("Não foi possível carregar as regiões. Tente novamente.");
      })
      .finally(() => {
        if (ativo) setLoading(false);
      });

    return () => {
      ativo = false;
    };
  }, []);

  const estadosCadastrados = regioes.filter(
    (regiao) =>
      String(regiao.tipo).toUpperCase() === "ESTADO"
  );

  const fecharModal = () => {
    setShowModal(false);
    setErroFormulario("");
  };

  const handleSelectRow = (id) => {
    setSelectedId((atual) =>
      String(atual) === String(id) ? null : id
    );
  };

  const handleOpenAddModal = () => {
    setIsEditing(false);
    setErroFormulario("");

    setFormData({
      nome: "",
      tipo: "ESTADO",
      id_regiao_pai: "",
      novaCidade: ""
    });

    setShowModal(true);
  };

  const handleOpenEditModal = () => {
    if (selectedId === null || selectedId === undefined) {
      alert("Selecione uma região na tabela para editar.");
      return;
    }

    const regiao = regioes.find(
      (item) =>
        String(obterId(item)) === String(selectedId)
    );

    if (!regiao) {
      alert("Não foi possível localizar a região selecionada.");
      return;
    }

    const tipo = String(regiao.tipo || "").toUpperCase();

    setFormData({
      nome: regiao.nome || "",
      tipo,
      id_regiao_pai:
        tipo === "CIDADE" ? obterIdPai(regiao) : "",
      novaCidade: ""
    });

    setIsEditing(true);
    setErroFormulario("");
    setShowModal(true);
  };

  const regiaoSelecionada = regioes.find(
    (regiao) =>
      String(obterId(regiao)) === String(selectedId)
  );

  const cidadesDoEstadoSelecionado =
    regiaoSelecionada &&
    String(regiaoSelecionada.tipo).toUpperCase() === "ESTADO"
      ? regioes.filter(
          (regiao) =>
            String(regiao.tipo).toUpperCase() === "CIDADE" &&
            obterIdPai(regiao) === String(selectedId)
        )
      : [];

  const cidadeDuplicada = (nome, idEstado, ignorarId = null) => {
    return regioes.some((regiao) => {
      if (
        String(regiao.tipo).toUpperCase() !== "CIDADE"
      ) {
        return false;
      }

      if (
        ignorarId !== null &&
        String(obterId(regiao)) === String(ignorarId)
      ) {
        return false;
      }

      return (
        normalizarTexto(regiao.nome) === normalizarTexto(nome) &&
        obterIdPai(regiao) === String(idEstado)
      );
    });
  };

  const validarFormulario = () => {
    const nome = formData.nome.trim();

    if (!nome) {
      return formData.tipo === "ESTADO"
        ? "Informe o nome do estado."
        : "Informe o nome da cidade.";
    }

    if (nome.length < 2) {
      return "O nome precisa ter pelo menos 2 caracteres.";
    }

    if (formData.tipo === "CIDADE") {
      if (!formData.id_regiao_pai) {
        return "Selecione o estado responsável pela cidade.";
      }

      if (
        !estadosCadastrados.some(
          (estado) =>
            String(obterId(estado)) ===
            String(formData.id_regiao_pai)
        )
      ) {
        return "O estado selecionado não foi encontrado.";
      }
    }

    const duplicada = regioes.some((regiao) => {
      const mesmoId =
        String(obterId(regiao)) === String(selectedId);

      if (isEditing && mesmoId) return false;

      const mesmoNome =
        normalizarTexto(regiao.nome) ===
        normalizarTexto(nome);

      const mesmoTipo =
        String(regiao.tipo).toUpperCase() === formData.tipo;

      if (!mesmoNome || !mesmoTipo) return false;

      if (formData.tipo === "ESTADO") {
        return true;
      }

      return obterIdPai(regiao) ===
        String(formData.id_regiao_pai);
    });

    if (duplicada) {
      return formData.tipo === "ESTADO"
        ? "Este estado já está cadastrado."
        : "Esta cidade já está cadastrada neste estado.";
    }

    if (
      isEditing &&
      formData.tipo === "ESTADO" &&
      formData.novaCidade.trim()
    ) {
      if (formData.novaCidade.trim().length < 2) {
        return "O nome da nova cidade precisa ter pelo menos 2 caracteres.";
      }

      if (
        cidadeDuplicada(
          formData.novaCidade,
          selectedId
        )
      ) {
        return "Esta cidade já está cadastrada neste estado.";
      }
    }

    return "";
  };

  const handleSave = async (e) => {
    e.preventDefault();

    setErroFormulario("");

    const mensagem = validarFormulario();

    if (mensagem) {
      setErroFormulario(mensagem);
      return;
    }

    setSalvando(true);

    try {
      const nome = formData.nome.trim();
      const tipo = formData.tipo;

      const idPai =
        tipo === "CIDADE"
          ? Number(formData.id_regiao_pai)
          : null;

      if (isEditing) {
        await updateRegiao(
          selectedId,
          nome,
          tipo,
          idPai
        );

        if (
          tipo === "ESTADO" &&
          formData.novaCidade.trim()
        ) {
          await addRegiao(
            formData.novaCidade.trim(),
            "CIDADE",
            Number(selectedId)
          );
        }

      } else {
        await addRegiao(
          nome,
          tipo,
          idPai
        );
      }

      fecharModal();
      setSelectedId(null);

      await carregarDados();

    } catch (error) {
      const mensagemApi =
        error?.response?.data?.erro ||
        error?.response?.data?.message ||
        error?.response?.data?.mensagem;

      setErroFormulario(
        mensagemApi ||
        "Não foi possível salvar. Verifique os dados e tente novamente."
      );

      console.error(error);

    } finally {
      setSalvando(false);
    }
  };

  const handleDelete = async () => {
    if (selectedId === null || selectedId === undefined) {
      alert("Selecione uma região para excluir.");
      return;
    }

    const regiao = regioes.find(
      (item) =>
        String(obterId(item)) === String(selectedId)
    );

    if (!regiao) {
      alert("Região não encontrada.");
      return;
    }

    const tipo = String(regiao.tipo).toUpperCase();

    const confirmacao = window.confirm(
      `Deseja realmente excluir "${regiao.nome}"?`
    );

    if (!confirmacao) return;

    try {
      await deleteRegiao(selectedId);

      setSelectedId(null);

      alert("Região excluída com sucesso.");

      await carregarDados();

    } catch (error) {
      const status = error?.response?.status;

      const mensagemApi =
        error?.response?.data?.erro ||
        error?.response?.data?.message ||
        error?.response?.data?.mensagem ||
        "";

      const mensagem = normalizarTexto(mensagemApi);

      if (
        status === 409 ||
        mensagem.includes("filha") ||
        mensagem.includes("vinculad") ||
        mensagem.includes("relacionad") ||
        mensagem.includes("possui cidades")
      ) {
        alert(
          tipo === "ESTADO"
            ? "Não é possível excluir este estado porque existem cidades vinculadas a ele. Altere ou exclua as cidades primeiro."
            : "Não é possível excluir esta cidade porque existem registros vinculados a ela."
        );

      } else if (status === 404) {
        alert("Esta região não foi encontrada. Atualize a lista.");
        await carregarDados();

      } else {
        alert(
          mensagemApi ||
          "Não foi possível excluir esta região. Tente novamente."
        );
      }

      console.error(error);
    }
  };

  const resolverNomeEstadoPai = (regiao) => {
    if (
      String(regiao.tipo).toUpperCase() === "ESTADO"
    ) {
      return regiao.nome;
    }

    const idPai = obterIdPai(regiao);

    const estado = estadosCadastrados.find(
      (item) =>
        String(obterId(item)) === idPai
    );

    return estado?.nome || "Estado não vinculado";
  };

  const regioesOrdenadas = () => {
    const estados = [...estadosCadastrados].sort(
      (a, b) =>
        String(a.nome).localeCompare(
          String(b.nome),
          "pt-BR"
        )
    );

    const cidades = regioes.filter(
      (regiao) =>
        String(regiao.tipo).toUpperCase() === "CIDADE"
    );

    const resultado = [];

    estados.forEach((estado) => {
      const idEstado = String(obterId(estado));

      resultado.push(estado);

      const cidadesDoEstado = cidades
        .filter(
          (cidade) =>
            obterIdPai(cidade) === idEstado
        )
        .sort((a, b) =>
          String(a.nome).localeCompare(
            String(b.nome),
            "pt-BR"
          )
        );

      resultado.push(...cidadesDoEstado);
    });

    const cidadesSemEstado = cidades
      .filter(
        (cidade) =>
          !estados.some(
            (estado) =>
              String(obterId(estado)) ===
              obterIdPai(cidade)
          )
      )
      .sort((a, b) =>
        String(a.nome).localeCompare(
          String(b.nome),
          "pt-BR"
        )
      );

    resultado.push(...cidadesSemEstado);

    return resultado;
  };

  return (
    <div className={styles.gestaoContainer}>

      <h1 className={styles.gestaoTitulo}>
        GESTÃO DE REGIÕES
      </h1>

      {erro && (
        <div className={styles.gestaoErro}>
          {erro}
        </div>
      )}

      <div className={styles.gestaoContent}>

        <aside className={styles.gestaoSidebar}>

          <button
            type="button"
            className={styles.btnAction}
            onClick={() => navigate('/home')}
          >
            ← Voltar
          </button>

          <button
            type="button"
            className={styles.btnAction}
            onClick={handleOpenAddModal}
          >
            Adicionar
          </button>

          <button
            type="button"
            className={styles.btnAction}
            onClick={handleOpenEditModal}
          >
            Editar
          </button>

          <button
            type="button"
            className={styles.btnActionDelete}
            onClick={handleDelete}
          >
            Excluir
          </button>

        </aside>

        <main className={styles.gestaoMain}>

          {loading ? (
            <div className={styles.loadingTxt}>
              Carregando regiões...
            </div>
          ) : (

            <div className={styles.tableWrapper}>

              <table className={styles.regioesTabela}>

                <thead>
                  <tr>
                    <th>ESTADO</th>
                    <th>CIDADE</th>
                  </tr>
                </thead>

                <tbody>

                  {regioes.length === 0 ? (
                    <tr>
                      <td colSpan="2">
                        Nenhuma região cadastrada.
                      </td>
                    </tr>
                  ) : (

                    regioesOrdenadas().map((regiao) => {
                      const id = obterId(regiao);

                      const ehEstado =
                        String(regiao.tipo).toUpperCase() === "ESTADO";

                      return (
                        <tr
                          key={id}
                          className={
                            String(selectedId) === String(id)
                              ? styles.rowSelected
                              : ""
                          }
                          onClick={() => handleSelectRow(id)}
                        >

                          <td>
                            {ehEstado
                              ? regiao.nome
                              : resolverNomeEstadoPai(regiao)}
                          </td>

                          <td>
                            {ehEstado ? "-" : regiao.nome}
                          </td>

                        </tr>
                      );
                    })

                  )}

                </tbody>

              </table>

            </div>

          )}

        </main>

      </div>


      <Modal
        isOpen={showModal}
        onClose={fecharModal}
        titulo={
          isEditing
            ? "Editar Região"
            : "Adicionar Região"
        }
      >

        <form
          className={styles.formularioRegiao}
          onSubmit={handleSave}
        >


          {!isEditing && (
            <div className={styles.formGroup}>

              <label htmlFor="tipoRegiao">
                Tipo de região
              </label>

              <select
                id="tipoRegiao"
                value={formData.tipo}
                onChange={(e) => {
                  setFormData({
                    nome: "",
                    tipo: e.target.value,
                    id_regiao_pai: "",
                    novaCidade: ""
                  });

                  setErroFormulario("");
                }}
              >
                <option value="ESTADO">ESTADO</option>
                <option value="CIDADE">CIDADE</option>
              </select>

            </div>
          )}


          {formData.tipo === "CIDADE" && (
            <div className={styles.formGroup}>

              <label htmlFor="estadoRegiao">
                Estado responsável
              </label>

              <select
                id="estadoRegiao"
                value={formData.id_regiao_pai}
                onChange={(e) => {
                  setFormData((atual) => ({
                    ...atual,
                    id_regiao_pai: e.target.value
                  }));

                  setErroFormulario("");
                }}
                required
              >

                <option value="">
                  Selecione o estado
                </option>

                {estadosCadastrados
                  .slice()
                  .sort((a, b) =>
                    String(a.nome).localeCompare(
                      String(b.nome),
                      "pt-BR"
                    )
                  )
                  .map((estado) => (
                    <option
                      key={obterId(estado)}
                      value={String(obterId(estado))}
                    >
                      {estado.nome}
                    </option>
                  ))}

              </select>

            </div>
          )}


          <div className={styles.formGroup}>

            <label htmlFor="nomeRegiao">
              {formData.tipo === "ESTADO"
                ? "Nome do estado"
                : "Nome da cidade"}
            </label>

            <input
              id="nomeRegiao"
              type="text"
              value={formData.nome}
              onChange={(e) => {
                setFormData((atual) => ({
                  ...atual,
                  nome: e.target.value
                }));

                setErroFormulario("");
              }}
              placeholder={
                formData.tipo === "ESTADO"
                  ? "Digite o nome do estado"
                  : "Digite o nome da cidade"
              }
              maxLength={100}
              required
            />

          </div>


          {isEditing &&
            formData.tipo === "ESTADO" &&
            cidadesDoEstadoSelecionado.length === 0 && (

              <div className={styles.formGroup}>

                <label htmlFor="novaCidade">
                  Criar cidade vinculada (opcional)
                </label>

                <input
                  id="novaCidade"
                  type="text"
                  value={formData.novaCidade}
                  onChange={(e) => {
                    setFormData((atual) => ({
                      ...atual,
                      novaCidade: e.target.value
                    }));

                    setErroFormulario("");
                  }}
                  placeholder="Digite o nome da cidade"
                  maxLength={100}
                />

              </div>
            )}


          {erroFormulario && (
            <div
              className={styles.erroFormulario}
              role="alert"
            >
              {erroFormulario}
            </div>
          )}


          <div className={styles.modalActions}>

            <button
              type="button"
              className={styles.btnCancel}
              onClick={fecharModal}
              disabled={salvando}
            >
              Voltar
            </button>

            <button
              type="submit"
              className={styles.btnSave}
              disabled={
                salvando ||
                (
                  formData.tipo === "CIDADE" &&
                  estadosCadastrados.length === 0
                )
              }
            >
              {salvando ? "Salvando..." : "Salvar"}
            </button>

          </div>

        </form>

      </Modal>

    </div>
  );
}
