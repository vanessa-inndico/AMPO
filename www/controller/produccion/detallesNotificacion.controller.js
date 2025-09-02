sap.ui.define(["sap/ui/core/mvc/Controller"], function (Controller) {
	"use strict";
	return Controller.extend("SAT.controller.produccion.detallesNotificacion", {
		/**
		 * Called when a controller is instantiated and its View controls (if available) are already created.
		 * Can be used to modify the View before it is displayed, to bind event handlers and do other one-time initialization.
		 * @memberOf qrampo_final.view.detallesNotificacion
		 */
		//onInit: function () {},

		onBeforeRendering: function () {
			var eventBus = sap.ui.getCore().getEventBus();

			// 1. ChannelName, 2. EventName, 3. Function to be executed, 4. Listener
			eventBus.subscribe("notificacionDetailChannel", "notificacionNavigateEvent", this.onDataReceived, this);

			this.onDataReceived("notificacionDetailChannel", "notificacionNavigateEvent", sap.ui.getCore().getModel("operacion"));

		},

		onDataReceived: function (channel, event, data) {
			// do something with the data (bind to model)

			var oModel = sap.ui.getCore().getModel("operacion");
			oModel.setData(data.oData);
			//sap.ui.getCore().setModel(oModel);
			this.getView().setModel(oModel);

		},

		/**
		 *@memberOf qrampo_final.controller.detallesNotificacion
		 */
		action: function (oEvent) {
			var that = this;
			var actionParameters = JSON.parse(oEvent.getSource().data("wiring").replace(/'/g, "\""));
			var eventType = oEvent.getId();
			var aTargets = actionParameters[eventType].targets || [];
			aTargets.forEach(function (oTarget) {
				var oControl = that.byId(oTarget.id);
				if (oControl) {
					var oParams = {};
					for (var prop in oTarget.parameters) {
						oParams[prop] = oEvent.getParameter(oTarget.parameters[prop]);
					}
					oControl[oTarget.action](oParams);
				}
			});
			var oNavigation = actionParameters[eventType].navigation;
			if (oNavigation) {
				var oParams = {};
				(oNavigation.keys || []).forEach(function (prop) {
					oParams[prop.name] = encodeURIComponent(JSON.stringify({
						value: oEvent.getSource().getBindingContext(oNavigation.model).getProperty(prop.name),
						type: prop.type
					}));
				});
				if (Object.getOwnPropertyNames(oParams).length !== 0) {
					this.getOwnerComponent().getRouter().navTo(oNavigation.routeName, oParams);
				} else {
					this.getOwnerComponent().getRouter().navTo(oNavigation.routeName);
				}
			}
		}
	});
});