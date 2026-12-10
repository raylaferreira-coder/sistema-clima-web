import { useState, useEffect } from 'react';
import { updateMeteorologia } from '../../services/meteorologia';
import { addAuditoria } from '../../services/auditoria';
import { BotaoClima } from '../../components/BotaoClima/BotaoClima';

import styles from './EditarClima.module.css';

const LIMITE_HORAS = 24;
const LIMITE_MILISSEGUNDOS = LIMITE_HORAS * 60 * 60 * 1000;

function estaDentroDoPrazo(criadoEm, agora = Date.now()) {
  if (!criadoEm) return false;

  const dataCriacao = new Date(criadoEm).getTime();

  if (Number.isNaN(dataCriacao)) return false;

  const diferenca = agora - dataCriacao;

  return diferenca >= 0 && diferenca <= LIMITE_MILISSEGUNDOS;
}

export default function EditarClima({
  registro,
  onClose,
  onSucesso
}) {
  const [formData, setFormData] = useState({
    temperaturaMax: registro?.temperaturaMax ?? '',
    temperaturaMin: registro?.temperaturaMin ?? '',
    precipitacao: registro?.precipitacao ?? '',
    descricao: ''
  });

  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState('');
  const [agora, setAgora] = useState(Date.now());

  useEffect(() => {
    const intervalo = setInterval(() => {
      setAgora(Date.now());
    }, 1000);

    return () => clearInterval(intervalo);
  }, []);

  const edicaoDiretaPermitida = estaDentroDoPrazo(
    registro?.criado_em,
    agora
  );

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro('');

    if (!registro) {
      setErro('Nenhum registro meteorológico foi selecionado.');
      return;
    }

    const tempMax = Number(formData.temperaturaMax);
    const tempMin = Number(formData.temperaturaMin);
    const precipitacao = Number(formData.precipitacao);

    if (
      formData.temperaturaMax === '' ||
      formData.temperaturaMin === '' ||
      formData.precipitacao === ''
    ) {
      setErro('Preencha todos os campos meteorológicos.');
      return;
    }

    if (
      !Number.isFinite(tempMax) ||
      !Number.isFinite(tempMin) ||
      !Number.isFinite(precipitacao)
    ) {
      setErro('Informe valores numéricos válidos.');
      return;
    }

    if (tempMax < tempMin) {
      setErro('A temperatura máxima não pode ser menor que a mínima.');
      return;
    }

    if (tempMax === tempMin) {
      setErro('A temperatura máxima e a mínima não podem ser iguais.');
      return;
    }

    if (precipitacao < 0) {
      setErro('A precipitação não pode ser negativa.');
      return;
    }

    const podeEditarDiretamente = estaDentroDoPrazo(
      registro.criado_em,
      Date.now()
    );

    setLoading(true);

    try {
      if (podeEditarDiretamente) {
        
        const usuarioId = Number(
    localStorage.getItem('usuario_id')
);

await updateMeteorologia(
    Number(registro.id),
    Number(registro.id_regiao),
    registro.data,
    tempMax,
    tempMin,
    precipitacao
);

        alert('Dados meteorológicos atualizados com sucesso!');
      } else {
        if (!formData.descricao.trim()) {
          setErro(
            'Este registro ultrapassou 24 horas. Informe uma justificativa para solicitar a alteração por auditoria.'
          );

          return;
        }

        const payloadAlteracao = {
          temperaturaMax: tempMax,
          temperaturaMin: tempMin,
          precipitacao,
          justificativa: formData.descricao.trim()
        };

        await addAuditoria({
          meteorologia_id: Number(registro.id),
          descricao: JSON.stringify(payloadAlteracao),
          operacao: 'ALTERAR'
        });

        alert(
          'Solicitação de alteração enviada ao Administrador! O registro ficará pendente de aprovação.'
        );
      }

      if (onSucesso) {
        await onSucesso();
      }

      onClose();
    } catch (err) {
      console.error('Erro ao alterar meteorologia:', err);

      setErro(
        err.response?.data?.erro ||
        err.response?.data?.error ||
        'Não foi possível realizar a alteração.'
      );
    } finally {
      setLoading(false);
    }
  };

  if (!registro) {
    return <p>Selecione um registro meteorológico.</p>;
  }
  

  return (
    <form onSubmit={handleSubmit} className={styles.modalForm}>
      {erro && (
        <p className={styles.errorMsg}>
          {erro}
        </p>
      )}

      {!edicaoDiretaPermitida && (
        <p className={styles.blockMsg}>
          Este registro ultrapassou 24 horas desde sua criação.
          A alteração precisa ser solicitada por auditoria e aprovada
          pelo administrador.
        </p>
      )}

      <div className={styles.formGroupRow}>
        <div className={styles.formGroup}>
          <label>Cidade / Estado</label>

          <input
            type="text"
            value={`${registro.cidade || registro.regiao_nome || 'Região'}${registro.estado ? ` (${registro.estado})` : ''}`}
            disabled
            className={styles.disabledInput}
          />
        </div>

        <div className={styles.formGroup}>
          <label>Data Meteorológica</label>

          <input
            type="text"
            value={registro.dataFormatada || registro.data || ''}
            disabled
            className={styles.disabledInput}
          />
        </div>
      </div>

      <div className={styles.formGroup}>
        <label>Data e horário do cadastro</label>

        <input
          type="text"
          value={
            registro.criado_em
              ? new Date(registro.criado_em).toLocaleString('pt-BR')
              : 'Não informado'
          }
          disabled
          className={styles.disabledInput}
        />
      </div>

      <div className={styles.formGroupRow}>
        <div className={styles.formGroup}>
          <label>
            {edicaoDiretaPermitida
              ? 'Temperatura Máxima (°C)'
              : 'Propor Temp. Máxima (°C)'}
          </label>

          <input
            type="number"
            name="temperaturaMax"
            required
            step="0.1"
            value={formData.temperaturaMax}
            onChange={handleChange}
          />
        </div>

        <div className={styles.formGroup}>
          <label>
            {edicaoDiretaPermitida
              ? 'Temperatura Mínima (°C)'
              : 'Propor Temp. Mínima (°C)'}
          </label>

          <input
            type="number"
            name="temperaturaMin"
            required
            step="0.1"
            value={formData.temperaturaMin}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className={styles.formGroup}>
        <label>
          {edicaoDiretaPermitida
            ? 'Precipitação (mm)'
            : 'Propor Precipitação (mm)'}
        </label>

        <input
          type="number"
          name="precipitacao"
          required
          step="0.1"
          min="0"
          value={formData.precipitacao}
          onChange={handleChange}
        />
      </div>

      {!edicaoDiretaPermitida && (
        <div className={styles.formGroup}>
          <label>Motivo ou justificativa da alteração</label>

          <textarea
            name="descricao"
            rows="3"
            value={formData.descricao}
            onChange={handleChange}
            placeholder="Explique o motivo da retificação dos dados..."
            required
          />
        </div>
      )}

      <div className={styles.actions}>
        <BotaoClima
          type="button"
          variant="cinza"
          onClick={onClose}
          disabled={loading}
        >
          Voltar
        </BotaoClima>

        <BotaoClima
          type="submit"
          variant="azul"
          disabled={loading}
        >
          {loading
            ? 'Processando...'
            : edicaoDiretaPermitida
              ? 'Salvar Alterações'
              : 'Solicitar Correção'}
        </BotaoClima>
      </div>
    </form>
  );
}
