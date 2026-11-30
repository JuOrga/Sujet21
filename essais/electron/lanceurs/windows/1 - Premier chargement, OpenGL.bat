@echo off
rem Le jeu sur OpenGL (le reglage par defaut), en effacant d abord le cache de shaders :
rem c est la mesure du PREMIER chargement, celle qui prend 5 minutes dans Chrome.
start "" "%~dp0Sujet21.exe" --premiere-fois
