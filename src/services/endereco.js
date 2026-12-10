import api from "./api";


export async function buscarEnderecoPorId(id) {
    const resultado = await api.get(`/endereco/${id}`);
    return resultado.data;
}


export async function buscarEndereco() {
    const resultado = await api.get("/endereco");
    return resultado.data;
}


export async function addEndereco(dadosEndereco) {
    const payload = {
        rua: dadosEndereco.rua ?? dadosEndereco.logradouro,
        numero: Number(dadosEndereco.numero),
        bairro: dadosEndereco.bairro,
        cidade: dadosEndereco.cidade,
        estado: (dadosEndereco.estado ?? dadosEndereco.uf)?.trim().toUpperCase(),
        cep: dadosEndereco.cep?.trim(),
        complemento: dadosEndereco.complemento?.trim() || null
    };

    const resultado = await api.post("/endereco", payload);
    return resultado.data;
}

export async function updateEndereco(id, dadosEndereco) {
    const payload = {
        rua: dadosEndereco.rua ?? dadosEndereco.logradouro,
        numero: Number(dadosEndereco.numero),
        bairro: dadosEndereco.bairro,
        cidade: dadosEndereco.cidade,
        estado: (dadosEndereco.estado ?? dadosEndereco.uf)?.trim().toUpperCase(),
        cep: dadosEndereco.cep?.trim(),
        complemento: dadosEndereco.complemento?.trim() || null
    };

    const resultado = await api.put(`/endereco/${id}`, payload);
    return resultado.data;
}

export async function deleteEndereco(id) {
    const resultado = await api.delete(`/endereco/${id}`);
    return resultado.data;
}

export async function buscarCep(cep) {
    const cepLimpo = String(cep ?? "").replace(/\D/g, "");

    if (cepLimpo.length !== 8) {
        return null;
    }

    try {
        const response = await fetch(
            `https://viacep.com.br/ws/${cepLimpo}/json/`
        );

        if (!response.ok) {
            throw new Error("Não foi possível consultar o CEP.");
        }

        const data = await response.json();

        if (data.erro) {
            throw new Error("CEP não encontrado.");
        }

        return data;

    } catch (error) {
        console.error("Erro ao buscar CEP:", error);
        throw error;
    }
}
