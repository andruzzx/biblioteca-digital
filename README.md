# Biblioteca Digital

Biblioteca pessoal de leitura: organize seus livros, acompanhe o progresso,
avalie com estrelas, faça anotações e leia seus PDFs dentro do próprio app.

## Como abrir

É um site estático, sem instalação e sem servidor:

1. Baixe ou clone este repositório.
2. Abra o arquivo `index.html` no navegador (toque duplo no arquivo, ou
   arraste-o para a janela do navegador).

Também funciona servido por qualquer servidor estático, por exemplo:

```bash
python3 -m http.server 8000
# depois abra http://localhost:8000
```

## O que o app faz

- **Estante**: todos os livros em cartões com capa, título, autor, ano, status
  (Quero ler / Lendo / Lido), nota em estrelas, favorito e barra de progresso.
- **Lendo agora**: seção no topo com os livros em leitura, barra de progresso
  e campo para registrar em que página você parou.
- **Adicionar livros** de três jeitos:
  1. **Buscar no catálogo**: pesquisa na Open Library (título ou autor) e
     adiciona o resultado com capa, ano e número de páginas.
  2. **Manual**: título, autor, ano e total de páginas.
  3. **Enviar arquivo**: anexa um PDF ou EPUB do aparelho. PDFs abrem no
     leitor dentro do app; EPUBs ficam guardados para baixar.
- **Detalhes do livro**: mudar status, página atual, nota (0,5 a 5 estrelas),
  anotações, favoritar, editar os dados, excluir e anexar/ver/baixar o arquivo.
- **Filtros e busca**: por status, só favoritos, busca por título/autor e
  ordenação (mais recentes, título, autor ou progresso).

## Onde os dados ficam

- Os dados dos livros ficam no `localStorage` do navegador.
- Os arquivos enviados (PDF/EPUB) ficam no `IndexedDB` do navegador.
- Nada é enviado para nenhum servidor: seus livros e arquivos ficam só no
  seu aparelho e navegador.

> O app já vem com 16 livros de Clarice Lispector e C. S. Lewis na estante.
> Você pode excluir qualquer um deles no detalhe do livro.

## Publicar com o GitHub Pages

1. Crie um repositório no GitHub (por exemplo, `biblioteca-digital`) e envie
   estes arquivos para ele.
2. No repositório, abra **Settings → Pages**.
3. Em **Build and deployment → Source**, escolha **Deploy from a branch**.
4. Em **Branch**, selecione a branch principal (`main`) e a pasta `/ (root)`.
5. Clique em **Save**. Depois de alguns instantes o site estará no ar em
   `https://<seu-usuario>.github.io/biblioteca-digital/`.

## Arquivos

- `index.html` — estrutura da página
- `styles.css` — visual (claro/escuro automático, mobile-first)
- `app.js` — toda a lógica do app
- `README.md` — este arquivo

## Privacidade

Nenhum PDF de livro é incluído neste repositório. Os arquivos de leitura são
adicionados por você, no seu aparelho, e nunca saem dele.
