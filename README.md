# Amigo Secreto Navideño

Sitio estático para organizar un amigo secreto (intercambio de regalos) sin base de datos ni servidor.

- `admin.html`: quien organiza escribe los datos del evento y los nombres, hace el sorteo y obtiene un enlace de administrador y un enlace privado por participante.
- `index.html`: cada participante abre su enlace y destapa un regalo para ver a quién le da obsequio.

## Privacidad

Todo el sorteo viaja codificado en el fragmento de la URL (lo que va después de `#`). Los navegadores nunca envían el fragmento al servidor, así que GitHub Pages no recibe ni guarda nombres ni resultados. El repositorio solo contiene el código.

- Cada participante solo puede ver su propio resultado con su enlace.
- El enlace de administrador permite recuperar todos los enlaces: no se comparte.
- Si se vuelve a sortear, los enlaces anteriores siguen abriendo el sorteo viejo.
- `robots.txt` y `noindex` evitan que los buscadores indexen el sitio.
