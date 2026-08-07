# astrophotograpy

🌌 **AstroStack PRO** - Software de Empilhamento de Imagens e Vídeos de Longa Exposição.

Aplicação desenvolvida para astrofotografia, fotos noturnas e trilhas de luz (*star trails*, *light painting*, tempestades elétricas e raios). Suporta o corte automático de vídeos frame-a-frame e empilhamento em alta resolução diretamente no navegador ou como aplicativo desktop nativo Windows (`.exe`).

---

## 🚀 Funcionalidades

- 🎬 **Corte de Vídeos Frame-a-Frame:** Importe vídeos em formato MP4, MOV, WebM e selecione a amostragem de quadros (a cada 1, 2, 5 ou N frames).
- 📷 **Upload em Lote de Fotos:** Suporta imagens JPG, PNG, WebP e TIFF.
- ⚡ **6 Modos de Empilhamento:**
  - **⭐ Máximo (Lighten):** Trilhas de estrelas, faróis de carros e raios.
  - **✨ Astro Plus:** Realce de luminescência e foco estelar.
  - **🌊 Média (Average):** Redução drástica de ruído (*noise reduction*) e efeito de água sedosa.
  - **🎯 Mediana (Median):** Remoção automática de aviões, satélites, pássaros e pedestres.
  - **☄️ Efeito Cometa (Fading):** Trilha com decaimento exponencial (afunilamento tipo meteoro).
  - **🌑 Mínimo (Darken):** Trilhas escuras e eclipses.
- 🎨 **Controles e Ajustes Finos:** Exposição (EV), Brilho, Contraste, Saturação, Gama e Nitidez (Kernel 3x3).
- 📊 **Histograma RGB Ativo:** Gráfico em tempo real de distribuição de frequências de cor.
- 🔎 **Visualização com Split-Screen:** Arraste o divisor para comparar o Quadro Original vs Imagem Empilhada.
- 🎞️ **Gerador de Timelapse:** Gravador integrado que exporta vídeo `.webm` do empilhamento progressivo.
- 💻 **Versão Desktop Native (.exe):** Empacotado via Electron para execução rápida offline no Windows.

---

## 🛠️ Como Executar o Projeto Localmente

### Pré-requisitos
- Node.js (v18 ou superior)
- npm

### Passos:
```bash
# 1. Instalar dependências
npm install

# 2. Iniciar o servidor de desenvolvimento
npm run dev

# 3. Abrir no navegador
# Accesse http://localhost:3000
```

---

## 📦 Como Compilar o Aplicativo Executável (.exe)

Para compilar o aplicativo para Windows nativo:

```bash
# Compilar versão desktop executável
npx electron-packager . AstroStack --platform=win32 --arch=x64 --out=dist-exe --overwrite
```
O executável final estará disponível na pasta `dist-exe/AstroStack-win32-x64/AstroStack.exe`.

---

## 📜 Licença

Desenvolvido para fins de Astrofotografia e Fotografia de Longa Exposição.
