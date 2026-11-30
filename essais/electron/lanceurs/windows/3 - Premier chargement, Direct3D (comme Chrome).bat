@echo off
rem Le chemin de Chrome (Direct3D 11), cache efface : pour comparer. Compter plusieurs minutes.
start "" "%~dp0Sujet21.exe" --graphisme=d3d11 --premiere-fois
