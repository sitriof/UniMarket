import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client';
async function main(){
 const email=process.argv[2]?.trim().toLowerCase();
 const url=process.env.DATABASE_URL;
 if(!email||!url)throw new Error('Indica el correo de una cuenta existente y configura DATABASE_URL.');
 const prisma=new PrismaClient({adapter:new PrismaPg({connectionString:url})});
 try{
  const result=await prisma.user.updateMany({where:{email,status:'ACTIVE'},data:{role:'ADMIN'}});
  if(result.count!==1)throw new Error('No existe una cuenta activa con ese correo.');
  console.log('Rol ADMIN asignado a '+email+'.');
 }finally{await prisma.$disconnect();}
}
main().catch(e=>{console.error(e instanceof Error?e.message:'No se pudo asignar el rol.');process.exitCode=1;});
