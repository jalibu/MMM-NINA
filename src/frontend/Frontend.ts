import * as Log from 'logger'
import { Config } from '../types/Config'
import { Alert, AlertsRequest, AlertsResponse } from '../types/Alert'

interface NinaModule {
  alerts: Alert[]
}

type FrontendContext = Pick<Module.ModuleProperties<Config>, 'config' | 'identifier'> & {
  sendSocketNotification(notification: 'NINA_ALERTS_REQUEST', payload: AlertsRequest): void
}

/**
 * Requests the latest NINA alerts from the backend.
 * @param context - Frontend module context and configuration.
 */
function loadData(context: FrontendContext) {
  const payload: AlertsRequest = {
    config: context.config,
    identifier: context.identifier
  }
  context.sendSocketNotification('NINA_ALERTS_REQUEST', payload)
}

/**
 * Schedules periodic alert requests.
 * @param context - Frontend module context and configuration.
 */
function scheduleUpdate(context: FrontendContext) {
  setInterval(() => {
    loadData(context)
  }, context.config.updateIntervalInSeconds * 1000)
}

Module.register<Config, NinaModule>('MMM-NINA', {
  defaults: {
    ags: '110000000000',
    downgradeCancelSeverity: true,
    downgradeLhpSeverity: false,
    excludeProviders: [],
    hideCancelledWarnings: false,
    maxAgeInHours: 6,
    maxWidth: undefined,
    mergeAlertsById: true,
    mergeAlertsByTitle: true,
    orderBySeverity: true,
    showCity: true,
    showDate: true,
    showNoWarning: false,
    showIcon: true,
    theme: 'side',
    updateIntervalInSeconds: 120
  },

  getStyles() {
    return ['font-awesome.css', 'MMM-NINA.css']
  },

  getTranslations() {
    return {
      en: 'translations/en.json',
      de: 'translations/de.json'
    }
  },

  getTemplate() {
    return 'templates/MMM-NINA.njk'
  },

  alerts: [],

  getTemplateData() {
    return {
      config: this.config,
      alerts: this.alerts
    }
  },

  start() {
    // Initialize alerts to avoid undefined template access before first fetch
    this.alerts = []

    loadData(this)
    scheduleUpdate(this)
    this.updateDom()
  },

  socketNotificationReceived(notificationIdentifier: string, payload: AlertsResponse) {
    if (notificationIdentifier === 'NINA_ALERTS_RESPONSE') {
      const { alerts, identifier } = payload

      // Ignore responses meant for other module instances
      if (identifier !== this.identifier) {
        return
      }

      // Locale-aware date formatting based on the MagicMirror config.
      const dateFormatter = new Intl.DateTimeFormat(config.language, {
        dateStyle: 'medium',
        timeStyle: 'short'
      })

      this.alerts = alerts.map((alert) => ({
        ...alert,
        date: dateFormatter.format(new Date(alert.sent))
      }))
      this.updateDom()

      Log.log('Alerts', this.alerts)
    }
  }
})
