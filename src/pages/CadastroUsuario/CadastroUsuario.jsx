import { useState, useEffect } from 'react';
import { addUsuario } from '../../services/usuario';
import { addEndereco, buscarCep, buscarEndereco } from '../../services/endereco';
import { addRegiao, buscarRegioes } from '../../services/regiao';
import styles from './CadastroUsuario.module.css';
import { BotaoClima } from '../../components/BotaoClima/BotaoClima';

export default function CadastroUsuario({ onSuccess, onClose }) {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [telefone, setTelefone] = useState('');
  const [cpf, setCpf] = useState('');
  const [idRegiao, setIdRegiao] = useState('');
  const [listaRegioesBanco, setListaRegioesBanco] = useState([]);
  const [cep, setCep] = useState('');
  const [logradouro, setLogradouro] = useState('');
  const [numero, setNumero] = useState('');
  const [bairro, setBairro] = useState('');
  const [cidade, setCidade] = useState('');
  const [uf, setUf] = useState('');
  const [complemento, setComplemento] = useState('');
  const [touched, setTouched] = useState({});
  const [loadingCep, setLoadingCep] = useState(false);
  const [loading, setLoading] = useState(false);
  const [erroGeral, setErroGeral] = useState('');

  useEffect(() => {
    async function carregarRegioesDoBanco() {
      try {
        const regioes = await buscarRegioes();
        setListaRegioesBanco(regioes || []);
      } catch (err) {
        console.error('Erro ao carregar regiões do banco:', err);
      }
    }
    carregarRegioesDoBanco();
  }, []);

  const handleBlur = (field) => {
    setTouched(prev => ({ ...prev, [field]: true }));
  };

  const handleCepChange = async (e) => {
    const valorCep = e.target.value;
    setCep(valorCep);
    handleBlur('cep');

    const cepLimpo = valorCep.replace(/\D/g, '');
    if (cepLimpo.length === 8) {
      setLoadingCep(true);
      setErroGeral('');
      try {
        const dadosCep = await buscarCep(cepLimpo);
        if (dadosCep) {
          setLogradouro(dadosCep.logradouro || '');
          setBairro(dadosCep.bairro || '');
          setCidade(dadosCep.localidade || '');
          setUf(dadosCep.uf || '');
        }
      } catch {
        setErroGeral('Não foi possível encontrar o endereço para este CEP.');
      } finally {
        setLoadingCep(false);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    setTouched({
      nome: true, email: true, senha: true, cpf: true,
      cep: true, logradouro: true, numero: true, bairro: true, cidade: true, uf: true,
      idRegiao: true
    });

    if (!nome || !email || !senha || !cpf || !cep || !logradouro || !numero || !bairro || !cidade || !uf || !idRegiao) {
      setErroGeral('Preencha todos os campos obrigatórios, incluindo a região.');
      return;
    }

    if (!Number.isInteger(Number(numero)) || Number(numero) <= 0) {
      setErroGeral('O número do endereço deve ser um inteiro positivo.');
      return;
    }

    setLoading(true);
    setErroGeral('');

    let etapa = 'verificar endereço e região';
    try {
      const [enderecosExistentes, regioesAtuais] = await Promise.all([
        buscarEndereco(),
        buscarRegioes()
      ]);

      const textoNormalizado = (valor) => String(valor ?? '').trim().toLocaleLowerCase('pt-BR');
      const cepNormalizado = cep.replace(/\D/g, '');
      const complementoNormalizado = textoNormalizado(complemento);
      const enderecoExistente = (enderecosExistentes || []).find((endereco) =>
        String(endereco.cep || '').replace(/\D/g, '') === cepNormalizado &&
        textoNormalizado(endereco.rua) === textoNormalizado(logradouro) &&
        Number(endereco.numero) === Number(numero) &&
        textoNormalizado(endereco.bairro) === textoNormalizado(bairro) &&
        textoNormalizado(endereco.cidade) === textoNormalizado(cidade) &&
        textoNormalizado(endereco.estado) === textoNormalizado(uf) &&
        textoNormalizado(endereco.complemento) === complementoNormalizado
      );

      let enderecoId = Number(enderecoExistente?.id);
      if (!Number.isInteger(enderecoId) || enderecoId <= 0) {
        etapa = 'criar endereço';
        const enderecoCriado = await addEndereco({
          cep: cep.trim(),
          rua: logradouro.trim(),
          numero: Number(numero),
          bairro: bairro.trim(),
          cidade: cidade.trim(),
          estado: uf.trim().toUpperCase(),
          complemento: complemento.trim()
        });
        enderecoId = Number(enderecoCriado?.id);
      }

      if (!Number.isInteger(enderecoId) || enderecoId <= 0) {
        throw new Error('A API não retornou um ID válido para o endereço.');
      }

      const regiaoSelecionada = (listaRegioesBanco || []).find(
        (regiao) => Number(regiao.id) === Number(idRegiao)
      );
      let regiaoExistente = (regioesAtuais || []).find(
        (regiao) => Number(regiao.id) === Number(idRegiao)
      );

      if (!regiaoExistente && regiaoSelecionada) {
        regiaoExistente = (regioesAtuais || []).find((regiao) =>
          textoNormalizado(regiao.nome) === textoNormalizado(regiaoSelecionada.nome) &&
          textoNormalizado(regiao.tipo) === textoNormalizado(regiaoSelecionada.tipo) &&
          Number(regiao.id_regiao_pai || 0) === Number(regiaoSelecionada.id_regiao_pai || 0)
        );
      }

      let regiaoId = Number(regiaoExistente?.id);
      if (!Number.isInteger(regiaoId) || regiaoId <= 0) {
        if (!regiaoSelecionada) {
          throw new Error('A região selecionada não existe mais e não há dados para recriá-la. Selecione uma região novamente.');
        }

        etapa = 'criar região';
        const regiaoCriada = await addRegiao(
          regiaoSelecionada.nome,
          regiaoSelecionada.tipo,
          regiaoSelecionada.id_regiao_pai
        );
        regiaoId = Number(regiaoCriada?.id);
      }

      if (!Number.isInteger(regiaoId) || regiaoId <= 0) {
        throw new Error('A API não retornou um ID válido para a região.');
      }

      etapa = 'cadastrar usuário';
      await addUsuario({
        nome: nome.trim(),
        email: email.trim(),
        senha,
        telefone: telefone || null,
        cpf: cpf.replace(/\D/g, ''),
        id_endereco: enderecoId,
        id_regiao: regiaoId
      });

      if (onSuccess) onSuccess();
      if (onClose) onClose();
    } catch (err) {
      console.error(err);
      const respostaErro = err.response?.data;
      const mensagemErro = respostaErro?.erro
        || respostaErro?.message
        || respostaErro?.error
        || err.message
        || 'Erro inesperado.';
      setErroGeral(`Falha ao ${etapa}: ${mensagemErro}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={styles.formContainer}>
      {erroGeral && <div className={styles.errorMsg}>{erroGeral}</div>}

      <div className={styles.gridContainer}>
        {/* Coluna 1: Dados Pessoais e Configuração da Região */}
        <fieldset className={styles.fieldset}>
          <legend>Dados Pessoais e Região</legend>

          <div className={styles.inputGroup}>
            <label>Nome Completo *</label>
            <input 
              type="text" 
              value={nome} 
              onChange={(e) => setNome(e.target.value)} 
              onBlur={() => handleBlur('nome')}
              placeholder="Nome do usuário"
            />
            {touched.nome && !nome && <span className={styles.errorText}>Campo obrigatório.</span>}
          </div>

          <div className={styles.inputGroup}>
            <label>E-mail *</label>
            <input 
              type="email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              onBlur={() => handleBlur('email')}
              placeholder="email@exemplo.com"
            />
            {touched.email && !email && <span className={styles.errorText}>Campo obrigatório.</span>}
          </div>

          <div className={styles.inputGroup}>
            <label>Senha *</label>
            <input 
              type="password" 
              value={senha} 
              onChange={(e) => setSenha(e.target.value)} 
              onBlur={() => handleBlur('senha')}
              placeholder="••••••••"
            />
            {touched.senha && !senha && <span className={styles.errorText}>Campo obrigatório.</span>}
          </div>

          <div className={styles.inputGroup}>
            <label>CPF *</label>
            <input 
              type="text" 
              value={cpf} 
              onChange={(e) => setCpf(e.target.value)} 
              onBlur={() => handleBlur('cpf')}
              placeholder="000.000.000-00"
            />
            {touched.cpf && !cpf && <span className={styles.errorText}>Campo obrigatório.</span>}
          </div>

          <div className={styles.inputGroup}>
            <label>Telefone</label>
            <input 
              type="text" 
              value={telefone} 
              onChange={(e) => setTelefone(e.target.value)} 
              placeholder="(00) 00000-0000"
            />
          </div>

          <div className={styles.inputGroup}>
            <label>Função</label>
            <select value="OPERADOR" className={styles.selectInput} disabled>
              <option value="OPERADOR">Operador (definido pela API)</option>
            </select>
          </div>

          <hr style={{ margin: '15px 0', borderColor: '#eee' }} />

          {/* Seleção de Região do Banco */}
          <div className={styles.inputGroup}>
            <label>Região de Monitoramento do Banco *</label>
            <select 
              value={idRegiao} 
              onChange={(e) => setIdRegiao(e.target.value)}
              onBlur={() => handleBlur('idRegiao')}
              className={styles.selectInput}
              required
            >
              <option value="">Selecione uma região cadastrada</option>
              {listaRegioesBanco.map((reg) => (
                <option key={reg.id} value={reg.id}>
                  {reg.nome || reg.cidade || reg.estado} {reg.estado ? `- ${reg.estado}` : ''}
                </option>
              ))}
            </select>
            {touched.idRegiao && !idRegiao && <span className={styles.errorText}>Campo obrigatório.</span>}
          </div>
        </fieldset>

        {/* Coluna 2: Endereço Pessoal (Preenchido por CEP) */}
        <fieldset className={styles.fieldset}>
          <legend>Endereço Pessoal do Usuário</legend>

          <div className={styles.inputGroup}>
            <label>CEP *</label>
            <input 
              type="text" 
              value={cep} 
              onChange={handleCepChange}
              placeholder="00000-000"
              maxLength={9}
            />
            {loadingCep && <small>Buscando CEP...</small>}
            {touched.cep && !cep && <span className={styles.errorText}>Campo obrigatório.</span>}
          </div>

          <div className={styles.inputGroup}>
            <label>Logradouro *</label>
            <input 
              type="text" 
              value={logradouro} 
              onChange={(e) => setLogradouro(e.target.value)} 
              onBlur={() => handleBlur('logradouro')}
              placeholder="Rua, Avenida, etc."
            />
            {touched.logradouro && !logradouro && <span className={styles.errorText}>Campo obrigatório.</span>}
          </div>

          <div className={styles.inputGroup}>
            <label>Número *</label>
            <input 
              type="text" 
              value={numero} 
              onChange={(e) => setNumero(e.target.value)} 
              onBlur={() => handleBlur('numero')}
              placeholder="Nº"
            />
            {touched.numero && !numero && <span className={styles.errorText}>Campo obrigatório.</span>}
          </div>

          <div className={styles.inputGroup}>
            <label>Complemento</label>
            <input 
              type="text" 
              value={complemento} 
              onChange={(e) => setComplemento(e.target.value)} 
              placeholder="Apto, Bloco, etc. (Opcional)"
            />
          </div>

          <div className={styles.inputGroup}>
            <label>Bairro *</label>
            <input 
              type="text" 
              value={bairro} 
              onChange={(e) => setBairro(e.target.value)} 
              onBlur={() => handleBlur('bairro')}
              placeholder="Bairro"
            />
            {touched.bairro && !bairro && <span className={styles.errorText}>Campo obrigatório.</span>}
          </div>

          <div className={styles.inputGroup}>
            <label>Cidade *</label>
            <input 
              type="text" 
              value={cidade} 
              onChange={(e) => setCidade(e.target.value)} 
              onBlur={() => handleBlur('cidade')}
              placeholder="Cidade"
            />
            {touched.cidade && !cidade && <span className={styles.errorText}>Campo obrigatório.</span>}
          </div>

          <div className={styles.inputGroup}>
            <label>Estado (UF) *</label>
            <input 
              type="text" 
              maxLength={2}
              value={uf} 
              onChange={(e) => setUf(e.target.value)} 
              onBlur={() => handleBlur('uf')}
              placeholder="UF"
            />
            {touched.uf && !uf && <span className={styles.errorText}>Campo obrigatório.</span>}
          </div>
        </fieldset>
      </div>

      <div className={styles.actions}>
        {onClose && (
          <BotaoClima type="button"onClick={onClose}>
            Cancelar
          </BotaoClima>
        )}
        <BotaoClima type="submit"  disabled={loading}>
          {loading ? 'Salvando...' : 'Salvar'}
        </BotaoClima>
      </div>
    </form>
  );
}