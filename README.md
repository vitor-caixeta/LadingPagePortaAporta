# Camply Landing Page

Landing page responsiva inspirada no vídeo enviado, com foco nas animações e na apresentação em formato de cartão.

## Tecnologias

- HTML semântico
- CSS moderno com variáveis, Grid, Flexbox e animações
- JavaScript nativo
- Sem bibliotecas pesadas e sem etapa de build

## Executar

Abra `index.html` diretamente ou rode um servidor local:

```bash
python3 -m http.server 8080
```

Depois acesse `http://localhost:8080`.

## Principais animações

- Entrada inicial com páginas empilhadas e zoom
- Elementos revelados com IntersectionObserver
- Smartphone com movimento 3D leve
- Contadores animados
- Pins e avatares flutuantes
- Carrossel de depoimentos
- FAQ em acordeão
- Respeito a `prefers-reduced-motion`

## Personalização

As cores principais estão no início de `styles.css`. Textos e links ficam em `index.html`. Toda a lógica está em `script.js`.
