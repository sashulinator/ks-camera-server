/* eslint-disable no-console */
import { rollback } from '../../migration/config'

rollback()
  .catch((err) => {
    console.error('Rollback failed:', err)
    process.exit(1)
  })
  .then(() => {
    console.log('Rollback completed successfully.')
    process.exit(0)
  })
