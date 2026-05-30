export type DeviceType = 'light' | 'switch' | 'sensor' | 'thermostat' | 'lock'
export type DeviceProtocol = 'wifi' | 'zigbee' | 'matter' | 'bluetooth'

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

export interface DeviceFormData {
  name: string
  deviceType: DeviceType
  protocol: DeviceProtocol
  location: string
  unitId: string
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

export interface SceneFormData {
  name: string
  sceneKind: string
  actions: SceneAction[]
}

export const deviceTypeLabel: Record<DeviceType, string> = {
  light: 'Luz',
  switch: 'Enchufe',
  sensor: 'Sensor',
  thermostat: 'Termostato',
  lock: 'Cerradura',
}

export const protocolLabel: Record<DeviceProtocol, string> = {
  wifi: 'Wi-Fi',
  zigbee: 'Zigbee',
  matter: 'Matter',
  bluetooth: 'Bluetooth',
}

export const sceneKindLabel: Record<string, string> = {
  home: 'Llegada',
  away: 'Ausencia',
  night: 'Noche',
  custom: 'Personalizada',
}
