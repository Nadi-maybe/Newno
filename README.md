# Newno

Editor de páginas estilo bloco, com hierarquia de páginas, comando `/` e modo escuro — inspirado no Notion.

> 📸 Adicione aqui um GIF/screenshot do app rodando (recomendado antes de publicar o repositório).

## ✨ Funcionalidades (MVP)

- **Sidebar hierárquica** — páginas e subpáginas infinitas, com criar / renomear / excluir
- **Editor de blocos rico** — títulos, parágrafos, listas, listas numeradas, to-do list, citação, código, divisor
- **Comando `/`** — digite `/` em qualquer lugar do editor para inserir um bloco, como no Notion
- **Imagens** — cole (`Ctrl+V`), arraste um arquivo, ou use `/Imagem`. Redimensione pelo cantinho, remova pelo ícone de lixeira ao passar o mouse. Guardadas no IndexedDB do navegador (não no localStorage) para suportar arquivos maiores
- **Fórmulas matemáticas** — `/Fórmula` insere uma equação em LaTeX (bloco ou em linha), renderizada com KaTeX. Clique na fórmula para editar o LaTeX; aperte **TAB** dentro da edição para abrir um menu de símbolos comuns (quadrado, raiz, fração, somatório, integral etc.)
- **Cor da fonte** — selecione qualquer texto para abrir a barra de formatação flutuante (negrito, itálico, tachado, código, link e paleta de cores, incluindo cor customizada)
- **Quadros de post-its** — crie um "Quadro" pela sidebar para ter um mural com notas adesivas coloridas, arrastáveis e redimensionáveis, com cor de fundo e cor de fonte independentes
- **Post-its flutuantes globais** — `Ctrl+Tab` (ou o botão amarelo no canto inferior esquerdo) cria um post-it solto por cima de qualquer página, útil para anotações rápidas fora da hierarquia
- **Player de música flutuante** — rádio lo-fi (YouTube) ou qualquer playlist pública do Spotify, tocando enquanto você escreve, arrastável pela tela
- **Drag & drop de blocos** — arraste pelo ⠿ à esquerda de cada bloco para reordenar
- **Drag & drop de páginas** — arraste uma página sobre outra na sidebar para torná-la subpágina
- **Ícone de página** — escolha um emoji para cada página
- **Salvamento automático** — tudo é persistido no `localStorage` (debounce de 400ms)
- **Busca global** — filtre páginas pelo título na sidebar
- **Modo escuro** — ativado por padrão
- **Responsivo** — sidebar retrátil, funciona bem no celular
- **Atalhos de teclado** — negrito (`Ctrl/Cmd+B`), itálico (`Ctrl/Cmd+I`), etc. (via TipTap StarterKit)

## 🧱 Stack técnica

- [Next.js 15](https://nextjs.org) (App Router) + TypeScript
- [Tailwind CSS](https://tailwindcss.com)
- [TipTap](https://tiptap.dev) (editor rico baseado em ProseMirror)
- [KaTeX](https://katex.org) (renderização de fórmulas matemáticas)
- [Framer Motion](https://www.framer.com/motion/) (animações)
- [Zustand](https://zustand-demo.pmnd.rs/) (estado global)
- [Lucide Icons](https://lucide.dev)

## 🚀 Rodando localmente

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

## 📦 Build de produção

```bash
npm run build
npm start
```

## ☁️ Deploy na Vercel

```bash
npm i -g vercel
vercel
```

Ou conecte o repositório do GitHub diretamente em [vercel.com/new](https://vercel.com/new) — o projeto já está pronto para deploy sem configuração adicional.

**Demo:** _adicione aqui o link depois do deploy_

## 🗺️ Roadmap (funcionalidades avançadas)

- [ ] Banco de dados embutido (tabelas / boards estilo Kanban)
- [ ] Propriedades de página (tags, status, data)
- [ ] Busca global com preview de conteúdo (não só título)
- [ ] Modo publicação (link público somente-leitura)
- [ ] Colaboração em tempo real
- [ ] Autenticação no Spotify para tocar suas próprias playlists privadas (hoje funciona só com playlists públicas via embed, sem login)

> ⚠️ **Sobre imagens:** ficam salvas localmente no navegador (IndexedDB), então não sincronizam entre dispositivos e são perdidas se o usuário limpar os dados do site. Para produção real, o ideal é subir para um serviço como Vercel Blob, Cloudinary ou S3.

> ⚠️ **Sobre o atalho Ctrl+Tab:** alguns navegadores (principalmente em abas múltiplas) reservam esse atalho para trocar de aba e podem não deixar o site interceptá-lo. Por isso o botão amarelo flutuante no canto inferior esquerdo faz a mesma coisa como alternativa garantida.

## 📁 Estrutura do projeto

```
newno/
├── app/                  # App Router (layout, página raiz, estilos globais)
├── components/           # Componentes React (Sidebar, Editor, Workspace...)
├── lib/
│   ├── tiptap/           # Extensões customizadas do TipTap (slash command, drag handle)
│   ├── types.ts          # Tipos compartilhados (Page, NewnoData)
│   ├── storage.ts         # Persistência em localStorage
│   └── useStore.ts        # Store global (Zustand)
└── public/
```

## ♿ Acessibilidade & performance

- Elementos interativos com `aria-label`
- Contraste ajustado para modo claro e escuro
- Bundle inicial enxuto (~172kB da rota principal) e build estático

## 📝 Licença

Livre para uso pessoal e educacional.
