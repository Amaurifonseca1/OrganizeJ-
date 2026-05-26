/* global document, window, fetch */

const API_URL = "http://localhost:4000/api";

window.addEventListener("DOMContentLoaded", function () {
  const mobileMenuBtn = document.querySelector(".mobile-menu-btn");
  const navMenu = document.querySelector(".nav-menu");
  const navLinks = document.querySelectorAll(".nav-menu a");
  const formCadastro = document.querySelector(".form-cadastro");

  if (mobileMenuBtn && navMenu) {
    mobileMenuBtn.addEventListener("click", function () {
      navMenu.classList.toggle("active");
    });
  }

  navLinks.forEach(function (link) {
    link.addEventListener("click", function () {
      if (navMenu) {
        navMenu.classList.remove("active");
      }
    });
  });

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

    if (!nome || !email || !senha) {
      showMessage("Preencha todos os campos para continuar.", "mensagem-erro");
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

      const response = await fetch(`${API_URL}/cadastros`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nome,
          email,
          senha,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        showMessage(data.message || "Erro ao cadastrar usuário.", "mensagem-erro");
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
