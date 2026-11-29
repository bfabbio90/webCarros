# 🚗 WebCarros

Catálogo de veículos novos e seminovos onde usuários autenticados podem anunciar, visualizar e excluir carros. O projeto foi desenvolvido do zero para aprofundar conhecimentos fullstack, indo do frontend em **React + TypeScript** até a integração com o **Firebase** como backend.

> ⚠️ Projeto fictício, criado para fins de estudo e portfólio.

## ✨ Funcionalidades

- Cadastro e login de usuários com Firebase Authentication
- Listagem pública dos carros anunciados, ordenados pelos mais recentes
- Busca de carros pelo nome
- Página de detalhes com galeria de fotos (Swiper) e contato direto via WhatsApp
- Painel do usuário (rota protegida) com seus anúncios
- Cadastro de anúncios com upload de imagens para o Firebase Storage
- Exclusão de anúncios (somente pelo proprietário), removendo também as imagens
- Validação de formulários com React Hook Form + Zod
- Notificações com React Hot Toast
- Layout responsivo com Tailwind CSS

## 🔧 Tecnologias

| Camada | Tecnologias |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS 4 |
| Rotas | React Router 7 |
| Formulários | React Hook Form, Zod |
| Backend (BaaS) | Firebase Authentication, Cloud Firestore, Cloud Storage |
| UI | Swiper, React Icons, React Hot Toast |
| Deploy | Docker (multi-stage) + Nginx |

## 📁 Estrutura de pastas

```
webCarros/
├── public/                  # Arquivos estáticos (favicon)
├── src/
│   ├── assets/              # Imagens (logo)
│   ├── components/          # Componentes reutilizáveis
│   │   ├── container/
│   │   ├── dashboardHeader/
│   │   ├── header/
│   │   ├── input/
│   │   └── layout/
│   ├── contexts/            # AuthContext (estado global de autenticação)
│   ├── pages/               # Páginas da aplicação
│   │   ├── car/             # Detalhes do carro
│   │   ├── dashboard/       # Painel do usuário + cadastro (new/)
│   │   ├── home/
│   │   ├── login/
│   │   └── register/
│   ├── routes/              # Rota privada
│   ├── services/            # Conexão com o Firebase
│   ├── types/               # Tipagens compartilhadas
│   ├── utils/               # Funções auxiliares
│   ├── App.tsx              # Definição das rotas
│   └── main.tsx             # Ponto de entrada
├── .env.example             # Modelo das variáveis de ambiente
├── Dockerfile
├── nginx.conf
└── package.json
```

## ⚙️ Pré-requisitos

- [Node.js](https://nodejs.org/) 20+
- Um projeto no [Firebase](https://console.firebase.google.com/) com **Authentication (e-mail/senha)**, **Firestore** e **Storage** ativados
- (Opcional) [Docker](https://www.docker.com/)

## ▶️ Como executar

1. Clone o repositório:

   ```bash
   git clone https://github.com/bfabbio90/webCarros.git
   cd webCarros
   ```

2. Instale as dependências:

   ```bash
   npm install
   ```

3. Configure as variáveis de ambiente copiando o modelo e preenchendo com os dados do seu app web no Firebase (*Configurações do projeto > Seus apps*):

   ```bash
   cp .env.example .env
   ```

4. Rode em modo de desenvolvimento:

   ```bash
   npm run dev
   ```

   A aplicação ficará disponível em `http://localhost:5173`.

### Scripts disponíveis

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento |
| `npm run build` | Verifica os tipos e gera o build de produção em `dist/` |
| `npm run preview` | Serve localmente o build de produção |
| `npm run lint` | Executa o ESLint |

## 🐳 Docker

O `Dockerfile` usa um build multi-stage: o Node.js compila a aplicação e o Nginx serve os arquivos estáticos (com fallback para o `index.html`, necessário para as rotas do React Router).

Como o Vite embute as variáveis no momento do build, passe-as como `--build-arg`:

```bash
docker build -t webcarros \
  --build-arg VITE_FIREBASE_API_KEY=... \
  --build-arg VITE_FIREBASE_AUTH_DOMAIN=... \
  --build-arg VITE_FIREBASE_PROJECT_ID=... \
  --build-arg VITE_FIREBASE_STORAGE_BUCKET=... \
  --build-arg VITE_FIREBASE_MESSAGING_SENDER_ID=... \
  --build-arg VITE_FIREBASE_APP_ID=... \
  .

docker run -p 8080:80 webcarros
```

Acesse em `http://localhost:8080`.

## 🔐 Segurança

- O arquivo `.env` está no `.gitignore` e **nunca** deve ser versionado.
- A configuração web do Firebase não é um segredo (ela vai para o navegador de qualquer forma). Quem protege os dados são as **Security Rules**. Sugestão de regras mínimas:

**Firestore**

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /cars/{carId} {
      allow read: if true;
      allow create: if request.auth != null && request.resource.data.uid == request.auth.uid;
      allow update, delete: if request.auth != null && resource.data.uid == request.auth.uid;
    }
  }
}
```

**Storage**

```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /images/{userId}/{imageId} {
      allow read: if true;
      allow create, update: if request.auth != null && request.auth.uid == userId
                   && request.resource.size < 5 * 1024 * 1024
                   && request.resource.contentType.matches('image/(jpeg|png)');
      allow delete: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

## 👤 Autor

Desenvolvido por **Bruno Fabbio**. [GitHub](https://github.com/bfabbio90)
