import api from "./api";

export async function buscarAuditoriaPorId(id) {
  const resultado = await api.get(`/auditoria/${id}`);
  return resultado.data;
}

export async function buscarAuditorias() {
  const resultado = await api.get("/auditoria");
  return resultado.data;
}

export async function addAuditoria(dados) {
  const resultado = await api.post("/auditoria", dados);
  return resultado.data;
}

export async function buscarMinhasAuditorias() {
  const resultado = await api.get("/auditoria/minhas");
  return resultado.data;
}

export async function aprovarAuditoria(id) {
  const resultado = await api.put(`/auditoria/${id}/aprovar`);
  return resultado.data;
}

export async function rejeitarAuditoria(id) {
  const resultado = await api.put(`/auditoria/${id}/rejeitar`);
  return resultado.data;
}

export async function executarAuditoria(id, dados = {}) {
  const resultado = await api.put(`/auditoria/${id}/executar`, dados);
  return resultado.data;
}

export async function deleteAuditoria(id) {
  const resultado = await api.delete(`/auditoria/${id}`);
  return resultado.data;
}
