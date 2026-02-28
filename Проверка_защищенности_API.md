# Проверка защещенности API

## Защита эндпойнтов

### Список баз данных

URL:

```
/api/v1/database-container/service/find-databases
```

```json
{
  "id": "workshop"
}
```

## Защита по ролям

### Запуск обработки с ролью nrm:crt

URL:

```
/api/v1/processing/run
```

Много данных надо поэтому лучше ничего не передавать и получить ошибку "Cannot read properties of undefined (reading 'processing')"

### Присвоить роль

```
/api/v1/auth/assign-client-role-to-user
```

```json
{
  "params": {
    "userId": "8e127b88-def3-4550-ae24-e0ac1777d85b",
    "roleName": "nrm:crt"
  }
}
```

### Отозвать роль

```
/api/v1/auth/remove-client-role-from-user
```

```json
{
  "params": {
    "userId": "8e127b88-def3-4550-ae24-e0ac1777d85b",
    "roleName": "nrm:crt"
  }
}
```
