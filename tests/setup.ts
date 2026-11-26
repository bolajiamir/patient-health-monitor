import 'dotenv/config'

// Refuse to run if the tests are pointed at anything but a database named *_test.
delete process.env.DATABASE_URL_POOLED 
const url = process.env.DATABASE_URL

if (!url) throw new Error('DATABASE_URL is not set. Did .env.test load?')

const dbName = new URL(url).pathname.slice(1)
if (!dbName.endsWith('_test')) {
  throw new Error(
    `Refusing to run tests against database "${dbName}". ` +
    `Test databases must have a name ending in "_test".`,
  )
}


