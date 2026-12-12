// El traje de los formularios a pantalla completa —entrar, registrarse y el onboarding—: sin
// tarjeta, el campo es una linea y la etiqueta un rotulo pequeno encima. Es lo que hace que esas
// tres pantallas digan "estas haciendo algo" en vez de "rellena este cuadro", y por eso el estilo
// vive aqui y no en el directorio de una de ellas.
// `pl-0` y no `px-0`: sin caja no hay pared izquierda que justifique el aire, asi que el rotulo, el
// valor, la linea y la ayuda comparten un unico filo en 0 —es lo que hace que el campo se lea como
// escribir sobre un renglon—. Pero solo la izquierda: el relleno derecho se deja en paz para que el
// `pr-8` del ojo de revelar contrasena siga funcionando sin reponerlo en cada llamada.
export const underlineInputClassName =
  "rounded-none border-0 border-b-2 border-input bg-transparent aria-invalid:ring-0 pl-0 focus-visible:border-foreground focus-visible:ring-0";

export const underlineFieldLabelClassName = "text-xs font-medium tracking-wide text-muted-foreground uppercase";
