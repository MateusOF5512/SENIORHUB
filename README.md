# SeniorHub

Marketplace demonstrativo de serviços para a terceira idade. O cliente pesquisa profissionais, vê categorias e vagas, cadastra familiares e publica pedidos.

Os dados ficam em `basededados.json`, na raiz. O frontend só fala com a API. Não há pagamento, chat, contratação nem autenticação real.

Entrar escolhe uma conta fictícia e grava o id no navegador. Isso não é autorização.

## Como iniciar pelo CMD

Precisa de Python 3.12 e Node.js. O Python 3.14 não tem wheel pronta do `pydantic-core` usado aqui.

Se o prompt mostra `(base)`, o `python` é o do conda. Não use `python -m venv`. Use `py -3.12 -m venv .venv`. Um `.venv` criado pelo conda quebra o `uvicorn` com `No module named 'pydantic_core._pydantic_core'`. Nesse caso, feche o prompt, apague a pasta `.venv` e rode os comandos abaixo de novo.

Abra dois prompts de comando. Os dois ficam abertos enquanto o site estiver no ar.

### 1. Backend

```cmd
cd /d C:\Users\mateu\2_PESSOAL\SENIORHUB
py -3.12 -m venv .venv
.venv\Scripts\activate.bat
pip install -r backend\requirements.txt
uvicorn app.main:app --reload --app-dir backend
```

O `venv` e o `pip install` só na primeira vez. Nas próximas, ative o ambiente e suba o servidor:

```cmd
cd /d C:\Users\mateu\2_PESSOAL\SENIORHUB
.venv\Scripts\activate.bat
uvicorn app.main:app --reload --app-dir backend
```

API em `http://localhost:8000`. Documentação em `http://localhost:8000/docs`.

O processo não lê o arquivo `.env` (ele pode ser de outro projeto). A URL e a chave pública do Supabase existem só como configuração vazia, para uma troca futura de repositório. A chave administrativa não entra no app.

### 2. Frontend

No segundo prompt:

```cmd
cd /d C:\Users\mateu\2_PESSOAL\SENIORHUB\frontend
npm install
npm run dev
```

O `npm install` só na primeira vez. Depois basta:

```cmd
cd /d C:\Users\mateu\2_PESSOAL\SENIORHUB\frontend
npm run dev
```

Abre `http://localhost:5173`. A URL da API padrão é `http://localhost:8000/api/v1`. Para mudar, crie `frontend\.env` com `VITE_API_URL`.

## Testes do backend

Com o ambiente ativado, em outro prompt:

```cmd
cd /d C:\Users\mateu\2_PESSOAL\SENIORHUB
.venv\Scripts\activate.bat
python -m pytest backend\tests -q
```

## O que persiste

Criar vaga, editar, mudar status, cadastrar e excluir familiar, favoritar e atualizar o perfil gravam em `basededados.json` e continuam depois de reiniciar o backend.


git add .
git commit -m "fix: permitir host Render no vite preview"
git push

