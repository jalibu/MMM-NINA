import type { Config } from './Config'

export interface NinaAlert {
  id: string
  sent: string
  payload: {
    data: {
      severity: string
      provider: string
      msgType: string
      transKeys?: {
        event: string
      }
    }
  }
  details?: AlertDetails
  i18nTitle: {
    de?: string
  }
}

export interface ProcessedAlert extends NinaAlert {
  cityNames: string[]
}

export interface Alert extends ProcessedAlert {
  date: string
}

export interface AlertsRequest {
  config: Config
  identifier: string
}

export interface AlertsResponse {
  alerts: ProcessedAlert[]
  identifier: string
}

export interface AlertDetails {
  info: { category: string; event: string; senderName: string; description: string }[]
}
