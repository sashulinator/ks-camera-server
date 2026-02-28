/* eslint-disable no-console */
import { migrate } from '../../migration/config'

migrate()
  .catch((err) => {
    console.error('Migration failed:', err)
    process.exit(1)
  })
  .then(() => {
    console.log('Migrations completed successfully.')
    process.exit(0)
  })
