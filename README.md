# FREE BOX Backend

Este é o backend completo para o jogo "FREE BOX", desenvolvido com Node.js, Express, Socket.io e MongoDB.

## Funcionalidades

O servidor inclui as seguintes funcionalidades:

1.  **Autenticação**: Registro, login, perfil do jogador.
2.  **Sistema de Moedas e Diamantes**: Adicionar/gastar ouro e diamantes, recompensa diária.
3.  **Loja**: Listagem e compra de skins, emotes e baús.
4.  **Inventário**: Visualização de itens possuídos e equipar skins.
5.  **Sistema de Amigos**: Enviar/aceitar/rejeitar solicitações, listar amigos.
6.  **Dar Itens para Amigos**: Enviar ouro, diamantes ou baús para amigos com limite diário e histórico.
7.  **Chat Global**: Chat em tempo real com filtro de palavras ofensivas e anti-spam.
8.  **Multiplayer (Battle Royale)**: Fila de partida, criação de salas, loop de jogo, detecção de morte, zona de segurança e recompensas.
9.  **Ranking Global**: Top 100 jogadores por kills, nível, ouro e vitórias.
10. **Estatísticas**: Total de partidas, kills, vitórias, ouro ganho e diamantes.

## Estrutura do Projeto

```
free-box-backend/
├── models/               # Definições dos modelos MongoDB
│   ├── ChatMessage.js
│   ├── FriendRequest.js
│   ├── Gift.js
│   ├── Match.js
│   └── User.js
├── routes/               # Rotas da API REST
│   ├── authRoutes.js
│   ├── economyRoutes.js
│   ├── friendRoutes.js
│   ├── shopRoutes.js
│   └── statsRoutes.js
├── socket/               # Lógica do Socket.io para chat e multiplayer
│   └── index.js
├── middleware/           # Middlewares (ex: autenticação JWT)
│   └── auth.js
├── .env.example          # Exemplo de variáveis de ambiente
├── package.json          # Dependências e scripts do projeto
└── server.js             # Arquivo principal do servidor
```

## Instalação e Execução Local

1.  **Clone o repositório:**
    ```bash
    git clone <URL_DO_SEU_REPOSITORIO>
    cd free-box-backend
    ```

2.  **Instale as dependências:**
    ```bash
    npm install
    ```

3.  **Configure as variáveis de ambiente:**
    Crie um arquivo `.env` na raiz do projeto e adicione as seguintes variáveis:
    ```
    PORT=3000
    MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/freebox?retryWrites=true&w=majority
    JWT_SECRET=sua_chave_secreta_jwt
    ```
    *   `MONGODB_URI`: Obtenha sua string de conexão no MongoDB Atlas.
    *   `JWT_SECRET`: Uma string secreta forte para assinar os tokens JWT.

4.  **Inicie o servidor:**
    ```bash
    npm start
    # Ou para desenvolvimento com hot-reload:
    # npm run dev
    ```

## Deploy no Railway.app

1.  **Crie uma conta no Railway.app:**
    Se você ainda não tem uma, crie uma conta em [Railway.app](https://railway.app/).

2.  **Crie um banco de dados MongoDB Atlas:**
    *   Vá para [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
    *   Crie uma conta gratuita (M0 Cluster).
    *   Crie um novo projeto e um novo cluster.
    *   Configure o acesso à rede para permitir conexões de qualquer IP (0.0.0.0/0) ou adicione os IPs do Railway (consulte a documentação do Railway para IPs específicos).
    *   Crie um usuário de banco de dados com senha.
    *   Obtenha a string de conexão (URI) para o seu cluster. Ela será algo como `mongodb+srv://<username>:<password>@cluster.mongodb.net/freebox?retryWrites=true&w=majority`.

3.  **Conecte seu repositório GitHub ao Railway:**
    *   No Railway, crie um novo projeto.
    *   Escolha a opção "Deploy from GitHub Repo" e selecione o repositório onde você clonou ou enviou este projeto.

4.  **Adicione as variáveis de ambiente no Railway:**
    *   No seu projeto Railway, vá para a aba "Variables".
    *   Adicione as seguintes variáveis:
        *   `PORT`: `3000` (ou a porta que você preferir)
        *   `MONGODB_URI`: A string de conexão que você obteve do MongoDB Atlas.
        *   `JWT_SECRET`: A mesma chave secreta que você usou localmente.

5.  **Deploy Automático:**
    O Railway detectará automaticamente o `package.json` e fará o deploy do seu aplicativo Node.js. Ele usará o script `npm start` para iniciar o servidor.

## Modelos MongoDB

Os modelos de dados para o MongoDB estão definidos na pasta `models/`:

*   `User.js`: Gerencia informações do jogador, como autenticação, inventário, estatísticas e moedas.
*   `FriendRequest.js`: Armazena solicitações de amizade entre jogadores.
*   `Gift.js`: Registra os presentes enviados entre jogadores.
*   `ChatMessage.js`: Armazena as mensagens do chat global.
*   `Match.js`: Registra os detalhes das partidas Battle Royale.

## Rotas da API

Todas as rotas da API REST estão localizadas na pasta `routes/`.

*   `/api/auth`: Registro, login, perfil.
*   `/api/economy`: Adicionar/gastar ouro e diamantes, recompensa diária.
*   `/api/shop`: Listar e comprar itens da loja.
*   `/api/friends`: Gerenciar amigos e presentes.
*   `/api/ranking`: Rankings globais.
*   `/api/stats`: Estatísticas do jogador.

## Socket.io

A lógica do Socket.io para o chat global e o sistema multiplayer Battle Royale está em `socket/index.js`.

*   **Chat Global**: Eventos para entrar/sair do chat, enviar mensagens e receber atualizações de usuários online.
*   **Multiplayer**: Eventos para entrar/sair da fila, movimentação, tiro, dano, morte e atualizações de estado do jogo.

---

**Desenvolvido por Manus AI**
