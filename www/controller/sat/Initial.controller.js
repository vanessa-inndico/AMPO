sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"sap/ui/model/json/JSONModel",
	"sap/ui/core/Fragment",
	"sap/ui/model/odata/v2/ODataModel",
	"sap/ui/Device",
	"sap/m/Button",
	"sap/m/Dialog",
	"sap/m/Text",
	"sap/viz/ui5/api/env/Format",
	'sap/m/MessageToast',
	'sap/ui/model/Filter',
	"sap/viz/ui5/format/ChartFormatter"

], function(Controller, JSONModel, Fragment, ODataModel, Device, Button, Dialog, Text, Format, MessageToast, Filter,
			ChartFormatter) {
	"use strict";
	return Controller.extend("SAT.controller.sat.View1", {

		onInit: function() {
			this.initModel();
		},
		// inicializa el modelo acorde a sAT. Cada vez que se viene desde la view de home se debe inicializar el modelo.
		initModel: function () {
			var oModelGlobalOld = sap.ui.getCore().getModel();
			var oModelGlobal = new JSONModel({
				Ip: oModelGlobalOld.oData.Ip,
				IpSharepoint: oModelGlobalOld.oData.IpSharepoint,
				UserId: oModelGlobalOld.oData.UserId ,
				Language: oModelGlobalOld.oData.Language,
				SapPassword: oModelGlobalOld.oData.SapPassword,
				SapUser: oModelGlobalOld.oData.SapUser,
				client: oModelGlobalOld.oData.client,
				ScanditKey: "AawQWKaBMh50EhR+kQjTqaAi8GllP2bKTTLcmYgBKtmrdhFi1lRXfSB41huROeAF6WzrrSR0BfJJcG5emlXZVTlrNRBLa2xEKyoOwyxmL6ucRIUhzkWqKWM+PI+oGGhDVyfXp4MSs08ZLocqeBL8izCsJ3maqQ1ZJ/PhwejK1KLj6qWhwezXQyUP/V4UvX5fHXeowEcG8y3gsYrmQyEgDw5t+8OwnAzb+cQnLTFj5NZZaEZrA0aG8rQjNcFHKpKWl/CPm8atCE6E5eKlOGqePLfpA4dUFxolDxXpuFIdbgyn/nOV/Fe7saClQYVXVO+AEupF9ncwK+KEIexB0M4l2BBJXuIDTXPNfgtfubJ/TTU4Tv0JLcygDeB93r4XxhCkBztYY5sPU9RvPrglg4npz4nNgg/zpfpS4oit9fOSVXBfwT9QUT3Q7D+8M94d4nG0Q4l+SPCg5q6ZHCdj/yPVOycI0k+YHL5dTisZI3jl2EgOJ9171y6nf8a7QBENAjDt/8uc88fqstEu/KMr3Zs3bGnrUk7vLV2+flY24byBPxmN8XY6fXwO6NGU7mCvExRSit9MqEUubQmme/lmWSVmAdNXr5KjULzHV7Uco2BUEsNc+d76yt38lhHrNMToi3SRBo0z3qwP0LvC81XkkHOVBtxeojKv+5gdSG9koR8GJ8mKFLHMa0HRZyMOWQefmgnwzAZqw/ZpdzBKBxBYwPpSlVPSUAY7iVIgO1flAiR3omMJS2Wmgm+zNO5iJJnVzvUMjMwoEE0ND+MMopPsdTZRrpnMPwt+dk2Y1208n9ooFqRuXc/tDwf7KQOZ",
				timeOutSecs: 20000,
				timeOutSecsSharepoint: 20000,
				NuevaCajaCheck: true,
				busyIndicatorVisible: true,
				button_camera_enabled: true,
				BackToListaCajas: false,
				scanning: false,
				currentScanditPicker: 0,
				currentScanditPickerResult: "",
				Componente: {
					UMp: "",
					ComponentObservation: "",
					Ubicacion: "",
					Item: "",
					OrdenTransporte: "",
					CantPendiente:"",
					CantActual:"",
					Pedido:"",
					checkImage: 0,
					UbicacionEscaneada: "",
					UbicacionesKitSet:[]
				},
				NuevaCaja: {
					UMpNuevaCaja: "",
					PesoNuevaCaja: "",
					NuevoComponente: "",
					PesoNuevoComponente: "",
					UnidadManipulacion: ""
				},
				CajaCompleta: {},
				ComponenteSeleccioando: {
					ComponenteSeleccioandoCodigoQr: "",
					DocPedido: "",
					CantActual: "",
					CantPendiente: "",
					Ubicacion: "",
					OrdenTransporte: "",
					Observation: "",
					PosPedido: ""
				},
				ListaCajas: {
					CajaDeCajasId: "",
					Cajas: {},
					CajaSelected: {
						codCajaSelected: "",
						Peso: ""
					}
				},
				EditarCaja: {
					UMpCajaEditar: "",
					PesoCajaEditar: "",
					PendienteCajaEditar: false,
					ImprimirCajaEditar: false,
					MotivoCajaEditar: "",
					ObservacionesCajaEditar: ""
				}
			});
			sap.ui.getCore().setModel(oModelGlobal);
		},

		/**
		 *  llama al metodo initModel al venir desde la view home
		 */
		onBeforeRendering: function() {
			var eventBus = sap.ui.getCore()
				.getEventBus();
			// 1. ChannelName, 2. EventName, 3. Function to be executed, 4. Listener
			//eventBus.subscribe("MainDetailChannelEscanearRecepcion", "onNavigateEventEscanearRecepcion", this.scan, this);
			eventBus.subscribe("MainDetailChannelSat", "onNavigateEventSat", this.initModel, this);

		},


		/**
		 *  Routing  method
		 */
		action: function(oEvent) {
			var that = this;

			var eventBus = sap.ui.getCore()
				.getEventBus();
			var selectedButton = oEvent.mParameters.id.substring(
				oEvent.mParameters.id.lastIndexOf("--button") + 2,
				oEvent.mParameters.id.length
			);
			if(selectedButton ==="button_recepcion_componentes"){
				eventBus.publish("MainDetailChannelEscanearRecepcion", "onNavigateEventEscanearRecepcion", sap.ui.getCore()
					.getModel());
			}else 			if(selectedButton ==="button_nuevaCaja"){
				eventBus.publish("MainDetailChannelEscanearNuevaCaja", "onNavigateEventEscanearNuevaCaja", sap.ui.getCore()
					.getModel());
			}else 			if(selectedButton ==="button_listaCajas"){
				eventBus.publish("DetailChannelListaCajas", "NavigateEventListaCajas", sap.ui.getCore()
					.getModel());
			}	else 			if(selectedButton ==="button_AjustesSat"){
				eventBus.publish("canalAjustesSat", "navegarAjustesSat", sap.ui.getCore().getModel());
			} 
			else 			if(selectedButton ==="button0_toHome"){
				eventBus.publish("MainDetailChannelHome", "onNavigateEventHome", sap.ui.getCore().getModel());
			}
			var actionParameters = JSON.parse(oEvent.getSource()
				.data("wiring")
				.replace(/'/g, "\""));
			var eventType = oEvent.getId();
			var aTargets = actionParameters[eventType].targets || [];
			aTargets.forEach(function(oTarget) {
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
				(oNavigation.keys || [])
					.forEach(function(prop) {
						oParams[prop.name] = encodeURIComponent(JSON.stringify({
							value: oEvent.getSource()
								.getBindingContext(oNavigation.model)
								.getProperty(prop.name),
							type: prop.type
						}));
					});
				if (Object.getOwnPropertyNames(oParams)
					.length !== 0) {
					this.getOwnerComponent()
						.getRouter()
						.navTo(oNavigation.routeName, oParams);
				} else {
					this.getOwnerComponent()
						.getRouter()
						.navTo(oNavigation.routeName);
				}
			}
		}
	});
});
