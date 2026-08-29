process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-jwt-secret-for-integration-tests-only-do-not-use';
process.env.JWT_EXPIRES_IN = '15m';
process.env.DATABASE_URL =
  process.env.DATABASE_URL ||
  'postgresql://postgres:postgres@localhost:5432/airtrive_test?schema=public';
process.env.CORS_ORIGIN = '*';
process.env.MAX_FILE_SIZE = '10485760';
process.env.ALLOWED_MIME_TYPES = 'image/png,image/jpeg,image/gif,application/pdf,text/plain';
process.env.STORAGE_DIR = 'storage/test-attachments';
