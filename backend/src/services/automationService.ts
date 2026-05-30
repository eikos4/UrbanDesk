import { pool } from '../config/db.js'
import type {
  AutomationScene,
  AutomationScope,
  AutomationStats,
  CreateDeviceInput,
  CreateSceneInput,
  IotDevice,
  SceneAction,
  UpdateDeviceInput,
  UpdateSceneInput,
} from '../types/automation.js'

function nextId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}`
}

const deviceSelect = `
  SELECT d.id, d.name, d.device_type AS "deviceType", d.protocol,
         COALESCE(d.location, '') AS location, d.is_online AS "isOnline",
         d.is_on AS "isOn", d.sensor_value::float AS "sensorValue",
         d.unit_id AS "unitId", un.number AS "unitNumber",
         d.owner_id::text AS "ownerId",
         (d.unit_id IS NULL) AS "isCommon",
         d.updated_at::text AS "updatedAt"
  FROM iot_devices d
  LEFT JOIN units un ON un.id = d.unit_id
`

function deviceFilter(scope: AutomationScope, opts?: { mine?: boolean; commonOnly?: boolean }): {
  sql: string
  params: unknown[]
} {
  const params: unknown[] = [scope.buildingId]
  const conditions = ['d.building_id = $1']

  if (scope.role === 'resident') {
    params.push(scope.unitId)
    conditions.push(`(d.unit_id IS NULL OR d.unit_id = $${params.length})`)
    if (opts?.mine) {
      params.push(scope.userId)
      conditions.push(`d.owner_id = $${params.length}`)
    }
  } else if (opts?.mine) {
    params.push(scope.userId)
    conditions.push(`d.owner_id = $${params.length}`)
  }

  if (opts?.commonOnly) {
    conditions.push('d.unit_id IS NULL')
  }

  return { sql: conditions.join(' AND '), params }
}

export async function getAutomationStats(scope: AutomationScope): Promise<AutomationStats> {
  const devices = await listDevices(scope)
  const scenes = await listScenes(scope)
  return {
    totalDevices: devices.length,
    onlineDevices: devices.filter((d) => d.isOnline).length,
    devicesOn: devices.filter((d) => d.isOn).length,
    scenesCount: scenes.length,
  }
}

export async function listDevices(
  scope: AutomationScope,
  opts?: { mine?: boolean; commonOnly?: boolean }
): Promise<IotDevice[]> {
  const filter = deviceFilter(scope, opts)
  const { rows } = await pool.query(
    `${deviceSelect} WHERE ${filter.sql} ORDER BY d.unit_id NULLS FIRST, d.name`,
    filter.params
  )
  return rows
}

export async function getDeviceById(scope: AutomationScope, id: string): Promise<IotDevice | null> {
  const filter = deviceFilter(scope)
  const { rows } = await pool.query(
    `${deviceSelect} WHERE ${filter.sql} AND d.id = $${filter.params.length + 1}`,
    [...filter.params, id]
  )
  return rows[0] ?? null
}

export async function createDevice(
  scope: AutomationScope,
  input: CreateDeviceInput
): Promise<IotDevice> {
  let unitId = input.unitId ?? null
  let ownerId: string | null = scope.userId

  if (scope.role === 'resident') {
    unitId = scope.unitId
    if (input.unitId && input.unitId !== scope.unitId) {
      throw new Error('Solo puedes agregar dispositivos en tu unidad')
    }
  } else if (!unitId) {
    ownerId = null
  } else {
    const unit = await pool.query(
      `SELECT id FROM units WHERE id = $1 AND building_id = $2`,
      [unitId, scope.buildingId]
    )
    if (!unit.rowCount) throw new Error('Unidad no válida')
  }

  const id = nextId('dev')
  await pool.query(
    `INSERT INTO iot_devices (id, building_id, unit_id, owner_id, name, device_type, protocol, location)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [
      id,
      scope.buildingId,
      unitId,
      ownerId,
      input.name,
      input.deviceType,
      input.protocol,
      input.location ?? '',
    ]
  )

  return (await getDeviceById(scope, id))!
}

export async function updateDevice(
  scope: AutomationScope,
  id: string,
  input: UpdateDeviceInput
): Promise<IotDevice | null> {
  const existing = await getDeviceById(scope, id)
  if (!existing) return null

  const fields: string[] = ['updated_at = NOW()']
  const params: unknown[] = [id, scope.buildingId]

  const set = (col: string, val: unknown) => {
    params.push(val)
    fields.push(`${col} = $${params.length}`)
  }

  if (input.name) set('name', input.name)
  if (input.location !== undefined) set('location', input.location)
  if (input.isOn !== undefined) set('is_on', input.isOn)
  if (input.sensorValue !== undefined) set('sensor_value', input.sensorValue)
  if (input.isOnline !== undefined) set('is_online', input.isOnline)

  if (fields.length === 1) return existing

  await pool.query(
    `UPDATE iot_devices SET ${fields.join(', ')} WHERE id = $1 AND building_id = $2`,
    params
  )

  return getDeviceById(scope, id)
}

