// Modo noche o claro antes de dibujar nada: el del sistema.
document.documentElement.dataset.tema = matchMedia('(prefers-color-scheme: light)').matches ? 'claro' : 'noche';
