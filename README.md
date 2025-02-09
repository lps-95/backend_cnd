# **App - Consulta de Certidão Negativa de Débitos (CND)**

> **Objetivo:** Criar um sistema para permitir que usuários consultem **Certidões Negativas de Débitos (CNDs)** em **250 órgãos públicos** de forma segura, rápida e eficiente.

---

## **✅ RFs (Requisitos Funcionais)**

- [ ] Deve ser possível **cadastrar um usuário** no sistema;
- [ ] Deve ser possível **autenticar um usuário** no sistema;
- [ ] Deve ser possível **um usuário recuperar sua senha** caso esqueça;
- [ ] Deve ser possível **obter o perfil de um usuário logado**;
- [ ] Deve ser possível **o usuário consultar uma CND** informando CPF/CNPJ e órgão público desejado;
- [ ] Deve ser possível **o usuário ver seu histórico de consultas** realizadas;
- [ ] Deve ser possível **o usuário baixar uma CND em PDF** após a consulta;
- [ ] Deve ser possível **um administrador cadastrar novos órgãos públicos** no sistema;
- [ ] Deve ser possível **um administrador editar ou excluir órgãos públicos cadastrados**;
- [ ] Deve ser possível **consultar um órgão público específico** e obter detalhes como API disponível, tempo médio de resposta e se suporta scraping;
- [ ] Deve ser possível **o usuário favoritar órgãos públicos** para consultas rápidas;
- [ ] Deve ser possível **o sistema notificar usuários** sobre alterações em órgãos públicos ou mudanças nas regras de consulta;
- [ ] Deve ser possível **buscar órgãos públicos por nome, estado ou cidade**;
- [ ] O sistema deve permitir **consultas assíncronas** (fila de processamento) para evitar bloqueios;
- [ ] O sistema deve permitir **autenticação via redes sociais (Google, Facebook, Apple ID)**.

---

## **✅ RNs (Regras de Negócio)**

- [ ] **O usuário não pode se cadastrar com um e-mail já existente**;
- [ ] **O usuário só pode consultar CNDs de órgãos públicos disponíveis no sistema**;
- [ ] **O usuário não pode realizar consultas ilimitadas por dia** (limite baseado no plano de uso);
- [ ] **O usuário não pode baixar a CND sem realizar uma consulta prévia**;
- [ ] **Apenas administradores podem cadastrar, editar ou excluir órgãos públicos**;
- [ ] **Apenas administradores podem definir novos métodos de integração (API ou Web Scraping)** para os órgãos públicos;
- [ ] **O sistema deve validar a localização do usuário para órgãos que exigem verificação geográfica**;
- [ ] **O sistema deve armazenar logs de todas as ações administrativas** (cadastro/exclusão de órgãos, consultas realizadas, etc.);
- [ ] **O sistema deve implementar um limite de requisições (Rate Limit) para evitar abuso da API**;
- [ ] **O sistema deve suportar processamento offline de consultas**, permitindo que o usuário faça a solicitação e a sincronize quando houver conexão com a internet.

---

## **✅ RNFs (Requisitos Não-Funcionais)**

- [ ] **A senha do usuário deve estar criptografada** (Bcrypt com salt seguro);
- [ ] **Os dados da aplicação devem ser persistidos em um banco PostgreSQL**;
- [ ] **Todas as listas de dados devem ser paginadas com 20 itens por página**;
- [ ] **O usuário deve ser identificado por um JWT (JSON Web Token)** após autenticação;
- [ ] **O sistema deve implementar um mecanismo de cache (Redis)** para otimizar consultas frequentes;
- [ ] **O sistema deve armazenar logs detalhados** utilizando **Winston, Datadog ou LogRocket**;
- [ ] **A API deve implementar um sistema de Rate Limiting** para evitar abuso;
- [ ] **A infraestrutura deve ser escalável** para suportar um grande número de usuários simultâneos;
- [ ] **O sistema deve enviar notificações push** para usuários frequentes via **Firebase Cloud Messaging ou OneSignal**;
- [ ] **O sistema deve suportar WebSockets** para atualizações em tempo real de consultas pendentes;
- [ ] **O sistema deve ser compatível com filas de processamento (RabbitMQ)** para consultas assíncronas.

---

*Sistema de consulta de CND**, focando em:

✅ **Consultas assíncronas** para evitar bloqueios de API;

✅ **Suporte a Scraping e APIs** para múltiplos órgãos públicos;

✅ **Histórico de consultas e geração de PDFs**;

✅ **Suporte a autenticação via e-mail e senha**;

✅ **Mecanismos de cache e fila para otimizar requisições**;

✅ **Monitoramento e logs para rastrear ações administrativas**.
