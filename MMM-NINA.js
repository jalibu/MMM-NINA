/*! *****************************************************************************
  mmm-nina
  Version 2.1.1

  Simple Client Implementierung für die NINA Warn App für die MagicMirror² Plattform.
  Please submit bugs at https://github.com/jalibu/MMM-NINA/issues

  (c) Jan.Litzenburger@gmail.com
  Licence: MIT

  This file is auto-generated. Do not edit.
***************************************************************************** */
!function(e){"use strict";function t(e){var t=Object.create(null);return e&&Object.keys(e).forEach(function(n){if("default"!==n){var i=Object.getOwnPropertyDescriptor(e,n);Object.defineProperty(t,n,i.get?i:{enumerable:!0,get:function(){return e[n]}})}}),t.default=e,Object.freeze(t)}var n=t(e);function i(e){const t={config:e.config,identifier:e.identifier};e.sendSocketNotification("NINA_ALERTS_REQUEST",t)}Module.register("MMM-NINA",{defaults:{ags:"110000000000",downgradeCancelSeverity:!0,downgradeLhpSeverity:!1,excludeProviders:[],hideCancelledWarnings:!1,maxAgeInHours:6,maxWidth:void 0,mergeAlertsById:!0,mergeAlertsByTitle:!0,orderBySeverity:!0,showCity:!0,showDate:!0,showNoWarning:!1,showIcon:!0,theme:"side",updateIntervalInSeconds:120},getStyles:()=>["font-awesome.css","MMM-NINA.css"],getTranslations:()=>({en:"translations/en.json",de:"translations/de.json"}),getTemplate:()=>"templates/MMM-NINA.njk",alerts:[],getTemplateData(){return{config:this.config,alerts:this.alerts}},start(){var e;this.alerts=[],i(this),e=this,setInterval(()=>{i(e)},1e3*e.config.updateIntervalInSeconds),this.updateDom()},socketNotificationReceived(e,t){if("NINA_ALERTS_RESPONSE"===e){const{alerts:e,identifier:i}=t;if(i!==this.identifier)return;const r=new Intl.DateTimeFormat(config.language,{dateStyle:"medium",timeStyle:"short"});this.alerts=e.map(e=>({...e,date:r.format(new Date(e.sent))})),this.updateDom(),n.log("Alerts",this.alerts)}}})}(Log);
