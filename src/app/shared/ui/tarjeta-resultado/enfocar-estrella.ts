/** Enfoca la estrella del sitio dentro de una lista cuyos elementos llevan `data-sitio`. */
export function enfocarEstrella(lista: HTMLElement, siteId: string): void {
  lista.querySelector<HTMLElement>(`[data-sitio="${siteId}"] .estrella`)?.focus();
}
