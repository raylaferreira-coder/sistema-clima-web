import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/sistema_meteorologico",
});

api.interceptors.request.use(
    (config) => {

        if (config.url && config.url.includes('/login')) {
            return config;
        }

        const usuarioId = localStorage.getItem('usuario_id');
        const funcaoUsuario = localStorage.getItem('usuario_funcao');

        if (usuarioId && funcaoUsuario) {
            config.headers['X-User-ID'] = usuarioId;
            config.headers['X-User-Funcao'] = funcaoUsuario;
        }

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export default api;
