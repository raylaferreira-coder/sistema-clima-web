import api from "./api";

export async function buscarMeteorologiaPorId(id) {
    const resultado = await api.get(`/meteorologia/${id}`);
    return resultado.data;
}

export async function buscarMeteorologia() {
    const resultado = await api.get('/meteorologia');
    return resultado.data;
}


export async function buscarEstatisticasMeteorologia(filtros = {}) {
    const params = {};

    Object.entries(filtros).forEach(([chave, valor]) => {
        if (valor !== null && valor !== undefined && valor !== '') {
            params[chave] = valor;
        }
    });

    const resultado = await api.get('/meteorologia/estatisticas', {
        params
    });

    return resultado.data;
}


export async function addMeteorologia(id_regiao,usuario_id,data,temperaturaMax,temperaturaMin,precipitacao) {
    const resultado = await api.post('/meteorologia', { id_regiao,usuario_id,data,temperaturaMax,temperaturaMin,precipitacao });
    return resultado.data;  
}


export async function updateMeteorologia(
    id,
    id_regiao,
    data,
    temperaturaMax,
    temperaturaMin,
    precipitacao
) {
    const resultado = await api.put(`/meteorologia/${id}`, {
        id_regiao,
        data,
        temperaturaMax,
        temperaturaMin,
        precipitacao
    });

    return resultado.data;
}


export async function deleteMeteorologia(id) {
    const resultado = await api.delete(`/meteorologia/${id}`);
    return resultado.data;
}