export async function deleteDevice(scope: AutomationScope, id: string): Promise<boolean> {
  const existing = await getDeviceById(scope, id)
  if (!existing) return false
  if (scope.role === 'resident' && existing.ownerId !== scope.userId) return false

  const { rowCount } = await pool.query(
    `DELETE FROM iot_devices WHERE id = $1 AND building_id = $2`,
    [id, scope.buildingId]
  )
  return (rowCount ?? 0) > 0
}

const sceneSelect = `
  SELECT s.id, s.name, s.scene_kind AS "sceneKind", s.actions,
         s.unit_id AS "unitId", un.number AS "unitNumber",
         s.owner_id::text AS "ownerId",
         (s.unit_id IS NULL) AS "isCommon",
         s.created_at::text AS "createdAt"
  FROM automation_scenes s
  LEFT JOIN units un ON un.id = s.unit_id
`

function sceneFilter(scope: AutomationScope): { sql: string; params: unknown[] } {
  const params: unknown[] = [scope.buildingId]
  let sql = 's.building_id = $1'

  if (scope.role === 'resident') {
    params.push(scope.unitId)
    sql += ` AND (s.unit_id IS NULL OR s.unit_id = $${params.length})`
  }

  return { sql, params }
}

export async function listScenes(scope: AutomationScope): Promise<AutomationScene[]> {
  const filter = sceneFilter(scope)
  const { rows } = await pool.query(
    `${sceneSelect} WHERE ${filter.sql} ORDER BY s.unit_id NULLS FIRST, s.name`,
    filter.params
  )
  return rows.map((r) => ({
    ...r,
    actions: (r.actions as SceneAction[]) ?? [],
  }))
}

export async function createScene(
  scope: AutomationScope,
  input: CreateSceneInput
): Promise<AutomationScene> {
  let unitId = input.unitId ?? null
  let ownerId: string | null = scope.userId

  if (scope.role === 'resident') {
    unitId = scope.unitId
  } else if (!unitId) {
    ownerId = null
  }

  const id = nextId('scene')
  await pool.query(
    `INSERT INTO automation_scenes (id, building_id, unit_id, owner_id, name, scene_kind, actions)
     VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb)`,
    [
      id,
      scope.buildingId,
      unitId,
      ownerId,
      input.name,
      input.sceneKind ?? 'custom',
      JSON.stringify(input.actions),
    ]
  )

  const list = await listScenes(scope)
  return list.find((s) => s.id === id)!
}

export async function updateScene(
  scope: AutomationScope,
  id: string,
  input: UpdateSceneInput
): Promise<AutomationScene | null> {
  const scenes = await listScenes(scope)
  const existing = scenes.find((s) => s.id === id)
  if (!existing) return null
  if (scope.role === 'resident' && existing.ownerId && existing.ownerId !== scope.userId) {
    return null
  }

  const fields: string[] = []
  const params: unknown[] = [id, scope.buildingId]

  if (input.name) {
    params.push(input.name)
    fields.push(`name = $${params.length}`)
  }
  if (input.sceneKind) {
    params.push(input.sceneKind)
    fields.push(`scene_kind = $${params.length}`)
  }
  if (input.actions) {
    params.push(JSON.stringify(input.actions))
    fields.push(`actions = $${params.length}::jsonb`)
  }

  if (fields.length === 0) return existing

  await pool.query(
    `UPDATE automation_scenes SET ${fields.join(', ')} WHERE id = $1 AND building_id = $2`,
    params
  )

  const list = await listScenes(scope)
  return list.find((s) => s.id === id) ?? null
}

export async function runScene(scope: AutomationScope, id: string): Promise<AutomationScene | null> {
  const scenes = await listScenes(scope)
  const scene = scenes.find((s) => s.id === id)
  if (!scene) return null

  for (const action of scene.actions) {
    const device = await getDeviceById(scope, action.deviceId)
    if (!device) continue

    const updates: UpdateDeviceInput = {}
    if (action.isOn !== undefined) updates.isOn = action.isOn
    if (action.sensorValue !== undefined) updates.sensorValue = action.sensorValue
    if (Object.keys(updates).length) {
      await updateDevice(scope, action.deviceId, updates)
    }
  }

  return scene
}

export async function deleteScene(scope: AutomationScope, id: string): Promise<boolean> {
  const scenes = await listScenes(scope)
  const existing = scenes.find((s) => s.id === id)
  if (!existing) return false
  if (scope.role === 'resident' && existing.ownerId && existing.ownerId !== scope.userId) {
    return false
  }

  const { rowCount } = await pool.query(
    `DELETE FROM automation_scenes WHERE id = $1 AND building_id = $2`,
    [id, scope.buildingId]
  )
  return (rowCount ?? 0) > 0
}

export function toAutomationScope(auth: {
  role: string
  userId: string
  buildingId: string | null
  unitId: string | null
}): AutomationScope | null {
  if (!auth.buildingId) return null
  if (auth.role !== 'building' && auth.role !== 'resident') return null
  return {
    role: auth.role,
    buildingId: auth.buildingId,
    userId: auth.userId,
    unitId: auth.unitId,
  }
}
