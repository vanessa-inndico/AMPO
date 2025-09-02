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
	"sap/viz/ui5/format/ChartFormatter"
], function (Controller, JSONModel, Fragment, ODataModel, Device, Button, Dialog, Text, Format, ChartFormatter) {
	"use strict";
	var picker;
	return Controller.extend("SAT.controller.produccion.Inicial", {

		onInit: function () {
			this.byId("__page01").setModel(sap.ui.getCore().getModel());
		},

		onBeforeRendering: function () {
			var eventBus = sap.ui.getCore().getEventBus();
			eventBus.subscribe("vueltaDeAjustes", "volverDesdeAjustes", this.onDataReceived, this);

			this.onDataReceived("vueltaDeAjustes", "volverDesdeAjustes", sap.ui.getCore().getModel());

			var eventBusRepetirOF = sap.ui.getCore().getEventBus();
			eventBusRepetirOF.subscribe("RepetirOF", "RepetirOF", this.navegar, this);

		},

		onDataReceived: function (channel, event, data) {

			var oModel = sap.ui.getCore().getModel();
			oModel.setData(data.oData);
			sap.ui.getCore().setModel(oModel, "usuario");

		},


		cerrarEscaner: function (oEvent) {

			picker.cancel();
			this.getView().byId("button1").setVisible(true);
			this.getView().byId("buttonAjustes").setVisible(true);
			this.getView().byId("button0_toHome").setVisible(true);
			this.getView().byId("cerrarEscaner").setVisible(false);


		},


		timeout: function (ms, promise) {
			return new Promise(function (resolve, reject) {
				setTimeout(function () {
					reject(new Error("timeout"))
				}, ms)
				promise.then(resolve, reject)
			})
		},

		scan: function (oEvent) {
			var that = this;

			this.getView().byId("button1").setVisible(false);
			this.getView().byId("buttonAjustes").setVisible(false);
			this.getView().byId("button0_toHome").setVisible(false);
			this.getView().byId("cerrarEscaner").setVisible(true);

			document.activeElement.blur();
			Scandit.License.setAppKey(
				"AawQWKaBMh50EhR+kQjTqaAi8GllP2bKTTLcmYgBKtmrdhFi1lRXfSB41huROeAF6WzrrSR0BfJJcG5emlXZVTlrNRBLa2xEKyoOwyxmL6ucRIUhzkWqKWM+PI+oGGhDVyfXp4MSs08ZLocqeBL8izCsJ3maqQ1ZJ/PhwejK1KLj6qWhwezXQyUP/V4UvX5fHXeowEcG8y3gsYrmQyEgDw5t+8OwnAzb+cQnLTFj5NZZaEZrA0aG8rQjNcFHKpKWl/CPm8atCE6E5eKlOGqePLfpA4dUFxolDxXpuFIdbgyn/nOV/Fe7saClQYVXVO+AEupF9ncwK+KEIexB0M4l2BBJXuIDTXPNfgtfubJ/TTU4Tv0JLcygDeB93r4XxhCkBztYY5sPU9RvPrglg4npz4nNgg/zpfpS4oit9fOSVXBfwT9QUT3Q7D+8M94d4nG0Q4l+SPCg5q6ZHCdj/yPVOycI0k+YHL5dTisZI3jl2EgOJ9171y6nf8a7QBENAjDt/8uc88fqstEu/KMr3Zs3bGnrUk7vLV2+flY24byBPxmN8XY6fXwO6NGU7mCvExRSit9MqEUubQmme/lmWSVmAdNXr5KjULzHV7Uco2BUEsNc+d76yt38lhHrNMToi3SRBo0z3qwP0LvC81XkkHOVBtxeojKv+5gdSG9koR8GJ8mKFLHMa0HRZyMOWQefmgnwzAZqw/ZpdzBKBxBYwPpSlVPSUAY7iVIgO1flAiR3omMJS2Wmgm+zNO5iJJnVzvUMjMwoEE0ND+MMopPsdTZRrpnMPwt+dk2Y1208n9ooFqRuXc/tDwf7KQOZ"
			);
			var settings = new Scandit.ScanSettings();

			settings.setSymbologyEnabled(Scandit.Barcode.Symbology.DATA_MATRIX, true);
			settings.setSymbologyEnabled(Scandit.Barcode.Symbology.CODE128, true);
			settings.setSymbologyEnabled(Scandit.Barcode.Symbology.CODE39, true);

			picker = new Scandit.BarcodePicker(settings);
			//estilo del laser
			picker.getOverlayView().setGuiStyle(Scandit.ScanOverlay.GuiStyle.LASER);
			//crear subview para que el scaner no sea full screen
			picker.setMargins(new Scandit.Margins(0, 70, 0, 50), new Scandit.Margins(0, 70, 0, 50), 0);
			if (window.screen.availHeight >= 650) {
				picker.setMargins(new Scandit.Margins(0, 70, 0, 90), new Scandit.Margins(0, 70, 0, 50), 0);

			}
			picker.show(success, null, failure);
			function explode() {
				picker.switchTorchOn(true);

			}

			setTimeout(explode, 350);


			picker.startScanning();
			//this.encender();

			function success(session) {
				var resultadosEscaneo = session.newlyRecognizedCodes[0].data.trim();
				alert("Scanned " + session.newlyRecognizedCodes[0].symbology + " code: " + session.newlyRecognizedCodes[0].data);
				that.byId("InputNoEdit").setValue(resultadosEscaneo);
				that.navegarDesdeEscaner(resultadosEscaneo);
			}

			function failure(error) {
				alert("Ecanear cancelado");
			}
		},

		//FUNC
		//Funcion Navegar si la operacion post es correcta
		navegar: function (oEvent) {

			var that = this;

			var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();

			var errorNoExisteOF = oResourceBundle.getText("error_of_inexistente");
			var errorNoPermiteClicar = oResourceBundle.getText("error_clicaje_no_permitido");


			if (sap.ui.getCore().getModel().getProperty("/repetirOF") === true) {
				var QR = sap.ui.getCore().getModel("operacion").oData.NumOrden;

			} else {
				var QR = oEvent.getParameter("value");
			}


			if (QR !== "") {


				/*LLAMADA A SAP, FUNCION POST*/

				var pushData = {
					"Qr": QR,
					"NumOrden": "",
					"StatusOrdenSet": [
						{

						}
					],
					"OrdenInfo": {
						"OperacionesSet": [
							{
								"StatusOperacion": [
									{

									}
								]
							}
						],
						"PuntosInspeccion": [
							{
								"PuntosCar": [
									{

									}
								]
							}
						]
					},
					"AbrirCaractSet": [ //23APP054: Para que Claves de modelo - IdPrueba será visible
						{

						}
					]
				};

				this.getView().byId("InputNoEdit").setValue("");
				this.getView().byId("scannedValue").setValue("");

				sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);

				var url = sap.ui.getCore().getModel().oData.Ip;

				this.timeout(5000, fetch(url)).then(function (response) {

					var request = {
						headers: {
							"X-Requested-With": "XMLHttpRequest",
							"Accept": "application/json",
							"Content-Type": "application/json",
							"DataServiceVersion": "2.0",
							"sap-client": sap.ui.getCore().getModel().oData.client
						},
						requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/sap/ZQR001_SRV_01/RequestSet", ///RequestSet('100000000505')
						method: "POST",
						user: sap.ui.getCore().getModel().oData.SapUser,
						password: sap.ui.getCore().getModel().oData.SapPassword,
						data: pushData //JSON.stringify(pushData)
					};


					console.log('Conexión con server SAP establecida.');
					//The post request, passing the callback function
					OData.request(request,
						function (data, oEvent) { //Success Callback
							sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
							//sap.m.MessageToast.show("POST operation completed succesfully, going to view 2");
							var oModel = new sap.ui.model.json.JSONModel(data);
							sap.ui.getCore().setModel(oModel, "operacion");
							var contarStatus = data.StatusOrdenSet.results.length;
							var entrarClicaje = true;
							var entrarExiste = true;
							if (data.NumOrden === "") {
								entrarExiste = false;
							}

							for (var k = 0; k < contarStatus; k++) {
								if (data.StatusOrdenSet.results[k].CodStatusC === "I0009" || data.StatusOrdenSet
									.results[k].CodStatusC === "I0045" || data.StatusOrdenSet.results[k].CodStatusC === "I0001") {
									entrarClicaje = false;
									//24.10.2024: Ajustamos para que si se presenta error se tome de nuevo la OF del evento, de lo ingresado por el ususario
									sap.ui.getCore().getModel().setProperty("/repetirOF", false);
								}

							}

							if (entrarClicaje && entrarExiste) {
								that.getView().byId("button0").fireEvent("press");
							} else if (entrarClicaje === false && entrarExiste === true) {
								sap.m.MessageToast.show(errorNoPermiteClicar);
								that.getView().byId("InputNoEdit").setValue("");
								that.getView().byId("scannedValue").setValue("");
							} else {
								sap.m.MessageToast.show(errorNoExisteOF);
								that.getView().byId("InputNoEdit").setValue("");
								that.getView().byId("scannedValue").setValue("");
							}
						},
						function (err) {
							//Error Callback:
							sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
							alert("Error en la comunicación con SAP");
						})
				}).catch(err => {
					console.log('error');
					sap.m.MessageToast.show("ERROR de conexión con el servidor SAP, prueba cuando puedas acceder.");
					sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
				});
			}
		},

		navegarDesdeEscaner: function (QR) {

			var that = this;

			var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();

			var errorNoExisteOF = oResourceBundle.getText("error_of_inexistente");
			var errorNoPermiteClicar = oResourceBundle.getText("error_clicaje_no_permitido");

			//aquí oculto el boton de cerrar escaner y hago visibles los de escanear, ir atrás y ajustes:
			this.getView().byId("button1").setVisible(true);
			this.getView().byId("buttonAjustes").setVisible(true);
			this.getView().byId("button0_toHome").setVisible(true);
			this.getView().byId("cerrarEscaner").setVisible(false);

			this.getView().byId("InputNoEdit").setValue("");
			this.getView().byId("scannedValue").setValue("");

			var pushData = {
				"Qr": QR,
				"NumOrden": "",
				"StatusOrdenSet": [
					{

					}
				],
				"OrdenInfo": {
					"OperacionesSet": [
						{
							"StatusOperacion": [
								{

								}
							]
						}
					],
					"PuntosInspeccion": [
						{
							"PuntosCar": [
								{

								}
							]
						}
					]
				},
				"AbrirCaractSet": [ //23APP054: Para que Claves de modelo - IdPrueba será visible
					{

					}
				]
			};

			sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);
			var request = {
				headers: {
					"X-Requested-With": "XMLHttpRequest",
					"Accept": "application/json",
					"Content-Type": "application/json",
					"DataServiceVersion": "2.0",
					"sap-client": sap.ui.getCore().getModel().oData.client

				},
				requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/sap/ZQR001_SRV_01/RequestSet",
				method: "POST",
				user: sap.ui.getCore().getModel().oData.SapUser,
				password: sap.ui.getCore().getModel().oData.SapPassword,
				data: pushData
			};
			var url = sap.ui.getCore().getModel().oData.Ip;

			this.timeout(5000, fetch(url)).then(function (response) {
				// process response
				//}).catch(function(error) {
				// might be a timeout error
				//})

				//this.comprobarConexion(url, 0, 1000).then( image => {
				console.log('Conexión con server SAP establecida.');
				//The post request, passing the callback function
				OData.request(request,
					function (data, oEvent) { //Success Callback
						sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
						//sap.m.MessageToast.show("POST operation completed succesfully, going to view 2");
						var oModel = new sap.ui.model.json.JSONModel(data);
						sap.ui.getCore().setModel(oModel, "operacion");
						var contarStatus = data.StatusOrdenSet.results.length;
						var entrarClicaje = true;
						var entrarExiste = true;
						if (data.NumOrden === "") {
							entrarExiste = false;
						}

						for (var k = 0; k < contarStatus; k++) {
							if (data.StatusOrdenSet.results[k].CodStatusC === "I0009" || data.StatusOrdenSet
								.results[k].CodStatusC === "I0045" || data.StatusOrdenSet.results[k].CodStatusC === "I0001") {
								entrarClicaje = false;
							}

						}

						if (entrarClicaje && entrarExiste) {
							that.getView().byId("button0").fireEvent("press");
						} else if (entrarClicaje === false && entrarExiste === true) {
							sap.m.MessageToast.show(errorNoPermiteClicar);
						} else {
							sap.m.MessageToast.show(errorNoExisteOF);
						}
					},
					function (err) {
						//Error Callback:
						sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
						alert("Error en la comunicación con SAP");
					})
			}).catch(err => {
				console.log('error');
				sap.m.MessageToast.show("ERROR de conexión con el servidor SAP, prueba cuando puedas acceder.");
				sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
			});

		},
		action: function (oEvent) {

			this.getView().byId("InputNoEdit").setValue("");
			this.getView().byId("scannedValue").setValue("");


			var selectedButton = oEvent.mParameters.id.substring(
				oEvent.mParameters.id.lastIndexOf("--button") + 2,
				oEvent.mParameters.id.length
			);
			if (selectedButton === "buttonAjustes") {
				var eventBus = sap.ui.getCore().getEventBus();
				eventBus.publish("canalAjustes", "navegarAjustes", sap.ui.getCore().getModel("usuario"));
			} else if (selectedButton !== "button0_toHome") {
				//la logica de seguir, como se le llama desde desde varios sitios pongoi que no sea ir a atras
				var usuario = sap.ui.getCore().getModel("usuario").getProperty("/usuario");
				//var usuario = this.getView().byId("usuario").getValue().toString();
				sap.ui.getCore().getModel("operacion").setProperty("/usuario", usuario);
				var eventBus = sap.ui.getCore().getEventBus();
				eventBus.publish("MainDetailChannel", "onNavigateEvent", sap.ui.getCore().getModel("operacion"));
			}


			var actionParameters = JSON.parse(oEvent.getSource().data("wiring").replace(/'/g, "\""));
			var eventType = oEvent.getId();
			var aTargets = actionParameters[eventType].targets || [];
			aTargets.forEach(function (oTarget) {
				var oControl = this.byId(oTarget.id);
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
