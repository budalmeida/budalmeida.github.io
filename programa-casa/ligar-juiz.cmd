@echo off
rem BioInsight - liga o programa de casa (juiz profundo + referencias).
rem Ligar: clique duas vezes neste arquivo. Desligar: feche a janela (ou Ctrl+C).
rem Com --sempre (atalho na Inicializacao do Windows, notebook servidor): se o programa parar,
rem liga de novo em 30 s. Para desligar de vez, feche a janela.
chcp 65001 >nul
title BioInsight - programa de casa (feche esta janela para desligar)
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
  echo  Depois abra este arquivo de novo.
  echo.
  pause
  exit /b 1
)

if not exist ".env" (
  echo.
  echo  Falta o arquivo .env nesta pasta ^(programa-casa^), com as chaves do banco e da IA.
  echo  Copie o .env do outro computador por pen drive ^(nunca pelo GitHub^).
  echo.
  pause
  exit /b 1
)

if "%~1"=="--verificar" (
  echo Node encontrado: %NODE%
  "%NODE%" --version
  exit /b 0
)

echo.
echo  BioInsight - programa de casa
echo  Enquanto esta janela estiver aberta, o juiz julga aqui com raciocinio alto.
echo  Para desligar, feche a janela: em ate 45 s a funcao do Supabase volta a julgar sozinha.
echo.
:rodar
"%NODE%" index.js
if /i not "%~1"=="--sempre" goto fim
echo.
echo  O programa parou. Ligo de novo em 30 s. Para desligar de vez, feche esta janela.
timeout /t 30 /nobreak >nul
goto rodar

:fim
echo.
echo  Programa encerrado. Pode fechar esta janela.
pause
