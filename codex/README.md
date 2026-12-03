# TaskLite

Gerenciador de tarefas em HTML5, CSS3 e JavaScript puro. Adicione tarefas, marque como concluídas ou pendentes, exclua itens e acompanhe os totais enquanto alterna entre os três filtros. As alterações são salvas automaticamente no `localStorage` do navegador.

## Executar localmente

Abra `public/index.html` no navegador. Para usar um endereço local fixo e testar a persistência de forma confiável, execute o comando abaixo na raiz do projeto com Python 3 instalado.

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory public
```

Acesse [http://127.0.0.1:8000](http://127.0.0.1:8000). No Windows, se o comando `python` estiver indisponível, tente `py` com os mesmos argumentos. Use `Ctrl+C` para encerrar o servidor de arquivos.

As tarefas ficam no perfil do navegador e no endereço usado para abrir a aplicação. Abrir a versão hospedada ou usar outro navegador inicia um armazenamento separado. A persistência ao abrir o arquivo diretamente depende do suporte do navegador ao `localStorage` em URLs `file:`.

## Hospedar no Render

Envie os arquivos para um repositório Git, escolha **New → Static Site** no Render e conecte o repositório. Mantenha a raiz do repositório e informe os seguintes valores. O comando `true` termina com sucesso e permite publicar os arquivos estáticos diretamente. [Documentação do Render Static Sites](https://render.com/docs/static-sites)

| Campo | Valor |
| --- | --- |
| Build Command | `true` |
| Publish Directory | `public` |

## Estrutura

```text
.
├── public/
│   ├── index.html
│   ├── css/
│   │   └── style.css
│   └── js/
│       └── script.js
├── README.md
└── .gitignore
```
