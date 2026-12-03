# App de Estudos

Aplicativo web para acompanhar uma rotina intensiva de estudos em programação e inteligência artificial. Reúne agenda, cronômetro, cursos, materiais da faculdade, projetos e um radar de notícias de IA.

**[Acessar demonstração](https://plano-intensivo-ia-marcus-2026.marcusgarcia-cine.chatgpt.site)**

## Sobre o projeto

O aplicativo surgiu da necessidade de organizar 15 horas semanais de estudo, além da graduação, e transformar cursos em atividades práticas e projetos de portfólio. O plano inicial cobre Python, SQL, APIs, desenvolvimento web, machine learning, engenharia de IA, GPT, Claude, ferramentas empresariais e inglês.

## Funcionalidades

- **Meu dia:** atividades priorizadas, metas de três horas diárias e quinze horas semanais, cronômetro com pausa e retomada e registro de sessões.
- **Cronograma:** visualizações diária, semanal e mensal, edição de atividades, reagendamento e histórico de mudanças.
- **Trilhas e cursos:** plano inicial até agosto de 2027, links, carga horária estimada, progresso e registro de certificados.
- **Faculdade:** organização de disciplinas, PDFs, resumos, exercícios e revisões.
- **Projetos:** tarefas, marcos, aprendizados e links para repositórios e demonstrações.
- **Novidades de IA:** consulta a fontes oficiais, matérias e vídeos, com histórico de edições.
- **Personalização:** temas claro e escuro, cores de destaque e tons.
- **Backup:** exportação e importação dos dados em JSON, incluindo PDFs anexados.

## Tecnologias e arquitetura

O frontend usa HTML, CSS e JavaScript com módulos ES, sem framework. O armazenamento local usa IndexedDB para atividades, sessões e PDFs, e localStorage para preferências visuais. Um Worker serve os arquivos e consulta feeds públicos para a seção de novidades. O histórico de edições usa armazenamento de objetos R2 na implantação hospedada.

```text
dist/                 Interface, estilos, imagens e módulos do aplicativo
scripts/build-news.mjs Montagem do Worker com os arquivos da interface
worker/news-worker.js Consulta e seleção de notícias e API de histórico
```

## Executar localmente

Requisitos: Node.js recente e Python 3.

```bash
python3 -m http.server 8000 --directory dist
```

Abra http://localhost:8000. A interface e o armazenamento local funcionam nesse servidor estático. A seção de notícias depende do Worker e do armazenamento configurado na hospedagem.

Para montar o arquivo do Worker:

```bash
node scripts/build-news.mjs
```

O resultado é gerado em `dist/server/index.js`. A execução hospedada requer um ambiente compatível com Cloudflare Workers e uma vinculação R2 chamada `BUCKET`. A atualização agendada das notícias depende de um agendamento externo que acesse a rota de atualização.

## Armazenamento e limitações

Os dados pessoais de estudo ficam no navegador do dispositivo. Eles não sincronizam automaticamente entre Mac e celular. Use **Dados e backup** para transferi-los; importar um backup substitui os dados atuais após confirmação.

Os PDFs são armazenados localmente. Os resumos são inseridos manualmente. O radar usa feeds externos, sujeitos a disponibilidade e mudanças; os itens selecionados automaticamente podem exigir verificação na fonte original. O histórico inclui edições registradas pelo serviço e uma edição de 30/11/2026 parcialmente reconstituída.

A aplicação precisa de conexão para carregar o site hospedado e consultar as notícias. Informações de cursos, duração e certificados devem ser conferidas nas plataformas.

## Desenvolvimento

O planejamento inicial e as atividades podem ser editados no aplicativo. Os arquivos da interface estão em `dist/`; após alterações, execute novamente o script de montagem antes de publicar o Worker.
