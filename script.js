/* global document, window, fetch */

const API_URL = "http://localhost:4000/api";

function postCadastro(payload) {
  if (typeof fetch === "function") {
    return fetch(`${API_URL}/cadastros`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }).then(async function (response) {
      const data = await response.json();

      return {
        ok: response.ok,
        data,
      };
    });
  }

  return new Promise(function (resolve, reject) {
    const request = new XMLHttpRequest();

    request.open("POST", `${API_URL}/cadastros`, true);
    request.setRequestHeader("Content-Type", "application/json");

    request.onload = function () {
      try {
        resolve({
          ok: request.status >= 200 && request.status < 300,
          data: JSON.parse(request.responseText || "{}"),
        });
      } catch (error) {
        reject(error);
      }
    };

    request.onerror = function () {
      reject(new Error("API indisponível"));
    };

    request.send(JSON.stringify(payload));
  });
}

window.addEventListener("DOMContentLoaded", function () {
  const formCadastro = document.querySelector(".form-cadastro");

  if (!formCadastro) {
    return;
  }

  formCadastro.addEventListener("submit", async function (event) {
    event.preventDefault();

    const nomeInput = document.getElementById("nome");
    const emailInput = document.getElementById("email");
    const senhaInput = document.getElementById("senha");
    const mensagemEl = document.getElementById("mensagem-formulario");
    const submitButton = formCadastro.querySelector('button[type="submit"]');

    const nome = nomeInput ? nomeInput.value.trim() : "";
    const email = emailInput ? emailInput.value.trim().toLowerCase() : "";
    const senha = senhaInput ? senhaInput.value.trim() : "";

    function showMessage(texto, tipo) {
      if (!mensagemEl) {
        return;
      }

      mensagemEl.textContent = texto;
      mensagemEl.className = "mensagem-formulario";
      mensagemEl.classList.add(tipo);
    }

    function isValidEmail(value) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    }

    if (!nome || !email || !senha) {
      showMessage("Preencha todos os campos para continuar.", "mensagem-erro");
      return;
    }

    if (nome.length < 3) {
      showMessage("O nome precisa ter pelo menos 3 caracteres.", "mensagem-erro");
      return;
    }

    if (!isValidEmail(email)) {
      showMessage("Informe um e-mail válido.", "mensagem-erro");
      return;
    }

    if (senha.length < 6) {
      showMessage("A senha precisa ter pelo menos 6 caracteres.", "mensagem-erro");
      return;
    }

    try {
      if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = "Cadastrando...";
      }

      const result = await postCadastro({
        nome,
        email,
        senha,
      });

      if (!result.ok) {
        showMessage(result.data.message || "Erro ao cadastrar usuário.", "mensagem-erro");
        return;
      }

      showMessage("Cadastro realizado com sucesso no banco de dados.", "mensagem-sucesso");
      formCadastro.reset();
    } catch (error) {
      showMessage("Não foi possível conectar com a API.", "mensagem-erro");
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = "Cadastrar";
      }
    }
  });
});
