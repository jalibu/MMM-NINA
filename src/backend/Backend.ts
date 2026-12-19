import NodeHelper from 'node_helper'
import * as Log from 'logger'
import { AlertsRequest, AlertsResponse, ProcessedAlert } from '../types/Alert'
import { normalizeAgs } from './Ags'
import { orderBySeverity, removeDuplicates, transformNinaAlerts } from './AlertProcessing'
import { fetchDashboardAlerts } from './NinaApi'
import { daten } from './Regionalschluessel_2026-03-31.json'

declare const module: { exports: unknown }

// Einmaliger Aufbau der Lookup-Map statt linearer Suche bei jedem Aufruf.
const cityNamesByAgs = new Map(daten.map((row) => [row[0], row[1]]))

/**
 * Validiert AGS-Eingaben und liefert nur gueltige 12-stellige Werte.
 * @param rawAgs - Urspruengliche AGS-Eingaben aus der Konfiguration
 * @returns Liste aus Originalwert und validiertem 12-stelligen AGS
 */
function getValidAgsEntries(rawAgs: string[]): { raw: string; normalized: string }[] {
  const validAgs: { raw: string; normalized: string }[] = []

  for (const raw of rawAgs) {
    if (raw.trim().length === 8) {
      Log.warn(
        `AGS '${raw}' ist 8-stellig und wird nicht mehr unterstützt. ` +
          `Bitte den 12-stelligen Regionalschlüssel verwenden.`
      )
      continue
    }

    const normalized = normalizeAgs(raw)
    if (!normalized) {
      Log.warn(`Ungültiger AGS '${raw}'. Erlaubt sind nur 12-stellige numerische Werte als String.`)
      continue
    }

    validAgs.push({ raw, normalized })
  }

  return validAgs
}

interface BackendContext {
  sendSocketNotification(notification: 'NINA_ALERTS_RESPONSE', payload: AlertsResponse): void
}

/**
 * Handles a MagicMirror socket notification asynchronously.
 * @param context - Backend context used to send the response.
 * @param notification - Notification name received from the frontend.
 * @param payload - Notification payload supplied by the frontend.
 */
async function handleSocketNotification(context: BackendContext, notification: string, payload: AlertsRequest) {
  try {
    if (notification === 'NINA_ALERTS_REQUEST') {
      const alerts: ProcessedAlert[] = []
      const { config, identifier } = payload

      const rawAgs = Array.isArray(config.ags) ? config.ags : [config.ags]
      const validAgs = getValidAgsEntries(rawAgs)

      const responses = await fetchDashboardAlerts(validAgs.map(({ normalized }) => normalized))

      for (const [i, result] of responses.entries()) {
        if (result.status === 'rejected') {
          Log.warn(`API request for ${validAgs[i].raw} failed:`, result.reason)
        } else {
          const cityName = cityNamesByAgs.get(validAgs[i].normalized) ?? null
          if (!cityName) {
            Log.warn(`AGS '${validAgs[i].normalized}' konnte keiner Gemeinde zugeordnet werden.`)
          }
          alerts.push(...transformNinaAlerts(result.value, config, cityName))
        }
      }

      const response: AlertsResponse = {
        alerts: removeDuplicates(orderBySeverity(alerts, config), config),
        identifier
      }
      context.sendSocketNotification('NINA_ALERTS_RESPONSE', response)
    } else {
      Log.warn(`${notification} is invalid notification`)
    }
  } catch (error) {
    Log.error(`Failed to handle notification '${notification}':`, error)
  }
}

module.exports = NodeHelper.create({
  start() {
    Log.log(`${this.name} helper method started...`)
  },

  socketNotificationReceived(notification: string, payload: AlertsRequest) {
    void handleSocketNotification(this, notification, payload)
  }
})
