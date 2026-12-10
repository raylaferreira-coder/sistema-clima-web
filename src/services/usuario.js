import api from "./api";

export async function buscarUsuarioPorId(id) {
    const resultado = await api.get(`/usuario/${id}`);
    return resultado.data;
}

export async function buscarUsuario() {
    const resultado = await api.get("/usuario");
    return resultado.data;
}

export async function addUsuario(dadosUsuario) {
    const payload = {
        nome: dadosUsuario.nome,
        cpf: dadosUsuario.cpf?.replace(/\D/g, ""),
        email: dadosUsuario.email?.trim(),
        senha: dadosUsuario.senha,
        telefone: dadosUsuario.telefone || null,
        id_regiao: Number(dadosUsuario.id_regiao),
        id_endereco: Number(dadosUsuario.id_endereco)
    };

    const resultado = await api.post("/usuario", payload);
    return resultado.data;
}

export async function updateUsuario(id, dadosAtualizados) {
    const resultado = await api.put(
        `/usuario/${id}`,
        dadosAtualizados
    );

    return resultado.data;
}

export async function deleteUsuario(id) {
    const resultado = await api.delete(`/usuario/${id}`);
    return resultado.data;
}
