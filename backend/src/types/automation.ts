export type DeviceType = 'light' | 'switch' | 'sensor' | 'thermostat' | 'lock'
export type DeviceProtocol = 'wifi' | 'zigbee' | 'matter' | 'bluetooth'
export type SceneKind = 'home' | 'away' | 'night' | 'custom'

export interface SceneAction {
  deviceId: string
  isOn?: boolean
  sensorValue?: number
}

export interface AutomationStats {
  totalDevices: number
  onlineDevices: number
  devicesOn: number
  scenesCount: number
}

export interface IotDevice {
  id: string
  name: string
  deviceType: DeviceType
  protocol: DeviceProtocol
  location: string
  isOnline: boolean
  isOn: boolean
  sensorValue: number | null
  unitId: string | null
  unitNumber: string | null
  ownerId: string | null
  isCommon: boolean
  updatedAt: string
}

export interface CreateDeviceInput {
  name: string
  deviceType: DeviceType
  protocol: DeviceProtocol
  location?: string
  unitId?: string | null
}

export interface UpdateDeviceInput {
  name?: string
  location?: string
  isOn?: boolean
  sensorValue?: number | null
  isOnline?: boolean
}

export interface AutomationScene {
  id: string
  name: string
  sceneKind: string
  actions: SceneAction[]
  unitId: string | null
  unitNumber: string | null
  ownerId: string | null
  isCommon: boolean
  createdAt: string
}

export interface CreateSceneInput {
  name: string
  sceneKind?: string
  actions: SceneAction[]
  unitId?: string | null
}

export interface UpdateSceneInput {
  name?: string
  sceneKind?: string
  actions?: SceneAction[]
}

export interface AutomationScope {
  role: 'building' | 'resident'
  buildingId: string
  userId: string
  unitId: string | null
}
