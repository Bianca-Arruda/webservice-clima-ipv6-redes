# Webservice de Clima e Monitoramento de Redes (HTTPS / IPv6)

<p align="center">   
   <img src="https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white" />   
   <img src="https://img.shields.io/badge/OpenWeather-E65C00?style=for-the-badge&logo=openweather&logoColor=white" />   
   <img src="https://img.shields.io/badge/HTTPS%2FSSL-Security-green?style=for-the-badge&logo=letsencrypt&logoColor=white" />   
   <img src="https://img.shields.io/badge/IPv6-Network-blue?style=for-the-badge&logo=cisco&logoColor=white" />   
   <img src="https://img.shields.io/badge/Chart.js-FF6384?style=for-the-badge&logo=chart.js&logoColor=white" /> 
</p>

## Sobre o projeto

Projeto desenvolvido para a disciplina de **Gerência de Redes de Computadores**. A proposta da atividade era implementar a simulação de um Web Service, utilizando Python, com liberdade para escolher o exemplo de aplicação.

Para o desenvolvimento, escolhi criar um serviço de consulta de informações climáticas integrado a um painel de monitoramento de conexões de rede.

O servidor foi implementado utilizando os módulos `socket` e `ssl` do Python, sem o uso de frameworks web. Ele recebe as requisições dos clientes, consulta a API da OpenWeatherMap e retorna os dados em formato JSON. A comunicação local utiliza IPv6 e HTTPS.

## Demonstração

### Painel de clima e monitoramento

<p align="center">   
   <img src="assets/dashboard-clima.png" alt="Painel principal do sistema" width="100%"> 
</p>

### Gráfico e dados retornados pela API

<p align="center">
   <img src="assets/dashboard-grafico.png" alt="Gráfico de monitoramento e dados da API" width="100%">
</p>

## Funcionalidades

- **Servidor HTTPS:** implementação de um servidor utilizando sockets TCP e a biblioteca `ssl` do Python.
- **Comunicação IPv6:** servidor configurado para receber conexões pelo endereço local `::1`, na porta `8443`.
- **Consulta à OpenWeatherMap:** o servidor recebe solicitações de consulta climática e retorna os dados obtidos pela API.
- **Endpoint de consulta:** disponibilização da rota `/api/weather`, que aceita coordenadas geográficas (`lat` e `lon`) como parâmetros.
- **Proteção da chave da API:** as consultas externas são realizadas pelo servidor, mantendo a chave da OpenWeatherMap fora do código JavaScript do navegador.
- **Monitoramento de conexões:** identificação do endereço IPv6 do cliente, contagem de requisições, hostname e horário do servidor.
- **Gráfico de monitoramento:** apresentação dos valores de latência recebidos pelo front-end utilizando Chart.js.
- **Geolocalização:** utilização da localização fornecida pelo navegador para consultar o clima da região.
- **Geocodificação reversa:** integração com o Nominatim, do OpenStreetMap, para identificar o nome da cidade a partir das coordenadas.
- **Cidade padrão:** caso a localização não esteja disponível, o sistema utiliza Dourados (MS) como alternativa.
- **Modo claro e escuro:** opção de alternância entre os temas da interface.

## Tecnologias utilizadas

| Tecnologia                | Aplicação no projeto                 |
| ------------------------- | ------------------------------------ |
| Python                    | Implementação do servidor            |
| Socket                    | Comunicação TCP                      |
| SSL                       | Configuração do HTTPS                |
| IPv6                      | Comunicação entre cliente e servidor |
| Requests                  | Requisições à API externa            |
| python-dotenv             | Leitura das variáveis de ambiente    |
| HTML5 e CSS3              | Interface                            |
| JavaScript                | Requisições e atualização dos dados  |
| Chart.js                  | Gráfico de monitoramento             |
| OpenWeatherMap            | Dados climáticos                     |
| OpenStreetMap / Nominatim | Geocodificação reversa               |

## Como executar

### Pré-requisitos

- Python 3 instalado.
- OpenSSL instalado.
- Navegador atualizado.
- Chave de API da OpenWeatherMap.

### 1. Instalar as dependências

Na raiz do projeto, execute:

```bash
pip install requests python-dotenv
```

### 2. Configurar a chave da API

Crie um arquivo `.env` na raiz do projeto e adicione sua chave da OpenWeatherMap:

```env
OPENWEATHER_API_KEY=sua_chave_aqui
```

O arquivo `.env` não deve ser enviado ao GitHub.

### 3. Gerar os certificados HTTPS

Para executar o servidor localmente, é necessário gerar um certificado autoassinado.

Caso não tenha o OpenSSL instalado no Windows, uma opção é utilizar o Chocolatey:

```powershell
choco install openssl -y
```

Crie a pasta de certificados:

```powershell
mkdir backend\certs
```

Gere o certificado e a chave privada:

```powershell
openssl req -x509 -newkey rsa:4096 -keyout backend/certs/key.pem -out backend/certs/cert.pem -days 365 -nodes -subj "/CN=localhost"
```

Os arquivos `cert.pem` e `key.pem` serão utilizados pelo servidor para configurar a conexão HTTPS.

### 4. Iniciar o servidor

Na raiz do projeto, execute:

```bash
python backend/server.py
```

Se a inicialização ocorrer corretamente, o terminal exibirá:

```text
Servidor HTTPS rodando em https://[::1]:8443/
```

### 5. Acessar a aplicação

Abra o navegador e acesse:

```text
https://[::1]:8443/
```

**Observação:** por utilizar um certificado autoassinado, o navegador poderá apresentar um aviso informando que a conexão não é particular. Isso ocorre porque o certificado foi gerado localmente e não é emitido por uma autoridade certificadora reconhecida.

O procedimento é destinado ao ambiente de desenvolvimento local, não à utilização em produção.

## Autoria

**Bianca Ribeiro Vidal de Arruda**

Projeto acadêmico desenvolvido na disciplina de Gerência de Redes de Computadores.
