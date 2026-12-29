import {cursos,grados} from '../base/datos'
export function validarCatalogoCurso(codigo:string,nombre:string,gradoIds:string[],nivelId:string,id?:string){
 if(!/^[A-Z0-9-]{2,10}$/.test(codigo))return 'Código: 2 a 10 caracteres (letras, números y guion).'
 if(!/^[\p{L}\d ]{3,100}$/u.test(nombre))return 'Nombre: 3 a 100 caracteres válidos.'
 if(cursos.leer().some(c=>c.id!==id&&(c.codigo.toUpperCase()===codigo||c.nombre.trim().toLowerCase()===nombre.toLowerCase())))return 'Ya existe un curso con ese código o nombre.'
 if(!gradoIds.length||!gradoIds.every(id=>grados.leer().some(g=>g.id===id&&g.estado==='Activo'&&g.nivelId===nivelId)))return 'Selecciona únicamente grados activos del nivel.'
 return ''
}
