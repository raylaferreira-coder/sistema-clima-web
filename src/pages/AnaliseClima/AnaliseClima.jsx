
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { buscarEstatisticasMeteorologia } from "../../services/meteorologia";
import { buscarRegioes } from "../../services/regiao";
import styles from "./AnaliseClima.module.css";

const MODOS = {
    GERAL: "geral",
    PERIODO: "periodo",
    REGIAO: "regiao",
    REGIAO_PERIODO: "regiao_periodo",
    COMPARAR_REGIOES: "comparar_regioes",
    COMPARAR_PERIODOS: "comparar_periodos"
};

export default function AnaliseClima() {
    const navigate = useNavigate();

    const [estatisticas, setEstatisticas] = useState(null);
    const [regioes, setRegioes] = useState([]);

    const [erro, setErro] = useState("");
    const [erroRegioes, setErroRegioes] = useState("");

    const [loading, setLoading] = useState(true);
    const [loadingRegioes, setLoadingRegioes] = useState(true);

    const [modo, setModo] = useState(MODOS.GERAL);

    const [dataInicio, setDataInicio] = useState("");
    const [dataFim, setDataFim] = useState("");

    const [idRegiao, setIdRegiao] = useState("");
    const [regioesSelecionadas, setRegioesSelecionadas] = useState([]);

    const [periodo1Inicio, setPeriodo1Inicio] = useState("");
    const [periodo1Fim, setPeriodo1Fim] = useState("");
    const [periodo2Inicio, setPeriodo2Inicio] = useState("");
    const [periodo2Fim, setPeriodo2Fim] = useState("");

    async function consultarEstatisticas(filtros = {}) {
        try {
            setLoading(true);
            setErro("");
            setEstatisticas(null);

            const dados = await buscarEstatisticasMeteorologia(filtros);

            setEstatisticas(dados);
        } catch (err) {
            setErro(
                err.response?.data?.erro ||
                err.response?.data?.error ||
                "Erro ao carregar estatísticas meteorológicas."
            );
        } finally {
            setLoading(false);
        }
    }

    async function carregarRegioes() {
        try {
            setLoadingRegioes(true);
            setErroRegioes("");

            const dados = await buscarRegioes();

            const lista = Array.isArray(dados)
                ? dados
                : dados.regioes || dados.dados || dados.resultados || [];

            setRegioes(lista);
        } catch (err) {
            setErroRegioes(
                err.response?.data?.erro ||
                err.response?.data?.error ||
                "Não foi possível carregar as regiões."
            );
        } finally {
            setLoadingRegioes(false);
        }
    }

    useEffect(() => {
        consultarEstatisticas();
        carregarRegioes();
    }, []);

    function aplicarFiltros(event) {
        event.preventDefault();

        setErro("");

        let filtros = {};

        switch (modo) {
            case MODOS.GERAL:
                filtros = {};
                break;

            case MODOS.PERIODO:
                if (!dataInicio || !dataFim) {
                    setErro("Informe a data inicial e a data final.");
                    return;
                }

                if (dataInicio > dataFim) {
                    setErro("A data inicial não pode ser posterior à data final.");
                    return;
                }

                filtros = {
                    data_inicio: dataInicio,
                    data_fim: dataFim
                };
                break;

            case MODOS.REGIAO:
                if (!idRegiao) {
                    setErro("Selecione uma região.");
                    return;
                }

                filtros = {
                    id_regiao: Number(idRegiao)
                };
                break;

            case MODOS.REGIAO_PERIODO:
                if (!idRegiao || !dataInicio || !dataFim) {
                    setErro("Selecione uma região e informe o período completo.");
                    return;
                }

                if (dataInicio > dataFim) {
                    setErro("A data inicial não pode ser posterior à data final.");
                    return;
                }

                filtros = {
                    id_regiao: Number(idRegiao),
                    data_inicio: dataInicio,
                    data_fim: dataFim
                };
                break;

            case MODOS.COMPARAR_REGIOES:
                if (regioesSelecionadas.length < 2) {
                    setErro("Selecione pelo menos duas regiões para comparar.");
                    return;
                }

                filtros = {
                    id_regioes: regioesSelecionadas.join(",")
                };

                if (dataInicio && dataFim) {
                    if (dataInicio > dataFim) {
                        setErro("A data inicial não pode ser posterior à data final.");
                        return;
                    }

                    filtros.data_inicio = dataInicio;
                    filtros.data_fim = dataFim;
                } else if (dataInicio || dataFim) {
                    setErro("Informe as duas datas ou deixe ambas vazias.");
                    return;
                }

                break;

            case MODOS.COMPARAR_PERIODOS:
                if (
                    !periodo1Inicio ||
                    !periodo1Fim ||
                    !periodo2Inicio ||
                    !periodo2Fim
                ) {
                    setErro("Preencha as datas dos dois períodos.");
                    return;
                }

                if (
                    periodo1Inicio > periodo1Fim ||
                    periodo2Inicio > periodo2Fim
                ) {
                    setErro("A data inicial não pode ser posterior à data final.");
                    return;
                }

                filtros = {
                    periodo1_inicio: periodo1Inicio,
                    periodo1_fim: periodo1Fim,
                    periodo2_inicio: periodo2Inicio,
                    periodo2_fim: periodo2Fim
                };

                if (idRegiao) {
                    filtros.id_regiao = Number(idRegiao);
                }

                break;

            default:
                filtros = {};
        }

        consultarEstatisticas(filtros);
    }

    function limparFiltros() {
        setModo(MODOS.GERAL);

        setDataInicio("");
        setDataFim("");

        setIdRegiao("");
        setRegioesSelecionadas([]);

        setPeriodo1Inicio("");
        setPeriodo1Fim("");
        setPeriodo2Inicio("");
        setPeriodo2Fim("");

        consultarEstatisticas({});
    }

    const possuiEstatisticas =
        estatisticas &&
        Number(estatisticas.quantidade_registros) > 0;

    const resultadoComparacao =
        estatisticas &&
        estatisticas.quantidade_registros === undefined;

    const cards = [
        {
            titulo: "Temperatura Média Geral",
            valor: estatisticas?.temperatura_media_geral,
            unidade: "°C",
            descricao: "Média calculada entre as temperaturas máximas e mínimas."
        },
        {
            titulo: "Temperatura Máxima Absoluta",
            valor: estatisticas?.temperatura_maxima_absoluta,
            unidade: "°C",
            descricao: "Maior temperatura registrada."
        },
        {
            titulo: "Temperatura Mínima Absoluta",
            valor: estatisticas?.temperatura_minima_absoluta,
            unidade: "°C",
            descricao: "Menor temperatura registrada."
        },
        {
            titulo: "Precipitação Média",
            valor: estatisticas?.precipitacao_media,
            unidade: "mm",
            descricao: "Média de precipitação dos registros."
        },
        {
            titulo: "Precipitação Máxima",
            valor: estatisticas?.precipitacao_maxima,
            unidade: "mm",
            descricao: "Maior precipitação registrada."
        },
        {
            titulo: "Precipitação Total",
            valor: estatisticas?.precipitacao_total,
            unidade: "mm",
            descricao: "Soma das precipitações encontradas."
        }
    ];

    function nomeRegiao(id) {
        const regiao = regioes.find(
            item => Number(item.id) === Number(id)
        );

        return regiao?.nome || `Região ${id}`;
    }

    function formatarData(data) {
        if (!data) return "Não informada";

        const [ano, mes, dia] = data.split("-");

        return `${dia}/${mes}/${ano}`;
    }

    function formatarNumero(valor) {
        if (valor === null || valor === undefined) {
            return "Não disponível";
        }

        return Number(valor).toLocaleString("pt-BR", {
            minimumFractionDigits: 0,
            maximumFractionDigits: 2
        });
    }

    function formatarComUnidade(valor, unidade) {
        if (valor === null || valor === undefined) {
            return "Não disponível";
        }

        return `${formatarNumero(valor)} ${unidade}`;
    }

    const indicadoresComparacao = [
        {
            nome: "Quantidade de registros",
            campo: "quantidade_registros",
            unidade: ""
        },
        {
            nome: "Temperatura média geral",
            campo: "temperatura_media_geral",
            unidade: "°C"
        },
        {
            nome: "Temperatura máxima absoluta",
            campo: "temperatura_maxima_absoluta",
            unidade: "°C"
        },
        {
            nome: "Temperatura mínima absoluta",
            campo: "temperatura_minima_absoluta",
            unidade: "°C"
        },
        {
            nome: "Precipitação média",
            campo: "precipitacao_media",
            unidade: "mm"
        },
        {
            nome: "Precipitação máxima",
            campo: "precipitacao_maxima",
            unidade: "mm"
        },
        {
            nome: "Precipitação total",
            campo: "precipitacao_total",
            unidade: "mm"
        }
    ];

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <div className={styles.headerTop}>
                    <button
                        className={styles.btnVoltar}
                        onClick={() => navigate("/home")}
                    >
                        ← Voltar
                    </button>

                    <div>
                        <h1 className={styles.title}>
                            Análise e Comparativos Meteorológicos
                        </h1>

                        <p className={styles.subtitle}>
                            Consulte e compare os dados meteorológicos registrados.
                        </p>
                    </div>
                </div>
            </header>

            <main className={styles.content}>
                <section className={styles.painelFiltros}>
                    <div className={styles.tituloPainel}>
                        <h2>Filtros de consulta</h2>
                        <p>Escolha o tipo de análise que deseja realizar.</p>
                    </div>

                    <form onSubmit={aplicarFiltros}>
                        <div className={styles.filtrosGrid}>
                            <div className={styles.campo}>
                                <label htmlFor="modo">
                                    Tipo de consulta
                                </label>

                                <select
                                    id="modo"
                                    value={modo}
                                    onChange={e => {
                                        setModo(e.target.value);
                                        setErro("");
                                    }}
                                >
                                    <option value={MODOS.GERAL}>
                                        Estatísticas gerais
                                    </option>

                                    <option value={MODOS.PERIODO}>
                                        Por período
                                    </option>

                                    <option value={MODOS.REGIAO}>
                                        Por região
                                    </option>

                                    <option value={MODOS.REGIAO_PERIODO}>
                                        Por região e período
                                    </option>

                                    <option value={MODOS.COMPARAR_REGIOES}>
                                        Comparar regiões
                                    </option>

                                    <option value={MODOS.COMPARAR_PERIODOS}>
                                        Comparar períodos
                                    </option>
                                </select>
                            </div>

                            {(modo === MODOS.REGIAO ||
                              modo === MODOS.REGIAO_PERIODO ||
                              modo === MODOS.COMPARAR_PERIODOS) && (
                                <div className={styles.campo}>
                                    <label htmlFor="idRegiao">
                                        Região
                                    </label>

                                    <select
                                        id="idRegiao"
                                        value={idRegiao}
                                        onChange={e => setIdRegiao(e.target.value)}
                                        disabled={loadingRegioes}
                                    >
                                        <option value="">
                                            {loadingRegioes
                                                ? "Carregando regiões..."
                                                : "Selecione uma região"}
                                        </option>

                                        {regioes.map(regiao => (
                                            <option
                                                key={regiao.id}
                                                value={regiao.id}
                                            >
                                                {regiao.nome}
                                                {regiao.tipo
                                                    ? ` (${regiao.tipo})`
                                                    : ""}
                                            </option>
                                        ))}
                                    </select>

                                    {erroRegioes && (
                                        <span className={styles.erroCampo}>
                                            {erroRegioes}
                                        </span>
                                    )}
                                </div>
                            )}

                            {(modo === MODOS.PERIODO ||
                              modo === MODOS.REGIAO_PERIODO) && (
                                <>
                                    <div className={styles.campo}>
                                        <label htmlFor="dataInicio">
                                            Data inicial
                                        </label>

                                        <input
                                            id="dataInicio"
                                            type="date"
                                            value={dataInicio}
                                            onChange={e => setDataInicio(e.target.value)}
                                        />
                                    </div>

                                    <div className={styles.campo}>
                                        <label htmlFor="dataFim">
                                            Data final
                                        </label>

                                        <input
                                            id="dataFim"
                                            type="date"
                                            value={dataFim}
                                            onChange={e => setDataFim(e.target.value)}
                                        />
                                    </div>
                                </>
                            )}

                            {modo === MODOS.COMPARAR_REGIOES && (
                                <>
                                    <div className={styles.campo}>
                                        <label htmlFor="regioesSelecionadas">
                                            Regiões para comparar
                                        </label>

                                        <select
                                            id="regioesSelecionadas"
                                            multiple
                                            value={regioesSelecionadas}
                                            onChange={e => {
                                                const selecionadas = Array.from(
                                                    e.target.selectedOptions
                                                ).map(option => option.value);

                                                setRegioesSelecionadas(selecionadas);
                                            }}
                                            disabled={loadingRegioes}
                                        >
                                            {regioes.map(regiao => (
                                                <option
                                                    key={regiao.id}
                                                    value={String(regiao.id)}
                                                >
                                                    {regiao.nome}
                                                    {regiao.tipo
                                                        ? ` (${regiao.tipo})`
                                                        : ""}
                                                </option>
                                            ))}
                                        </select>

                                        <span className={styles.ajudaCampo}>
                                            Para selecionar várias regiões, mantenha Ctrl pressionado.
                                        </span>

                                        {erroRegioes && (
                                            <span className={styles.erroCampo}>
                                                {erroRegioes}
                                            </span>
                                        )}
                                    </div>

                                    <div className={styles.campo}>
                                        <label htmlFor="dataInicio">
                                            Data inicial (opcional)
                                        </label>

                                        <input
                                            id="dataInicio"
                                            type="date"
                                            value={dataInicio}
                                            onChange={e => setDataInicio(e.target.value)}
                                        />
                                    </div>

                                    <div className={styles.campo}>
                                        <label htmlFor="dataFim">
                                            Data final (opcional)
                                        </label>

                                        <input
                                            id="dataFim"
                                            type="date"
                                            value={dataFim}
                                            onChange={e => setDataFim(e.target.value)}
                                        />
                                    </div>
                                </>
                            )}

                            {modo === MODOS.COMPARAR_PERIODOS && (
                                <>
                                    <div className={styles.grupoPeriodo}>
                                        <h3>Primeiro período</h3>

                                        <div className={styles.campo}>
                                            <label htmlFor="periodo1Inicio">
                                                Data inicial
                                            </label>

                                            <input
                                                id="periodo1Inicio"
                                                type="date"
                                                value={periodo1Inicio}
                                                onChange={e => setPeriodo1Inicio(e.target.value)}
                                            />
                                        </div>

                                        <div className={styles.campo}>
                                            <label htmlFor="periodo1Fim">
                                                Data final
                                            </label>

                                            <input
                                                id="periodo1Fim"
                                                type="date"
                                                value={periodo1Fim}
                                                onChange={e => setPeriodo1Fim(e.target.value)}
                                            />
                                        </div>
                                    </div>

                                    <div className={styles.grupoPeriodo}>
                                        <h3>Segundo período</h3>

                                        <div className={styles.campo}>
                                            <label htmlFor="periodo2Inicio">
                                                Data inicial
                                            </label>

                                            <input
                                                id="periodo2Inicio"
                                                type="date"
                                                value={periodo2Inicio}
                                                onChange={e => setPeriodo2Inicio(e.target.value)}
                                            />
                                        </div>

                                        <div className={styles.campo}>
                                            <label htmlFor="periodo2Fim">
                                                Data final
                                            </label>

                                            <input
                                                id="periodo2Fim"
                                                type="date"
                                                value={periodo2Fim}
                                                onChange={e => setPeriodo2Fim(e.target.value)}
                                            />
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>

                        <div className={styles.acoes}>
                            <button
                                type="submit"
                                className={styles.btnAplicar}
                                disabled={loading}
                            >
                                {loading ? "Consultando..." : "Aplicar filtros"}
                            </button>

                            <button
                                type="button"
                                className={styles.btnLimpar}
                                onClick={limparFiltros}
                                disabled={loading}
                            >
                                Limpar filtros
                            </button>
                        </div>
                    </form>
                </section>

                {loading && (
                    <p className={styles.info}>
                        Carregando análises meteorológicas...
                    </p>
                )}

                {erro && (
                    <p className={styles.erro}>
                        {erro}
                    </p>
                )}

                {!loading && possuiEstatisticas && (
                    <section className={styles.resultados}>
                        <h2>Resultados da análise</h2>

                        <p className={styles.quantidade}>
                            Registros encontrados:{" "}
                            <strong>
                                {formatarNumero(estatisticas.quantidade_registros)}
                            </strong>
                        </p>

                        <div className={styles.gridCards}>
                            {cards.map((card, index) => (
                                <div className={styles.card} key={index}>
                                    <h3>{card.titulo}</h3>

                                    <p className={styles.valor}>
                                        {card.valor !== null &&
                                         card.valor !== undefined
                                            ? `${formatarNumero(card.valor)} ${card.unidade}`
                                            : "Não disponível"}
                                    </p>

                                    <span className={styles.desc}>
                                        {card.descricao}
                                    </span>
                                </div>
                            ))}
                        </div>

                        {estatisticas.filtros && (
                            <div className={styles.filtrosAplicados}>
                                <h3>Filtros aplicados</h3>

                                <p>
                                    Data inicial:{" "}
                                    {formatarData(estatisticas.filtros.data_inicio)}
                                </p>

                                <p>
                                    Data final:{" "}
                                    {formatarData(estatisticas.filtros.data_fim)}
                                </p>

                                <p>
                                    Região:{" "}
                                    {estatisticas.filtros.id_regiao
                                        ? nomeRegiao(estatisticas.filtros.id_regiao)
                                        : "Todas"}
                                </p>
                            </div>
                        )}
                    </section>
                )}

                {!loading &&
                 estatisticas &&
                 Number(estatisticas.quantidade_registros) === 0 && (
                    <p className={styles.info}>
                        Nenhum registro meteorológico foi encontrado
                        para os filtros informados.
                    </p>
                )}



                {!loading && resultadoComparacao && (
                    <section className={styles.resultados}>
                        <h2>Resultado da comparação</h2>


                        {estatisticas.tipo_comparacao === "REGIOES" && (
                            <>
                                <div className={styles.periodoComparacao}>
                                    <h3>Período analisado</h3>

                                    <p>
                                        <strong>Data inicial:</strong>{" "}
                                        {formatarData(estatisticas.periodo?.data_inicio)}
                                    </p>

                                    <p>
                                        <strong>Data final:</strong>{" "}
                                        {formatarData(estatisticas.periodo?.data_fim)}
                                    </p>
                                </div>

                                {estatisticas.resultados?.length > 0 ? (
                                    <div className={styles.tabelaComparacaoContainer}>
                                        <table className={styles.tabelaComparacao}>
                                            <thead>
                                                <tr>
                                                    <th>Indicadores</th>

                                                    {estatisticas.resultados.map(regiao => (
                                                        <th key={regiao.id_regiao}>
                                                            {regiao.nome_regiao}
                                                        </th>
                                                    ))}
                                                </tr>
                                            </thead>

                                            <tbody>
                                                {indicadoresComparacao.map(indicador => (
                                                    <tr key={indicador.campo}>
                                                        <td>{indicador.nome}</td>

                                                        {estatisticas.resultados.map(regiao => (
                                                            <td key={regiao.id_regiao}>
                                                                {formatarComUnidade(
                                                                    regiao.estatisticas?.[indicador.campo],
                                                                    indicador.unidade
                                                                )}
                                                            </td>
                                                        ))}
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                ) : (
                                    <p className={styles.info}>
                                        Nenhum resultado encontrado para a comparação.
                                    </p>
                                )}
                            </>
                        )}


                        {estatisticas.tipo_comparacao === "PERIODOS" && (
                            <>
                                <div className={styles.periodoComparacao}>
                                    <h3>Região analisada</h3>

                                    <p>
                                        <strong>Região:</strong>{" "}
                                        {nomeRegiao(estatisticas.id_regiao)}
                                    </p>
                                </div>

                                {estatisticas.periodo_1?.estatisticas &&
                                 estatisticas.periodo_2?.estatisticas ? (
                                    <div className={styles.tabelaComparacaoContainer}>
                                        <table className={styles.tabelaComparacao}>
                                            <thead>
                                                <tr>
                                                    <th>Indicadores</th>

                                                    <th>
                                                        Primeiro período
                                                        <br />
                                                        <span>
                                                            {formatarData(
                                                                estatisticas.periodo_1.data_inicio
                                                            )}
                                                            {" até "}
                                                            {formatarData(
                                                                estatisticas.periodo_1.data_fim
                                                            )}
                                                        </span>
                                                    </th>

                                                    <th>
                                                        Segundo período
                                                        <br />
                                                        <span>
                                                            {formatarData(
                                                                estatisticas.periodo_2.data_inicio
                                                            )}
                                                            {" até "}
                                                            {formatarData(
                                                                estatisticas.periodo_2.data_fim
                                                            )}
                                                        </span>
                                                    </th>
                                                </tr>
                                            </thead>

                                            <tbody>
                                                {indicadoresComparacao.map(indicador => (
                                                    <tr key={indicador.campo}>
                                                        <td>{indicador.nome}</td>

                                                        <td>
                                                            {formatarComUnidade(
                                                                estatisticas.periodo_1.estatisticas[
                                                                    indicador.campo
                                                                ],
                                                                indicador.unidade
                                                            )}
                                                        </td>

                                                        <td>
                                                            {formatarComUnidade(
                                                                estatisticas.periodo_2.estatisticas[
                                                                    indicador.campo
                                                                ],
                                                                indicador.unidade
                                                            )}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                ) : (
                                    <p className={styles.info}>
                                        Não foram encontrados dados suficientes
                                        para realizar a comparação dos períodos.
                                    </p>
                                )}
                            </>
                        )}

                        
                        {estatisticas.tipo_comparacao !== "REGIOES" &&
                         estatisticas.tipo_comparacao !== "PERIODOS" && (
                            <p className={styles.info}>
                                O tipo de comparação retornado pela API
                                não é reconhecido.
                            </p>
                        )}
                    </section>
                )}
            </main>
        </div>
    );
}
