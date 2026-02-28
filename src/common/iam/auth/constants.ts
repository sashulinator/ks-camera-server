export const roles = {
  /**
   * dcservice
   */

  dcsrv_rmv: 'dcsrv:rmv',

  /**
   * user
   */

  usr_get: 'usr:get',

  /**
   * processing
   */

  prcg_get: 'prcg:get',
  prcg_crt: 'prcg:crt',
  prcg_upd: 'prcg:upd',
  prcg_del: 'prcg:del',

  prcg_prcd_mng: 'prcg:prcd:mng',

  prcg_temp_get: 'prcg:-tmp:get',
  prcg_temp_crt: 'prcg:-tmp:crt',
  prcg_temp_upd: 'prcg:-tmp:upd',
  prcg_temp_del: 'prcg:-tmp:del',

  /**
   * operationalTable
   */

  opt_dt_imp: 'opt:dt:imp',
  opt_dt_apr: 'opt:dt:apr',
  opt_get: 'opt:get',
  opt_crt: 'opt:crt',
  opt_upd: 'opt:upd',
  opt_del: 'opt:del',

  /**
   * targetTable
   */

  trt_get: 'trt:get',
  trt_crt: 'trt:crt',
  trt_upd: 'trt:upd',
  trt_del: 'trt:del',

  /**
   * dictionaryTables
   */

  dct_get: 'dct:get',
  dct_crt: 'dct:crt',
  dct_upd: 'dct:upd',
  dct_del: 'dct:del',

  /**
   * storeConfig
   */

  stc_get: 'stc:get',
  stc_crt: 'stc:crt',
  stc_upd: 'stc:upd',
  stc_del: 'stc:del',

  /**
   * system
   */

  sys_store_upd: 'sys:store:upd',
  sys_store_updnavmenu: 'sys:store:updnavmenu',
} as const

export type Roles = (typeof roles)[keyof typeof roles]
