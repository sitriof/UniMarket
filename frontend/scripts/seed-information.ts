import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client';

const pages = [
{slug:'nosotros',title:'Sobre nosotros',content:`## Nuestra propuesta
UniMarket es un proyecto académico independiente de comercio electrónico C2C, orientado a la comunidad universitaria de Cartagena. Facilita el intercambio de materiales físicos, recursos digitales y tutorías entre estudiantes.
## Compra, vende y aprende en comunidad
La plataforma permite publicar productos, explorar catálogos, coordinar entregas, reservar tutorías y construir reputación mediante opiniones de operaciones verificadas. Su contexto de referencia es la Universidad de Cartagena, sede Piedra de Bolívar; esto no supone respaldo institucional ni afiliación oficial.
## Alcance actual
Esta versión es un prototipo educativo. Los pagos se realizan exclusivamente en Wompi Sandbox y los saldos, comisiones y desembolsos son simulados. No introduzcas datos bancarios reales ni utilices la plataforma para operaciones comerciales reales.`},
{slug:'terminos',title:'Términos y condiciones',content:`## 1. Naturaleza y alcance
UniMarket es una demostración académica independiente de marketplace entre usuarios. No es un servicio financiero ni un comercio en producción. La participación está limitada a pruebas autorizadas; no se realizan pagos o desembolsos reales. Estos términos describen el funcionamiento del prototipo, no sustituyen la normativa aplicable ni constituyen una autorización para un lanzamiento comercial.
## 2. Cuenta y seguridad
Usa datos de prueba o información que estés autorizado a compartir. Mantén tus credenciales en secreto y utiliza la configuración de cuenta para modificar tu nombre o contraseña. La verificación del correo y la recuperación automatizada no están disponibles. No suplantes identidades ni compartas una cuenta. Las cuentas administrativas están reservadas a operadores autorizados.
## 3. Publicaciones
El usuario que publica es responsable de describir con precisión el producto, su estado, precio, cantidad y condiciones, o el contenido y modalidad de la tutoría. Solo puede ofrecer materiales que tenga derecho a comercializar. No se permiten archivos maliciosos, datos privados de terceros, contenidos ilícitos, suplantación ni fraude académico.
## 4. Pedidos y reservas
El pedido queda pendiente hasta que se verifica el pago simulado. Las reservas sin intento de pago pueden expirar o cancelarse. Los importes y costos se muestran antes de confirmar. Una transacción iniciada y no conciliada puede mantener bloqueada la reserva. El sistema no está destinado a recibir dinero real.
## 5. Entregas y servicios
La coordinación se realiza mediante mensajes internos después de un pago aprobado. Para bienes físicos, el PIN se facilita después de recibir e inspeccionar todas las unidades. En recursos digitales, la descarga inicia el registro de entrega. En tutorías, el PIN se habilita tras terminar la franja reservada; debe compartirse únicamente si se realizó la sesión.
## 6. Opiniones y reputación
Solo se admiten reseñas de operaciones elegibles y verificadas. Las opiniones de productos y servicios son independientes de las personales. Expresa experiencias auténticas, sin revelar datos privados ni agredir a otros usuarios. La moderación puede ocultar contenidos contrarios a las normas.
## 7. Incidencias, cancelaciones y cambios
No existen reembolsos reales, transferencias ni disputas automatizadas. Las incidencias posteriores al pago se revisan como casos de prueba con el responsable del proyecto. No se eliminan derechos que resulten aplicables por ley. Consulta la página de pagos y entregas para conocer las limitaciones.
## 8. Tratamiento de información y vigencia
Consulta la política de privacidad antes de registrarte. Las versiones publicadas pueden cambiar; el registro de nuevas cuentas conserva el documento aceptado. Antes de un lanzamiento real será necesaria una revisión jurídica y comercial, identificación del operador y canales de atención efectivos.`},
{slug:'privacidad',title:'Política de privacidad',content:`## 1. Alcance y responsable
Esta información describe el tratamiento de datos en la prueba académica UniMarket. La administración técnica corresponde al equipo responsable de la demostración; la plataforma no representa a la Universidad de Cartagena. Antes de un uso comercial real deben identificarse formalmente el responsable del tratamiento y sus canales de atención.
## 2. Datos utilizados
La cuenta almacena nombre, correo, hash de contraseña, estado, rol y sesiones. El perfil puede incluir fotografía, biografía, carrera y facultad opcionales. También se registran publicaciones, archivos, compras, reservas, pagos simulados, mensajes, opiniones, consentimientos y acciones administrativas. No se requiere aportar documento de identidad ni datos sensibles para probar el sistema.
## 3. Finalidades
Los datos permiten autenticar usuarios, presentar publicaciones y perfiles, gestionar pedidos, entregas, tutorías, reputación, moderación y soporte. Los registros de aceptación documentan el acuerdo mostrado al registrarse. No se requiere consentimiento de marketing para usar el prototipo.
## 4. Información pública y acceso restringido
El nombre, fotografía y datos académicos que decidas publicar, así como las publicaciones disponibles y reputación, son visibles para visitantes. El correo, teléfono, credenciales, saldo y conversaciones no se presentan en perfiles públicos. Los participantes autorizados acceden a sus operaciones y mensajes; los administradores autorizados pueden consultar registros administrativos necesarios para la gestión. Evita incluir datos personales de terceros en textos públicos o archivos.
## 5. Proveedores y almacenamiento
La información se almacena en PostgreSQL y en archivos del servidor. El checkout Sandbox de Wompi es un servicio externo; utiliza únicamente instrumentos de prueba. UniMarket registra referencias y estados de transacciones, no solicita números completos de tarjeta en sus formularios. Las sesiones usan una cookie necesaria para autenticación. No se activa analítica publicitaria en este paquete; cualquier incorporación posterior deberá informarse y configurarse de forma adecuada.
## 6. Seguridad y conservación
Se aplican controles de sesión, hash de contraseña, permisos, validaciones de archivos y acceso restringido a recursos digitales. Ningún control elimina todos los riesgos. Los datos se conservan durante la prueba y mientras sean necesarios para sus registros, copias de seguridad e incidencias; no existe un plazo automático de borrado ni una eliminación de cuenta de autoservicio.
## 7. Consultas y derechos
Puedes actualizar el nombre y la contraseña desde Configuración y seguridad, y los datos públicos desde Mi perfil. Para consultar, corregir o solicitar la supresión de otra información, contacta al responsable de la prueba por el canal que te haya facilitado al participar. La gestión será manual y considerará los registros que deban conservarse. No introduzcas información real que no sea necesaria para la demostración.
## 8. Revisión
La publicación de este texto no acredita cumplimiento integral de la normativa de protección de datos. Antes de operar comercialmente deberán definirse las bases de tratamiento, responsables, plazos, canales de ejercicio de derechos y las medidas necesarias.`},
{slug:'pagos-entregas',title:'Pagos, entregas y cancelaciones',content:`## Pagos de prueba
El checkout utiliza Wompi Sandbox. No se debe introducir dinero real ni credenciales bancarias reales. Se muestran el subtotal, el costo de procesamiento estimado y el total de la operación. El pedido se confirma tras la verificación del servidor; durante las pruebas locales puede ser necesario introducir el identificador de transacción.
## Comisiones y liquidaciones simuladas
UniMarket simula una comisión del 10 % en productos y 15 % en tutorías, y distribuye los costos de procesamiento según las reglas del prototipo. La compra mínima es de $5.000 COP. El saldo disponible se habilita tras la entrega o sesión completada. La liquidación simulada exige un mínimo de $50.000 COP, con una frecuencia máxima de una cada siete días y una tarifa simulada de desembolso. No se transfieren fondos.
## Entrega presencial
Coordina el lugar y la hora mediante mensajes. Verifica el estado y todas las unidades del producto antes de facilitar el PIN de recepción. No compartas el PIN anticipadamente ni por chat.
## Recursos digitales
Tras verificar el pago podrás descargar el archivo desde Mis compras. La plataforma registra la descarga iniciada como entrega. Si existe una incidencia con el material, informa al responsable de la prueba; la confirmación técnica no acredita la calidad del recurso.
## Tutorías
Selecciona una franja de una hora y la modalidad disponible. El chat permite coordinar la sesión; las videollamadas se realizan en una plataforma externa acordada por los participantes. El PIN se genera al concluir el horario reservado y confirma la sesión.
## Cancelaciones y casos pendientes
Los pedidos pendientes sin intentos de pago pueden cancelarse o expirar tras 30 minutos. Cuando existe una transacción pendiente, la reserva se conserva hasta aclarar su estado. No hay reprogramación, devolución o disputa automatizada después del pago. Las incidencias se revisan manualmente en la demostración. Estas limitaciones técnicas no sustituyen las garantías ni los derechos legales que pudieran corresponder en un comercio real.`},
{slug:'uso-aceptable',title:'Normas de la comunidad',content:`## Publica con responsabilidad
Describe de manera honesta lo que ofreces. No publiques productos prohibidos, peligrosos, falsificados, robados o que infrinjan derechos de terceros. No vendas materiales con información personal no autorizada.
## Integridad académica
Se permiten recursos propios o autorizados para estudiar, practicar y aprender. Las tutorías deben apoyar el aprendizaje; no se deben utilizar para suplantar estudiantes, realizar evaluaciones ajenas ni facilitar fraude académico.
## Convivencia
Mantén una comunicación respetuosa. No se permite acoso, discriminación, amenazas, spam ni divulgación de información privada. Las opiniones deben corresponder a experiencias reales de la prueba.
## Seguridad
No compartas contraseñas, PIN antes de la entrega ni datos de pago reales. No distribuyas archivos dañinos ni enlaces engañosos. No intentes acceder a cuentas o registros ajenos.
## Moderación
Los administradores pueden ocultar publicaciones y opiniones o suspender cuentas según los controles del prototipo. La moderación no elimina automáticamente el historial ni cancela pedidos existentes. Comunica incidencias al responsable de la demostración.`},
{slug:'ayuda',title:'Centro de ayuda',content:`## ¿Cómo compro un producto?
Explora el catálogo, selecciona el producto y agrégalo al carrito o compra directamente. Revisa el importe y crea el pedido. Realiza el pago de prueba en Wompi Sandbox y espera su verificación.
## ¿Cómo publico un producto?
En Publicar producto, elige físico o digital, indica sus características, precio y categoría. Agrega fotografías y, si corresponde, carga el archivo académico autorizado para publicarlo.
## ¿Cómo recibo una compra?
En Mis compras abre el pedido. Si es digital, utiliza el botón de descarga; si es físico, coordina con el vendedor y facilita el PIN solo después de recibir el producto.
## ¿Cómo reservo o publico tutorías?
En Tutorías elige un servicio y horario disponible. Para ofrecer un servicio, entra en Mi cuenta → Mis tutorías y configura tus horarios. La confirmación de la sesión se realiza al finalizar mediante PIN.
## ¿Cómo cambio mis datos?
En Mi perfil personaliza tu información pública y en Configuración y seguridad cambia tus datos de cuenta o contraseña. El cambio de correo es limitado al desarrollo local; no existe recuperación automática por email.
## ¿Qué pasa si el pago queda pendiente?
Regresa a la pestaña del pedido. Si la verificación automática no está disponible en el entorno local, utiliza la opción de verificación manual de prueba con ayuda del responsable. No inicies pagos reales ni intentes repetir una transacción no conciliada.
## ¿Cómo solicito ayuda?
Consulta Contacto y soporte y comunica la referencia del pedido o la descripción de la incidencia sin incluir secretos, contraseñas o PIN.`},
{slug:'contacto',title:'Contacto y soporte',content:`## Atención durante la demostración
UniMarket es un prototipo académico. El canal de soporte es el medio facilitado por el equipo responsable del proyecto a los participantes de la prueba. No existe todavía un buzón público ni una línea de atención comercial habilitada.
## Información para reportar una incidencia
Indica la sección afectada, el resultado esperado y observado, la fecha aproximada y, si corresponde, la referencia del pedido de prueba. Puedes adjuntar capturas sin datos privados. Nunca envíes tu contraseña, PIN, claves de Wompi ni datos bancarios reales.
## Consultas de privacidad
Utiliza el mismo canal para solicitar acceso, actualización o supresión de información personal utilizada en la prueba. El responsable atenderá la solicitud de forma manual.
## Antes del lanzamiento comercial
Deberán publicarse los datos de identificación del operador y los canales de contacto y atención aplicables. No se ha definido aún un plazo de respuesta comercial.`},
];
async function main(){
 const url=process.env.DATABASE_URL;if(!url)throw new Error('Falta DATABASE_URL.');
 const prisma=new PrismaClient({adapter:new PrismaPg({connectionString:url})});
 try{
  const result=await prisma.contentPage.createMany({data:pages.map(p=>({...p,version:'1.0-academica',isPublished:true})),skipDuplicates:true});
  console.log(`Páginas nuevas: ${result.count}. Se respetaron las páginas existentes.`);
  const docs=await prisma.contentPage.findMany({where:{slug:{in:['terminos','privacidad']}},select:{slug:true,version:true,isPublished:true}});
  for(const doc of docs)console.log(`${doc.slug}: v${doc.version} - ${doc.isPublished?'publicada':'borrador (publicar desde CMS antes de registrar usuarios)'}`);
 }finally{await prisma.$disconnect();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
