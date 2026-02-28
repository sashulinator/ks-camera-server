#!/bin/sh

yarn migration:migrate && yarn start:prod

# Hand off to the CMD
exec "$@"