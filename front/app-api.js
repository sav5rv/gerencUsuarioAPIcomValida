// app-api.js

const API_BASE_URL = 'http://localhost:3000'; // Mude para a URL da sua API em produção

const App = (() => {

  async function criar(usuario) {
    try {
      const response = await fetch(`${API_BASE_URL}/usuarios`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(usuario),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Erro ao criar usuário');
      }

      return await response.json();
    } catch (error) {
      console.error('Erro na requisição de criação:', error);
      throw error;
    }
  }

  async function listar() {
    try {
      const response = await fetch(`${API_BASE_URL}/usuarios`);
      if (!response.ok) {
        throw new Error('Erro ao listar usuários');
      }
      return await response.json();
    } catch (error) {
      console.error('Erro na requisição de listagem:', error);
      throw error;
    }
  }

  async function obter(id) {
    try {
      const response = await fetch(`${API_BASE_URL}/usuarios/${id}`);
      if (!response.ok) {
        throw new Error('Erro ao obter usuário');
      }
      return await response.json();
    } catch (error) {
      console.error('Erro na requisição de obtenção:', error);
      throw error;
    }
  }

  async function atualizar(id, novosDados) {
    try {
      const response = await fetch(`${API_BASE_URL}/usuarios/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(novosDados),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Erro ao atualizar usuário');
      }

      return await response.json();
    } catch (error) {
      console.error('Erro na requisição de atualização:', error);
      throw error;
    }
  }

  async function excluir(id) {
    try {
      const response = await fetch(`${API_BASE_URL}/usuarios/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) {
        throw new Error('Erro ao excluir usuário');
      }
      return await response.json();
    } catch (error) {
      console.error('Erro na requisição de exclusão:', error);
      throw error;
    }
  }

  // Funções utilitárias mantidas no cliente
  function validarEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  }

  function validarSenha(senha) {
    const regex = /^(?=.*[a-zA-Z])(?=.*[0-9])(?=.*[!@#$%^&*])(?=.{8,})/;
    return regex.test(senha);
  }

  return {
    criar,
    listar,
    obter,
    atualizar,
    excluir,
    validarEmail,
    validarSenha
  };
})();