import React, { useEffect, useState } from "react";
import {
  buscarUsuarioPorId,
  updateUsuario
} from "../../services/usuario";

import {
  buscarEnderecoPorId,
  updateEndereco
} from "../../services/endereco";

import styles from "./MeuPerfil.module.css";

export default function MeuPerfil({ usuarioId , onUsuarioAtualizado }) {
  const [usuario, setUsuario] = useState(null);
  const [endereco, setEndereco] = useState(null);

  const [dadosUsuario, setDadosUsuario] = useState({
    nome: "",
    email: ""
  });

  const [dadosEndereco, setDadosEndereco] = useState({
    rua: "",
    numero: "",
    bairro: "",
    cidade: "",
    estado: "",
    cep: "",
    complemento: ""
  });

  const [carregando, setCarregando] = useState(true);
  const [salvandoUsuario, setSalvandoUsuario] = useState(false);
  const [salvandoEndereco, setSalvandoEndereco] = useState(false);
  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState("");

  useEffect(() => {
    async function carregarPerfil() {
      if (!usuarioId) {
        setErro("Não foi possível identificar o usuário logado.");
        setCarregando(false);
        return;
      }

      try {
        setCarregando(true);
        setErro("");

        const usuarioEncontrado = await buscarUsuarioPorId(usuarioId);

        if (!usuarioEncontrado?.id_endereco) {
          throw new Error("O usuário não possui um endereço vinculado.");
        }

        const enderecoEncontrado = await buscarEnderecoPorId(
          usuarioEncontrado.id_endereco
        );

        setUsuario(usuarioEncontrado);
        setEndereco(enderecoEncontrado);

        setDadosUsuario({
          nome: usuarioEncontrado.nome || "",
          email: usuarioEncontrado.email || ""
        });

        setDadosEndereco({
          rua: enderecoEncontrado.rua || "",
          numero: enderecoEncontrado.numero || "",
          bairro: enderecoEncontrado.bairro || "",
          cidade: enderecoEncontrado.cidade || "",
          estado: enderecoEncontrado.estado || "",
          cep: enderecoEncontrado.cep || "",
          complemento: enderecoEncontrado.complemento || ""
        });
      } catch (error) {
        console.error("Erro ao carregar perfil:", error);

        setErro(
          error.response?.data?.erro ||
          error.message ||
          "Não foi possível carregar seu perfil."
        );
      } finally {
        setCarregando(false);
      }
    }

    carregarPerfil();
  }, [usuarioId]);

  function handleUsuarioChange(event) {
    const { name, value } = event.target;

    setDadosUsuario((anterior) => ({
      ...anterior,
      [name]: value
    }));
  }

  function handleEnderecoChange(event) {
    const { name, value } = event.target;

    setDadosEndereco((anterior) => ({
      ...anterior,
      [name]: value
    }));
  }

  async function salvarDadosUsuario(event) {
    event.preventDefault();

    try {
      setSalvandoUsuario(true);
      setMensagem("");
      setErro("");

      const usuarioAtualizado = await updateUsuario(usuarioId, {
        nome: dadosUsuario.nome.trim(),
        email: dadosUsuario.email.trim()
      });

      setUsuario((anterior) => ({
        ...anterior,
        ...usuarioAtualizado
      }));
     
    if (onUsuarioAtualizado) {
        onUsuarioAtualizado(usuarioAtualizado);
}   

    setMensagem("Dados pessoais atualizados com sucesso!");

    } catch (error) {
      console.error("Erro ao atualizar usuário:", error);

      setErro(
        error.response?.data?.erro ||
        "Não foi possível atualizar seus dados pessoais."
      );
    } finally {
      setSalvandoUsuario(false);
    }
  }

  async function salvarEndereco(event) {
    event.preventDefault();

    try {
      setSalvandoEndereco(true);
      setMensagem("");
      setErro("");

      const payload = {
        rua: dadosEndereco.rua.trim(),
        numero: Number(dadosEndereco.numero),
        bairro: dadosEndereco.bairro.trim(),
        cidade: dadosEndereco.cidade.trim(),
        estado: dadosEndereco.estado.trim().toUpperCase(),
        cep: dadosEndereco.cep.trim(),
        complemento: dadosEndereco.complemento.trim() || null
      };

      const enderecoAtualizado = await updateEndereco(
        usuario.id_endereco,
        payload
      );

      setEndereco(enderecoAtualizado);
      if (onUsuarioAtualizado) {
        onUsuarioAtualizado({
        id_endereco: enderecoAtualizado.id
  });
}

      setMensagem("Endereço atualizado com sucesso!");
    } catch (error) {
      console.error("Erro ao atualizar endereço:", error);

      setErro(
        error.response?.data?.erro ||
        "Não foi possível atualizar seu endereço."
      );
    } finally {
      setSalvandoEndereco(false);
    }
  }

  if (carregando) {
    return (
      <div className={styles.container}>
        <p>Carregando seu perfil...</p>
      </div>
    );
  }

  if (!usuario) {
    return (
      <div className={styles.container}>
        <p className={styles.erro}>
          {erro || "Não foi possível carregar seu perfil."}
        </p>
      </div>
    );
  }

  return (
    <section className={styles.container}>
      <header className={styles.header}>
        <h2>Meu Perfil</h2>
        <p>Visualize e atualize seus dados pessoais e seu endereço.</p>
      </header>

      {mensagem && (
        <div className={styles.sucesso}>
          {mensagem}
        </div>
      )}

      {erro && (
        <div className={styles.erro}>
          {erro}
        </div>
      )}

      <form onSubmit={salvarDadosUsuario} className={styles.formulario}>
        <h3>Dados pessoais</h3>

        <div className={styles.campo}>
          <label htmlFor="nome">Nome</label>
          <input
            id="nome"
            name="nome"
            type="text"
            value={dadosUsuario.nome}
            onChange={handleUsuarioChange}
            required
            maxLength={150}
          />
        </div>

        <div className={styles.campo}>
          <label htmlFor="email">E-mail</label>
          <input
            id="email"
            name="email"
            type="email"
            value={dadosUsuario.email}
            onChange={handleUsuarioChange}
            required
            maxLength={150}
          />
        </div>

        <div className={styles.campo}>
          <label>CPF</label>
          <input
            type="text"
            value="Não disponível para alteração"
            disabled
          />
          <small>O CPF é permanente e não pode ser alterado.</small>
        </div>

        <button
          type="submit"
          className={styles.botao}
          disabled={salvandoUsuario}
        >
          {salvandoUsuario ? "Salvando..." : "Salvar dados pessoais"}
        </button>
      </form>

      <form onSubmit={salvarEndereco} className={styles.formulario}>
        <h3>Meu endereço</h3>

        <div className={styles.grade}>
          <div className={styles.campo}>
            <label htmlFor="cep">CEP</label>
            <input
              id="cep"
              name="cep"
              type="text"
              value={dadosEndereco.cep}
              onChange={handleEnderecoChange}
              required
              maxLength={9}
            />
          </div>

          <div className={styles.campo}>
            <label htmlFor="estado">Estado (UF)</label>
            <input
              id="estado"
              name="estado"
              type="text"
              value={dadosEndereco.estado}
              onChange={handleEnderecoChange}
              required
              maxLength={2}
            />
          </div>
        </div>

        <div className={styles.campo}>
          <label htmlFor="rua">Rua</label>
          <input
            id="rua"
            name="rua"
            type="text"
            value={dadosEndereco.rua}
            onChange={handleEnderecoChange}
            required
            maxLength={255}
          />
        </div>

        <div className={styles.grade}>
          <div className={styles.campo}>
            <label htmlFor="numero">Número</label>
            <input
              id="numero"
              name="numero"
              type="number"
              min="1"
              value={dadosEndereco.numero}
              onChange={handleEnderecoChange}
              required
            />
          </div>

          <div className={styles.campo}>
            <label htmlFor="bairro">Bairro</label>
            <input
              id="bairro"
              name="bairro"
              type="text"
              value={dadosEndereco.bairro}
              onChange={handleEnderecoChange}
              required
              maxLength={100}
            />
          </div>
        </div>

        <div className={styles.campo}>
          <label htmlFor="cidade">Cidade</label>
          <input
            id="cidade"
            name="cidade"
            type="text"
            value={dadosEndereco.cidade}
            onChange={handleEnderecoChange}
            required
            maxLength={100}
          />
        </div>

        <div className={styles.campo}>
          <label htmlFor="complemento">Complemento</label>
          <input
            id="complemento"
            name="complemento"
            type="text"
            value={dadosEndereco.complemento}
            onChange={handleEnderecoChange}
            maxLength={100}
          />
        </div>

        <button
          type="submit"
          className={styles.botao}
          disabled={salvandoEndereco}
        >
          {salvandoEndereco ? "Salvando..." : "Atualizar endereço"}
        </button>
      </form>
    </section>
  );
}
