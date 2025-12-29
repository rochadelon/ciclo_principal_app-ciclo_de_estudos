# 📚 CyclePro Blocks - App de Ciclo de Estudos

> Uma aplicação inovadora de gestão de ciclos de estudo que combina técnicas de **Pomodoro**, **Planejamento Adaptativo** e **IA Generativa** para otimizar sua produtividade acadêmica.

<div align="center">

![Status](https://img.shields.io/badge/Status-Em_Desenvolvimento-yellow)
![Versão](https://img.shields.io/badge/Versão-0.0.0-lightblue)
![Licença](https://img.shields.io/badge/Licença-MIT-green)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue)
![React](https://img.shields.io/badge/React-19.2-61dafb)

</div>

---

## 📖 Mapa de Conteúdos

Este README está organizado em seções interconectadas para facilitar navegação:

1. **[Visão Geral](#-visão-geral-da-arquitetura)** - Entenda o conceito e a proposta
2. **[Features](#-features-principais)** - Conheça as funcionalidades
3. **[Começar Rápido](#-começar-rápido)** - Setup inicial
4. **[Arquitetura](#-arquitetura-do-projeto)** - Estrutura técnica
5. **[Guia de Uso](#-guia-de-uso)** - Como usar cada feature
6. **[Tecnologias](#-stack-tecnológico)** - Dependências e ferramentas
7. **[Contribuindo](#-contribuindo)** - Como colaborar

---

## 🎯 Visão Geral da Arquitetura

A **CyclePro Blocks** foi desenvolvida com o objetivo de resolver um desafio comum entre estudantes: **como dividir o tempo de forma equilibrada entre múltiplas disciplinas?**

### 🧠 Conceito Fundamental

A app implementa o modelo de **ciclos de estudo adaptativos**:

```
┌─────────────────────────────────────────────────────────┐
│                  UM CICLO COMPLETO                       │
│                                                           │
│  Disciplina A (2 sessões) → 50 min de foco              │
│  Disciplina B (1 sessão)  → 25 min de foco              │
│  Disciplina C (3 sessões) → 75 min de foco              │
│                                                           │
│  Total: 150 min (2,5 horas)                             │
│  Propósito: Cobertura equitativa e equilibrada         │
└─────────────────────────────────────────────────────────┘
```

**Por que funciona?**
- ⚖️ **Equilíbrio**: Cada disciplina recebe atenção proporcional ao seu peso
- 🎯 **Foco**: Blocos pré-definidos reduzem decisões durante o estudo
- 📊 **Rastreamento**: Cada sessão é registrada com timestamps e anotações
- 🤖 **Inteligência**: IA sugere prioridades e estratégias de estudo

---

## 🚀 Features Principais

### 1️⃣ **Gerenciamento de Ciclos**
- Crie múltiplos ciclos independentes (Ex: "Ciclo Principal", "Ciclo Intensivo", "Ciclo Preparatório")
- Cada ciclo mantém suas disciplinas, pesos e cronômetros isolados
- Renomear e deletar ciclos com um clique
- Sincronização automática com `localStorage`

### 2️⃣ **Sistema de Blocos Inteligentes**
- **Blocos Dinâmicos**: Gerados automaticamente baseado no peso das disciplinas
- **Tópicos Específicos**: Atribua tópicos a cada bloco (Ex: "Português: Crase", "Matemática: Derivadas")
- **Visual Progressivo**: Veja sua cadeia completa em cards interativos
- **Foco Manual**: Clique no ícone 🎯 para definir um bloco como próximo manualmente

### 3️⃣ **Pomodoro Integrado**
- ⏱️ **Timer Dual**: Modo Foco (work) e Modo Pausa (break) com durações configuráveis
- 🔊 **Notificações Sonoras**: Alerta ao fim de cada sessão
- 📊 **Barra de Progresso**: Visualize em tempo real o progresso do seu timer
- 🎯 **Notas de Sessão**: Adicione observações rápidas durante o foco

### 4️⃣ **Log Detalhado de Atividades**
- 📝 Registro automático de cada sessão (tipo, duração, timestamp)
- ✏️ Edite notas de sessões anteriores
- 📈 Histórico completo com até 100 registros
- 🗑️ Limpe histórico quando necessário

### 5️⃣ **Insights Alimentados por IA**
- 🤖 Integração com **Google Generative AI (Gemini)**
- 💡 Sugestões personalizadas baseadas em suas disciplinas e tempo total
- 🎯 Identificação automática de prioridades
- 📚 Conselhos estratégicos para otimizar seu ciclo

### 6️⃣ **Visualização de Dados**
- 🥧 **Gráfico de Pizza**: Distribuição visual de horas por disciplina
- 📊 **Estatísticas**: Horas totais, peso de cada matéria, percentual de carga
- 📈 **Progresso em Tempo Real**: Acompanhe quantos blocos completou

---

## 🏃 Começar Rápido

### Pré-requisitos
- **Node.js** 18+ instalado
- **npm** ou **yarn** como gerenciador de pacotes
- Uma chave API do Google Generative AI (opcional, para feature de IA)

### Instalação em 3 passos

```bash
# 1️⃣ Clone o repositório
git clone https://github.com/rochadelon/ciclo_principal_app-ciclo_de_estudos.git
cd ciclo_principal_app-ciclo_de_estudos

# 2️⃣ Instale as dependências
npm install

# 3️⃣ Inicie o servidor de desenvolvimento
npm run dev
```

A app abrirá em `http://localhost:5173`

### Build para Produção

```bash
npm run build
npm run preview
```

---

## 🏗️ Arquitetura do Projeto

### Estrutura de Pastas

```
ciclo_principal_app-ciclo_de_estudos/
├── App.tsx                 # Componente principal (React)
├── types.ts               # Definições TypeScript
├── index.tsx              # Entrada da aplicação
├── index.html             # Template HTML
├── vite.config.ts         # Configuração do bundler
├── tsconfig.json          # Configuração TypeScript
├── package.json           # Dependências
├── services/
│   └── geminiService.ts   # Integração com Google Generative AI
└── .gitignore            # Arquivos ignorados pelo git
```

### Fluxo de Dados

```
┌─────────────────────────────────────────────────────────┐
│         STATE MANAGEMENT (React Hooks)                  │
│                                                           │
│  profiles[StudyProfile[]]                               │
│   ├── id, name, subjects, workDuration, breakDuration  │
│   └── completedBlocks, createdAt                        │
│                                                           │
│  currentProfileId → Sincroniza com localStorage         │
│  subjects[Subject[]] → Carregados do profile atual      │
│  completedBlocks → Rastreia blocos concluídos          │
│  timerMode & timeLeft → Gerencia Pomodoro              │
│  studyLogs[StudyLog[]] → Histórico de sessões          │
└─────────────────────────────────────────────────────────┘
              ↓
┌─────────────────────────────────────────────────────────┐
│         COMPUTED VALUES (useMemo)                        │
│                                                           │
│  calculatedData → Calcula horas por disciplina          │
│  allPossibleBlocks → Gera cadeia completa              │
│  nextStudyBlock → Identifica próximo bloco             │
│  progressPercentage → Calcula % de conclusão           │
└─────────────────────────────────────────────────────────┘
              ↓
┌─────────────────────────────────────────────────────────┐
│         UI COMPONENTS (Renderização)                    │
│                                                           │
│  Header → Profile Selector + Timer Centralizado         │
│  Left Sidebar → Settings, Disciplinas, Log              │
│  Main Area → Gráficos, Cadeia de Blocos                │
│  Right Panel → Insights de IA                           │
└─────────────────────────────────────────────────────────┘
```

### Tipos TypeScript Principais

```typescript
// Estrutura de uma disciplina
interface Subject {
  id: string;
  name: string;
  weight: number;        // Número de blocos (sessões)
  color: string;         // Cor para visualização
  topics?: string[];     // Tópicos específicos dos blocos
}

// Estrutura de um perfil de ciclo
interface StudyProfile {
  id: string;
  name: string;
  subjects: Subject[];
  completedBlocks: Record<string, boolean>;
  manualFocusId: string | null;
  workDuration: number;  // Minutos
  breakDuration: number; // Minutos
  createdAt: number;     // Timestamp
}

// Bloco calculado para visualização
interface CalculatedCycle {
  subjectId: string;
  name: string;
  weight: number;
  hours: number;
  percentage: number;
  color: string;
  topics?: string[];
}

// Registro de sessão de estudo
interface StudyLog {
  id: string;
  subjectName: string;
  type: 'work' | 'break';
  durationMinutes: number;
  timestamp: number;
  notes?: string;
}

// Insight gerado por IA
interface StudyInsight {
  title: string;
  advice: string;
  prioritySubject: string;
}
```

---

## 📚 Guia de Uso

### Cenário 1: Criar um Novo Ciclo

1. Clique na **seta dropdown** ao lado do nome do ciclo (header)
2. Clique no botão **"+ Novo"**
3. Renomeie o ciclo na caixa de entrada (parte inferior do menu)
4. Adicione disciplinas usando o ícone **+** na seção "Disciplinas"

### Cenário 2: Configurar Tópicos para um Bloco

1. Na seção **"Disciplinas"**, clique no ícone **📄** (alinhamento esquerdo) da disciplina desejada
2. Insira um tópico por linha (Ex: "Crase", "Regência", "Voz Passiva")
3. Clique em **"Salvar Tópicos"**
4. O peso da disciplina será atualizado automaticamente para o número de tópicos

**Dica**: Cada linha corresponde a um bloco de Pomodoro separado!

### Cenário 3: Usar o Pomodoro

1. **Inicie o Timer**: Clique no ícone ▶️ no header (modo centralizado)
2. **Monitore o Progresso**: Use a barra no topo da página
3. **Pausar/Retomar**: Clique no ícone ⏸️ ou ▶️
4. **Reiniciar**: Clique no ícone 🔄
5. **Som**: Ative/Desative com o ícone 🔊/🔕

**Notificação Automática**: Ao terminar o tempo, um alerta aparecerá alternando entre Foco e Pausa.

### Cenário 4: Completar um Bloco

**Opção A - Automática**:
- Quando o timer termina, a app registra automaticamente a sessão

**Opção B - Manual**:
- Clique no **card do bloco** para marcá-lo como concluído
- Se o timer estiver ativo, a app pergunta se deseja reiniciar

**Cenário 5: Consultar Insights de IA**

1. Preencha sua lista de disciplinas
2. Role até o final da página
3. Clique no botão **"Estratégia de Ciclo (IA)"**
4. Aguarde a análise (alguns segundos)
5. Leia as sugestões personalizadas

**Requisito**: Você precisa ter configurado uma variável de ambiente `VITE_GOOGLE_API_KEY`

### Cenário 6: Importar Múltiplas Disciplinas

1. Na seção **"Disciplinas"**, clique no ícone **📋** (lista)
2. Cole uma lista com uma matéria por linha
3. Clique em **"Processar"**
4. A app contará automaticamente ocorrências duplicadas como peso

**Exemplo**:
```
Português
Português
Matemática
Inglês
Inglês
Inglês
```
Resultado: Português (peso 2), Matemática (peso 1), Inglês (peso 3)

---

## 🛠️ Stack Tecnológico

### Frontend
| Tecnologia | Versão | Propósito |
|-----------|--------|----------|
| **React** | 19.2.3 | Framework UI |
| **TypeScript** | 5.8 | Type safety |
| **Vite** | 6.2 | Bundler e dev server |
| **Tailwind CSS** | Embutido | Estilização (via template) |
| **Recharts** | 3.6 | Gráficos de pizza |
| **Lucide React** | 0.562 | Ícones SVG |

### Integrações Externas
| Serviço | Propósito | Documentação |
|---------|----------|--------------|
| **Google Generative AI** | Insights com IA | [Google AI SDK](https://ai.google.dev) |
| **localStorage API** | Persistência de dados | Nativa do navegador |
| **Web Audio API** | Notificações sonoras | Nativa do navegador |

### Ferramentas de Desenvolvimento
```json
{
  "devDependencies": {
    "@types/node": "22.14.0",
    "@vitejs/plugin-react": "5.0.0",
    "typescript": "5.8.2"
  }
}
```

---

## 🔑 Variáveis de Ambiente

Para usar a feature de **Insights por IA**, configure:

```bash
# .env (na raiz do projeto)
VITE_GOOGLE_API_KEY=sua_chave_de_api_aqui
```

**Como obter a chave:**
1. Acesse [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Clique em **"Create API Key"**
3. Copie a chave gerada
4. Cole no arquivo `.env`

---

## 📊 Padrões de Design

### Sistema de Cores

A app usa uma paleta de **8 cores** para distinguir disciplinas:

```javascript
const COLORS = [
  '#6366f1',  // Índigo
  '#10b981',  // Esmeralda
  '#f59e0b',  // Âmbar
  '#ef4444',  // Vermelho
  '#8b5cf6',  // Violeta
  '#ec4899',  // Rosa
  '#06b6d4',  // Ciano
  '#84cc16'   // Lima
];
```

### Componentes Reutilizáveis

#### Card de Bloco
```tsx
<div className="p-5 rounded-2xl border-l-4 shadow-sm cursor-pointer">
  {/* Conteúdo do bloco */}
</div>
```

#### Botão Primário
```tsx
<button className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-bold">
  Ação
</button>
```

#### Status Badge
```tsx
<span className="bg-emerald-100 text-emerald-600 px-2 py-1 rounded-full text-xs font-bold">
  Completo
</span>
```

---

## 🔄 Fluxo de Sincronização com localStorage

### Dados Persistidos

```
📦 study_profiles
└── Array de todos os ciclos criados

📦 current_profile_id
└── ID do ciclo atualmente selecionado

📦 study_logs
└── Array dos últimos 100 registros de estudo
```

### Fluxo de Atualização

```
Estado Local (React)
        ↓
   useEffect
        ↓
   localStorage.setItem()
        ↓
   Dados Persistidos
```

**Migração Automática**:
Se você tinha dados no formato antigo, a app detecta e migra para o novo formato de perfis.

---

## 🤖 Integração com Google Generative AI

### Função: `getStudyInsights()`

```typescript
// Localização: services/geminiService.ts

const insights = await getStudyInsights(
  subjects,        // Array de disciplinas
  totalCycleHours  // Horas totais do ciclo
);

// Retorna: StudyInsight
{
  title: "Foco em Disciplinas Pesadas",
  advice: "Considere aumentar o tempo dedicado...",
  prioritySubject: "Matemática"
}
```

### Prompt Usado

A app envia um prompt estruturado:
```
"Analisando um ciclo de estudos com X disciplinas 
e Y horas de duração, qual é sua recomendação 
estratégica para otimizar a produtividade?"
```

---

## 📈 Métricas e Estatísticas

### Disponíveis na UI

- ⏱️ **Tempo Total do Ciclo**: Soma de todas as disciplinas
- 📊 **Distribuição por Disciplina**: Percentuais visuais
- ✅ **Taxa de Conclusão**: Porcentagem de blocos concluídos
- ⏰ **Tempo por Sessão**: Configurável (padrão: 25 min)
- 📅 **Histórico de 100 Últimas Sessões**: Com timestamps

### Não Persiste Alertas

A app **não rastreia dados entre dias** (a menos que você os copie manualmente). Cada novo acesso é um novo ciclo de estudo.

---

## 🔧 Customizações Avançadas

### Alterar Tempo do Pomodoro Padrão

Edite em `App.tsx`:
```typescript
// Linha ~100
const defaultProfile: StudyProfile = {
  // ...
  workDuration: 25,   // ← Mude aqui
  breakDuration: 5,   // ← Ou aqui
  // ...
};
```

### Adicionar Novas Cores

```typescript
const COLORS = [
  // ... cores existentes
  '#yourNewColor',
];
```

### Modificar Barra de Progresso do Header

```tsx
// Linha ~320
<div 
  className={`h-full transition-all duration-1000 ${timerMode === 'work' ? 'bg-indigo-600' : 'bg-emerald-500'}`}
  style={{ width: `${pomodoroProgress}%` }}
/>
```

---

## 🐛 Troubleshooting

### ❌ Timer não funciona
- Verifique se JavaScript está habilitado
- Recarregue a página
- Limpe o cache do navegador

### ❌ Dados desaparecem ao recarregar
- Verifique se localStorage não está bloqueado
- Tente abrir em modo incógnito
- Verifique console do navegador para erros

### ❌ IA não gera insights
- Verifique se `VITE_GOOGLE_API_KEY` está configurada
- Verifique console (F12) para erros de API
- Garanta que você tem pelo menos 1 disciplina adicionada

### ❌ Som não toca ao terminar timer
- Verifique se som não está mutado na página
- Clique no ícone 🔊 para ativar
- Alguns navegadores requerem interação do usuário primeiro

---

## 💡 Dicas de Uso Otimizado

### 1️⃣ Crie Múltiplos Ciclos
- **Ciclo Principal**: Seu roteiro de estudo regular
- **Ciclo Intensivo**: Para períodos de provas
- **Ciclo Preparatório**: Para novos conteúdos

### 2️⃣ Use Tópicos Estrategicamente
- Mapeie todos os tópicos de uma disciplina
- Um tópico = Uma sessão de foco = 25 min
- Priorize tópicos difíceis com pesos maiores

### 3️⃣ Configure Tempos Realistas
- Comece com 25 min (Pomodoro clássico)
- Ajuste conforme você experimenta
- Pausas curtas (5 min) para sessões curtas

### 4️⃣ Monitore seu Log
- Revise anotações ao final do dia
- Identifique padrões de produtividade
- Ajuste pesos baseado em resultados reais

### 5️⃣ Consulte IA Regularmente
- Use insights para validar sua estratégia
- Atualize disciplinas com feedback
- Reitere e refine seu ciclo

---

## 🤝 Contribuindo

Gostaria de contribuir? Ótimo! Siga os passos:

### Como Contribuir

1. **Fork** este repositório
2. Crie uma **branch** para sua feature (`git checkout -b feature/MinhaFeature`)
3. **Commit** suas mudanças (`git commit -m 'Adiciona MinhaFeature'`)
4. **Push** para a branch (`git push origin feature/MinhaFeature`)
5. Abra um **Pull Request**

### Ideias de Features

- [ ] Sincronização com Google Calendar
- [ ] Estatísticas em gráficos de tempo (tendências)
- [ ] Modo escuro nativo (sistema de temas)
- [ ] Exportar relatório em PDF
- [ ] Integração com Notion/Obsidian
- [ ] App mobile (React Native)
- [ ] Modo offline completo
- [ ] Gamificação (badges, streaks)

---

## 📜 Licença

Este projeto está sob a licença **MIT**. Consulte o arquivo [LICENSE](LICENSE) para detalhes.

---

## 👨‍💻 Autor

**Alan Delon Sousa Rocha**
- GitHub: [@rochadelon](https://github.com/rochadelon)
- Localização: Fortaleza, CE 🇧🇷
- Foco: Full-Stack Development, Data Science, Cloud Computing

---

## 🙏 Agradecimentos

- **React Team** por este incrível framework
- **Google Generative AI** por tornar possível a IA
- **Vite** pelo dev experience excepcional
- **Comunidade Open Source** pela inspiração

---

## 📞 Suporte

Encontrou um bug ou tem uma sugestão? 

- Abra uma **Issue** no GitHub
- Verifique [Issues Existentes](https://github.com/rochadelon/ciclo_principal_app-ciclo_de_estudos/issues)

---

<div align="center">

**⭐ Se este projeto ajudou você, considere dar uma estrela!**

[⬆ Voltar ao Topo](#-cyclepro-blocks---app-de-ciclo-de-estudos)

</div>
