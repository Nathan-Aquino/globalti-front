# Manual de Uso - Sistema de Agendamentos de Transferências

## Tecnologias Utilizadas
- Vue 3
- Vite
- Vuetify 3
- Axios
- Yup
- Vue3-Toastify

## Pré-requisitos
- Node.js (versão 16 ou superior)
- npm (gerenciador de pacotes do Node)

## Instalação e Execução Local

1. **Clone o repositório:**
   ```bash
   git clone <url-do-repositorio>
   cd globalti-front
   ```

2. **Instale as dependências:**
   ```bash
   npm install
   ```

3. **Configure a API:**
   - Certifique-se de que a API backend (em http://localhost:8080) esteja rodando.

4. **Execute o projeto:**
   ```bash
   npm run dev
   ```
   O sistema estará disponível em `http://localhost:3000` (ou porta informada pelo terminal).

## Funcionalidades
- Cadastro de novos agendamentos de transferência
- Listagem (extrato) de todos os agendamentos cadastrados
- Exclusão de agendamentos
- Validação de campos e feedback visual

## Observações
- O sistema exibe todos os agendamentos cadastrados em formato de extrato.
- Para funcionamento completo, é necessário que a API backend esteja ativa.
- As datas são exibidas no formato brasileiro (dd/mm/yyyy) e valores sempre com duas casas decimais.

