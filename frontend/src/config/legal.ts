export const informationPages = [
  {slug:'nosotros',title:'Sobre nosotros',description:'Conoce el proyecto y nuestra comunidad.'},
  {slug:'ayuda',title:'Centro de ayuda',description:'Aprende a comprar, vender y reservar.'},
  {slug:'contacto',title:'Contacto y soporte',description:'Canales y recomendaciones para solicitar ayuda.'},
  {slug:'terminos',title:'Términos y condiciones',description:'Reglas de participación en la demostración.'},
  {slug:'privacidad',title:'Política de privacidad',description:'Información sobre los datos utilizados.'},
  {slug:'pagos-entregas',title:'Pagos, entregas y cancelaciones',description:'Cómo funcionan las operaciones simuladas.'},
  {slug:'uso-aceptable',title:'Normas de la comunidad',description:'Publicaciones responsables y convivencia.'},
] as const;
export const requiredLegalSlugs = ['terminos','privacidad'] as const;
export type LegalSlug = typeof requiredLegalSlugs[number];
export type LegalVersions = Record<LegalSlug,{version:string;fingerprint:string}>;
