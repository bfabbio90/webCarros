# WebCarros

Catálogo de carros novos e seminovos. Qualquer visitante pode navegar e buscar anúncios; usuários com conta podem publicar os próprios carros, com fotos, e removê-los depois. O frontend é feito em React com TypeScript e o Firebase cuida de autenticação, banco de dados e armazenamento das imagens.

Projeto de estudo e portfólio. Os anúncios não são reais.

## Funcionalidades

- Cadastro e login com e-mail e senha (Firebase Authentication)
- Página inicial com os anúncios mais recentes e busca por nome
- Página de detalhes com galeria de fotos e botão de contato pelo WhatsApp
- Painel do usuário, acessível só com login, listando os próprios anúncios
- Formulário de novo anúncio com upload de imagens JPEG ou PNG para o Cloud Storage
- Exclusão de anúncio pelo dono, apagando também as imagens do Storage
- Validação de formulários com React Hook Form e Zod

## Tecnologias

- React 19, TypeScript e Vite
- Tailwind CSS 4
- React Router 7
- React Hook Form e Zod
- Firebase: Authentication, Cloud Firestore e Cloud Storage
- Swiper, React Icons e React Hot Toast
- Docker e Nginx para servir o build de produção

## Estrutura

```
src/
├── assets/       logo
├── components/   container, header, dashboardHeader, input, layout
├── contexts/     AuthContext (usuário logado)
├── pages/        home, car, login, register, dashboard, dashboard/new
├── routes/       rota privada
├── services/     conexão com o Firebase
├── types/        tipos compartilhados
├── utils/        funções auxiliares
├── App.tsx       definição das rotas
└── main.tsx      ponto de entrada
```

## Rodando localmente

Requisitos: Node.js 20 ou superior e um projeto no [Firebase](https://console.firebase.google.com/) com Authentication (provedor e-mail/senha), Firestore e Storage ativados.

```bash
git clone https://github.com/bfabbio90/webCarros.git
cd webCarros
npm install
cp .env.example .env
```

Preencha o `.env` com a configuração do app web do Firebase (Configurações do projeto > Seus apps) e inicie o servidor de desenvolvimento:

```bash
npm run dev
```

A aplicação abre em `http://localhost:5173`.

Outros scripts:

- `npm run build`: checa os tipos e gera o build em `dist/`
- `npm run preview`: serve o build localmente
- `npm run lint`: roda o ESLint

## Docker

O `Dockerfile` compila a aplicação com Node e serve os arquivos estáticos com Nginx. O `nginx.conf` redireciona qualquer rota para o `index.html`, o que permite recarregar páginas internas sem erro 404.

O Vite embute as variáveis de ambiente durante o build, então elas precisam ser passadas como `--build-arg`:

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

Depois acesse `http://localhost:8080`.

## Regras de segurança do Firebase

O `.env` fica fora do repositório pelo `.gitignore`. Ainda assim, a configuração web do Firebase acaba exposta no navegador de qualquer jeito, então o que protege os dados são as Security Rules. As regras abaixo deixam a leitura pública e limitam escrita e exclusão ao dono do anúncio.

Firestore:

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

Storage (imagens de até 5 MB, apenas JPEG e PNG):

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
