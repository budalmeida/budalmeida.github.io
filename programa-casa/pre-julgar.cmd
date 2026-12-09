@echo off
rem BioInsight - pre-julga os exemplos (etanol, micropropagacao e CIM) com raciocinio alto.
rem Quando as cotas gratuitas acabam, espera elas voltarem e continua sozinho.
rem Outros: pre-julgar.cmd cim etanol   ou   pre-julgar.cmd todos
chcp 65001 >nul
title BioInsight - pre-julgamento dos exemplos (deixe aberta ate terminar)
cd /d "%~dp0"

rem Node.js: o instalado no computador ou a pasta node-portatil ao lado da pasta bioinsight
set "NODE="
where node >nul 2>nul && set "NODE=node"
if not defined NODE for /d %%D in ("%~dp0..\..\node-portatil\node-v*-win-x64") do set "NODE=%%~fD\node.exe"
if not defined NODE for /d %%D in ("%~dp0node-v*-win-x64") do set "NODE=%%~fD\node.exe"
if not defined NODE (
  echo.
  echo  Nao encontrei o Node.js neste computador.
  echo  Instale a versao LTS em https://nodejs.org ^(Next, Next, Concluir^)
  echo  ou copie a pasta node-portatil para ao lado da pasta bioinsight.
  echo.
  pause
  exit /b 1
)
if not exist ".env" (
  echo.
  echo  Falta o arquivo .env nesta pasta ^(programa-casa^), com as chaves do banco e da IA.
  echo.
  pause
  exit /b 1
)

echo.
echo  BioInsight - pre-julgamento dos exemplos
echo  Julga com calma e grava no registro; na apresentacao, tudo abre na hora.
echo  Se as cotas gratuitas acabarem, ele espera ^(5h e 21h^) e continua: deixe a janela
echo  aberta e o computador sem suspender. Pode fechar a qualquer momento; o que ficou
echo  pronto nao se perde.
echo.
"%NODE%" pre-julgar.js %*
echo.
echo  Pre-julgamento encerrado. Pode fechar esta janela.
pause
