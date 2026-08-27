// Netlify bundlea este archivo con esbuild. Para evitar problemas con los
// decoradores de NestJS (emitDecoratorMetadata no es soportado por esbuild),
// se apunta directamente al JS ya compilado por `nest build` (carpeta dist),
// que sí incluye la metadata de decoradores generada por tsc.
export { handler } from '../../dist/src/lambda';
