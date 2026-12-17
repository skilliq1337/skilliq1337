@echo off
git init
git add .
git commit -m "New profile README"
git branch -M main
git remote add origin https://github.com/skilliq1337/skilliq1337.git
git push -u origin main
pause
