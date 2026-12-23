import { Envio, TipoDocumentoImpresion } from '../../domain/modelos/envio.model';
import { generarHtmlDocumento } from './plantilla-documento';

export function imprimirDocumento(envio: Envio, tipo: TipoDocumentoImpresion): boolean {
  const html = generarHtmlDocumento(envio, tipo);
  const ventana = window.open('', '_blank', 'popup=yes,width=980,height=880');

  if (!ventana) {
    return false;
  }

  ventana.document.open();
  ventana.document.write(html);
  ventana.document.close();
  ventana.opener = null;

  window.setTimeout(() => {
    try {
      ventana.focus();
      ventana.print();
    } catch {
      // Si el navegador bloquea la impresión automática, la ventana queda abierta para imprimir manualmente.
    }
  }, 450);

  return true;
}
