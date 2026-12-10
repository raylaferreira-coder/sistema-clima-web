import api from "./api";

export async function buscarRegiaoPorId(id) {
  const resultado = await api.get(`/regioes/${id}`);
  return resultado.data;
}

export async function buscarRegioes() {
  const resultado = await api.get('/regioes');
  return resultado.data;
}

export async function addRegiao(nome, tipo, id_regiao_pai = null) {
  const payload = {
    nome: nome.trim(),
    tipo: tipo.toUpperCase(),
    id_regiao_pai:
      tipo.toUpperCase() === 'CIDADE' && id_regiao_pai
        ? Number(id_regiao_pai)
        : null
  };

  const resultado = await api.post('/regioes', payload);
  return resultado.data;
}


export async function updateRegiao(id, nome, tipo, id_regiao_pai = null) {
  const tipoNormalizado = tipo.toUpperCase();

  const payload = {
    nome: nome.trim(),
    tipo: tipoNormalizado,
    id_regiao_pai:
      tipoNormalizado === 'CIDADE' && id_regiao_pai !== null && id_regiao_pai !== ''
        ? Number(id_regiao_pai)
        : null
  };

  const resultado = await api.put(`/regioes/${id}`, payload);

  return resultado.data;
}

export async function deleteRegiao(id) {
  const resultado = await api.delete(`/regioes/${id}`);
  return resultado.data;
}
