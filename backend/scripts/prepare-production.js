// Este script corre SOLO durante el build en Netlify.
// Convierte el datasource de SQLite (uso local) a PostgreSQL (Netlify Database)
// y escribe el DATABASE_URL a partir de la variable NETLIFY_DB_URL que
// Netlify inyecta automáticamente cuando Netlify Database está habilitada.
const fs = require('fs');
const path = require('path');

const schemaPath = path.join(__dirname, '..', 'prisma', 'schema.prisma');
let schema = fs.readFileSync(schemaPath, 'utf8');

schema = schema.replace(/provider\s*=\s*"sqlite"/, 'provider = "postgresql"');
fs.writeFileSync(schemaPath, schema);

// NETLIFY_DB_URL tiene permisos completos (lectura/escritura/DDL).
// NETLIFY_DATABASE_URL es de solo lectura y NO debe usarse para migraciones.
const dbUrl = process.env.NETLIFY_DB_URL || process.env.DATABASE_URL;

if (!dbUrl) {
  console.error(
    'ERROR: No se encontró NETLIFY_DB_URL ni DATABASE_URL. Habilita Netlify Database en este site (Project > Database > Enable Netlify Database) o define DATABASE_URL manualmente en las variables de entorno del site.',
  );
  process.exit(1);
}

const envPath = path.join(__dirname, '..', '.env');
fs.writeFileSync(envPath, `DATABASE_URL="${dbUrl}"\n`);

console.log('Schema preparado para PostgreSQL (Netlify Database) y DATABASE_URL configurado.');
