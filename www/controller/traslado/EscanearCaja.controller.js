sap.ui.define(
	[
		"sap/ui/core/mvc/Controller",
		"sap/ui/model/json/JSONModel",
		"sap/ui/model/odata/v2/ODataModel",
		"sap/m/Button",
		"sap/m/Dialog",
		"sap/m/Text",
		"sap/m/Input",
		"sap/m/Label",
		"sap/m/MessageToast",
		"sap/m/TextArea",
		"jquery.sap.global",
		"sap/m/MessageBox",
		"sap/ui/model/SimpleType",
		"sap/ui/model/ValidateException",
	],
	function (
		Controller,
		JSONModel,
		ODataModel,
		Button,
		Dialog,
		Text,
		Input,
		Label,
		MessageToast,
		TextAreal,
		global,
		MessageBox,
		SimpleType,
		ValidateException,
	) {
		"use strict";
		var picker;

		return Controller.extend("SAT.controller.traslado.EscanearCaja", {
			/**
			 * Antes de cargar la vista se llama al metodo scan para que se incie el scaner.
			 */
			onInit: function () {
				// Establece el modelo inicial y configura el escáner
				this.byId("page").setModel(sap.ui.getCore().getModel());
				this.scan();

				// Subscribe to routeMatched event
				var oRouter = this.getOwnerComponent().getRouter();
				oRouter
					.getRoute("EscanearCaja")
					.attachPatternMatched(this._onRouteMatched, this);
			},

			onBeforeRendering: function () {
				var eventBus = sap.ui.getCore().getEventBus();
				eventBus.subscribe(
					"MainDetailChannelEscanearNuevaCaja",
					"onNavigateEventEscanearNuevaCaja",
					this.scan,
					this,
				);
				eventBus.subscribe(
					"DetailChannelToSuccessNuevaCaja",
					"NavigateEventToSuccessNuevaCaja",
					this.successCase,
					this,
				);
			},

			_onRouteMatched: function () {
				var oModel = sap.ui.getCore().getModel();

				// Evita reiniciar si ya está escaneando
				if (oModel.getProperty("/scanning")) {
					return;
				}

				// Reinicia los campos y estados
				if (this.byId("Input_of_UMp_Box")) {
					this.byId("Input_of_UMp_Box").setValue("");
				}

				oModel.setProperty("/box", "");
				oModel.setProperty("/scanning", true);

				this.byId("manualScanBox").setVisible(false);
				this.byId("button_scanditScan").setVisible(false);
				this.byId("button_manualScan").setVisible(true);

				this.scan();
			},
			/**
			 *  Leer el valor del componente input de la pantalla y llama al metodo callOdata
			 */
			scanWithoutSkandit: function () {
				// Captura el valor del input manual
				var input_UMp = this.byId("Input_of_UMp_Box").getValue();

				// Verifica si el código ingresado es válido
				// var isValidCode = /^\d+$/.test(input_UMp);

				// if (isValidCode) {
					sap.ui.getCore().getModel().setProperty("/box", input_UMp);
					sap.ui.core.UIComponent.getRouterFor(
						this,
					).navTo("EscanearUbicacion");
				// } else {
				// 	this._mostrarDialogo(input_UMp);
				// }
			},
			/**
			 *  En funcion del evento, esto es de que view venga, se llama a un metodo u a otro. Se ejecuta antes de renderizar la view
			 */
			onBeforeRendering: function () {
				var eventBus = sap.ui.getCore().getEventBus();
				eventBus.subscribe(
					"MainDetailChannelEscanearNuevaCaja",
					"onNavigateEventEscanearNuevaCaja",
					this.scan,
					this,
				);
				eventBus.subscribe(
					"DetailChannelToSuccessNuevaCaja",
					"NavigateEventToSuccessNuevaCaja",
					this.successCase,
					this,
				);
			},
			/**
			 *  Sirve para cambiar de de escaner de Scandit a Scaner manual (introducir por tecvlado el codigo)
			 */
			button_scanPress: function (oEvent) {
				var oModelGlobal = sap.ui.getCore().getModel();

				if (oModelGlobal.oData.scanning) {
					oModelGlobal.setProperty("/scanning", false);
					this.byId("Input_of_UMp_Box").setEnabled(true);
					this.byId("manualScanBox").setVisible(true);
					this.byId("button_scanditScan").setVisible(true);
					this.byId("button_manualScan").setVisible(false);
					if (picker) {
						picker.cancel();
					}
				} else {
					oModelGlobal.setProperty("/scanning", true);
					//				this.byId("Input_of_UMp_Box").setEnabled(false);
					this.byId("manualScanBox").setVisible(false);
					this.byId("button_scanditScan").setVisible(false);
					this.byId("button_manualScan").setVisible(true);
					this.scan();
				}
			},
			/**
			 *  En caso de exito en la deteccion se llama a la funcion callOdata con el codigo leido.
			 */
			successCase: function (oEvent) {
				var oModelGlobal = sap.ui.getCore().getModel();
				var resultadosEscaneo =
					oModelGlobal.oData.currentScanditPickerResult;
				this.byId("Input_of_UMp_Box").setValue(resultadosEscaneo);
				sap.ui
					.getCore()
					.getModel()
					.setProperty("/box", resultadosEscaneo);
				sap.ui.core.UIComponent.getRouterFor(this).navTo(
					"EscanearUbicacion",
				);
			},
			/**
			 *  Scandit. Abre el scaner desarrollado por Scandit. En caso de exito en la deteccion llama a la funcionsuccessCase.
			 */
			scan: async function () {
				try {
					var oModel = sap.ui.getCore().getModel();
					oModel.setProperty("/busyIndicatorVisible", false);

					if (!picker) {
						// Inicializa el escáner solo una vez
						var settings = new Scandit.ScanSettings();
						settings.setSymbologyEnabled(
							Scandit.Barcode.Symbology.QR,
							true,
						);
						settings.setSymbologyEnabled(Scandit.Barcode.Symbology.DATA_MATRIX, true);
						settings.setSymbologyEnabled(Scandit.Barcode.Symbology.CODE39, true);
						settings.setSymbologyEnabled(Scandit.Barcode.Symbology.CODE128, true);

						picker = new Scandit.BarcodePicker(settings);
						picker
							.getOverlayView()
							.setGuiStyle(Scandit.ScanOverlay.GuiStyle.LASER);
					}
					sap.ui
						.getCore()
						.getModel()
						.setProperty("/busyIndicatorVisible", false);
					document.activeElement.blur();
					var oModelGlobal = sap.ui.getCore().getModel();
					oModelGlobal.setProperty("/scanning", true);
					this.byId("button_scanditScan").setVisible(false);
					this.byId("button_manualScan").setVisible(true);
					oModelGlobal.setProperty("/currentScanditPicker", 2);
					var that = this;
					Scandit.License.setAppKey(
						"AawQWKaBMh50EhR+kQjTqaAi8GllP2bKTTLcmYgBKtmrdhFi1lRXfSB41huROeAF6WzrrSR0BfJJcG5emlXZVTlrNRBLa2xEKyoOwyxmL6ucRIUhzkWqKWM+PI+oGGhDVyfXp4MSs08ZLocqeBL8izCsJ3maqQ1ZJ/PhwejK1KLj6qWhwezXQyUP/V4UvX5fHXeowEcG8y3gsYrmQyEgDw5t+8OwnAzb+cQnLTFj5NZZaEZrA0aG8rQjNcFHKpKWl/CPm8atCE6E5eKlOGqePLfpA4dUFxolDxXpuFIdbgyn/nOV/Fe7saClQYVXVO+AEupF9ncwK+KEIexB0M4l2BBJXuIDTXPNfgtfubJ/TTU4Tv0JLcygDeB93r4XxhCkBztYY5sPU9RvPrglg4npz4nNgg/zpfpS4oit9fOSVXBfwT9QUT3Q7D+8M94d4nG0Q4l+SPCg5q6ZHCdj/yPVOycI0k+YHL5dTisZI3jl2EgOJ9171y6nf8a7QBENAjDt/8uc88fqstEu/KMr3Zs3bGnrUk7vLV2+flY24byBPxmN8XY6fXwO6NGU7mCvExRSit9MqEUubQmme/lmWSVmAdNXr5KjULzHV7Uco2BUEsNc+d76yt38lhHrNMToi3SRBo0z3qwP0LvC81XkkHOVBtxeojKv+5gdSG9koR8GJ8mKFLHMa0HRZyMOWQefmgnwzAZqw/ZpdzBKBxBYwPpSlVPSUAY7iVIgO1flAiR3omMJS2Wmgm+zNO5iJJnVzvUMjMwoEE0ND+MMopPsdTZRrpnMPwt+dk2Y1208n9ooFqRuXc/tDwf7KQOZ",
					);
					//Scandit.License.setAppKey(
					//sap.ui.getCore().getModel().oData.ScanditKey,
					//);
					// Scandit.ScanCase.State.STANDBY;
					var settings = new Scandit.ScanSettings();
					settings.setSymbologyEnabled(
						Scandit.Barcode.Symbology.QR,
						true,
					);
					settings.setSymbologyEnabled(
						Scandit.Barcode.Symbology.DATA_MATRIX,
						true,
					);
					settings.setSymbologyEnabled(
						Scandit.Barcode.Symbology.CODE39,
						true,
					);
					settings.setSymbologyEnabled(
						Scandit.Barcode.Symbology.CODE128,
						true,
					);
					picker = new Scandit.BarcodePicker(settings);
					picker
						.getOverlayView()
						.setGuiStyle(Scandit.ScanOverlay.GuiStyle.LASER);

					picker.startScanning();
					picker.setMargins(
						new Scandit.Margins(0, 70, 0, 50),
						new Scandit.Margins(0, 70, 0, 50),
						0,
					);
					if (window.screen.availHeight >= 650) {
						picker.setMargins(
							new Scandit.Margins(0, 70, 0, 90),
							new Scandit.Margins(0, 70, 0, 50),
							0,
						);
					}
					var self = this;
					picker.show(success, null, failure);
					function explode() {
						picker.switchTorchOn(true);
					}
					setTimeout(explode, 300);
					picker.startScanning();
					function success(session) {
						var resultadosEscaneo =
							session.newlyRecognizedCodes[0].data.trim();
						console.log("Código escaneado: " + resultadosEscaneo);

						var isValidCode = /^\d+$/.test(resultadosEscaneo);

						if (isValidCode) {
							sap.ui
								.getCore()
								.getModel()
								.setProperty("/box", resultadosEscaneo);
							sap.ui.core.UIComponent.getRouterFor(
								self,
								).navTo("EscanearUbicacion");
								session.picker.stopScanning();
								session.picker.cancel();
						} else {
							self._mostrarDialogo(resultadosEscaneo);
						}
					}

					function failure(error) {
						console.error("Error al escanear: ", error);
						if (picker) {
							picker.cancel();
						}
					}
				} catch (error) {
					console.error("Error en el escáner: ", error);
					if (picker) {
						picker.cancel();
					}
				}
			},

			_mostrarDialogo: function (codigo) {
				var oResourceBundle = this.getOwnerComponent()
					.getModel("i18n")
					.getResourceBundle();

				var isValidCode = /^\d+$/.test(codigo);

				var title_dialog = isValidCode
					? oResourceBundle.getText("scan_code")
					: oResourceBundle.getText("error");

				var dialogContent = isValidCode
					? oResourceBundle.getText("scan_success") +
						" " +
						codigo +
						" " +
						oResourceBundle.getText("next_scan")
					: oResourceBundle.getText("failed_scan");

				var accept = oResourceBundle.getText(
					"relocate_EscanearUbicacion_Aceptar",
				);

				var that = this;

				var oDialog = new Dialog({
					title: title_dialog,
					type: "Message",
					content: new Text({
						text: dialogContent,
					}),
					beginButton: new Button({
						text: accept,
						press: function () {
							oDialog.close();
							if (isValidCode) {
								sap.ui.core.UIComponent.getRouterFor(
									that,
								).navTo("EscanearUbicacion");
							} else {
								that.scan();
							}
						},
					}),
					afterClose: function () {
						oDialog.destroy();
					},
				});

				oDialog.open();
			},

			_mostrarDialogoManual: function (codigo) {
				var oResourceBundle = this.getOwnerComponent()
					.getModel("i18n")
					.getResourceBundle();

				var isValidCode = /^\d+$/.test(codigo);

				var title_dialog = isValidCode
					? oResourceBundle.getText("code_manual")
					: oResourceBundle.getText("error");

				var dialogContent = isValidCode
					? oResourceBundle.getText("manual_success") +
						" " +
						codigo +
						" " +
						oResourceBundle.getText("next_scan")
					: oResourceBundle.getText("failed_scan");

				var accept = oResourceBundle.getText(
					"relocate_EscanearUbicacion_Aceptar",
				);

				var that = this;

				var oDialog = new Dialog({
					title: title_dialog,
					type: "Message",
					content: new Text({
						text: dialogContent,
					}),
					beginButton: new Button({
						text: accept,
						press: function () {
							oDialog.close();
							if (isValidCode) {
								sap.ui.core.UIComponent.getRouterFor(
									that,
								).navTo("EscanearUbicacion");
							} else {
								that.scan();
							}
						},
					}),
					afterClose: function () {
						oDialog.destroy();
					},
				});

				oDialog.open();
			},
			/**
			 *  gestion del timetiout para las llamadas a odatas. El tiempo de espera se mete como primer parametro y es en milisegundos
			 */
			timeout: function (ms, promise) {
				return new Promise(function (resolve, reject) {
					setTimeout(function () {
						reject(new Error("timeout"));
					}, ms);
					promise.then(resolve, reject);
				});
			},

			/**
			 *  Routing  method
			 */
			action: function (oEvent) {
				var that = this;
				var eventBus = sap.ui.getCore().getEventBus();
				var oModelGlobal = sap.ui.getCore().getModel();

				var selectedButton = oEvent.mParameters.id.substring(
					oEvent.mParameters.id.lastIndexOf("--button") + 2,
					oEvent.mParameters.id.length,
				);

				if (selectedButton === "buttonToIntroducirPeso") {
					eventBus.publish(
						"DetailChannelIntroducirPeso",
						"NavigateEventIntroducirPeso",
						sap.ui.getCore().getModel(),
					);
				} else if (selectedButton === "button0_toHome") {
					oModelGlobal.setProperty("/scanning", false);
					this.button_scanPress();
					oModelGlobal.setProperty("/scanning", false);
				}
				// if(picker){
				// 	picker.cancel();
				// 	picker = 	null;
				// }
				var actionParameters = JSON.parse(
					oEvent.getSource().data("wiring").replace(/'/g, '"'),
				);
				var eventType = oEvent.getId();
				var aTargets = actionParameters[eventType].targets || [];
				aTargets.forEach(function (oTarget) {
					var oControl = that.byId(oTarget.id);
					if (oControl) {
						var oParams = {};
						for (var prop in oTarget.parameters) {
							oParams[prop] = oEvent.getParameter(
								oTarget.parameters[prop],
							);
						}
						oControl[oTarget.action](oParams);
					}
				});
				var oNavigation = actionParameters[eventType].navigation;
				if (oNavigation) {
					var oParams = {};
					(oNavigation.keys || []).forEach(function (prop) {
						oParams[prop.name] = encodeURIComponent(
							JSON.stringify({
								value: oEvent
									.getSource()
									.getBindingContext(oNavigation.model)
									.getProperty(prop.name),
								type: prop.type,
							}),
						);
					});
					if (Object.getOwnPropertyNames(oParams).length !== 0) {
						this.getOwnerComponent()
							.getRouter()
							.navTo(oNavigation.routeName, oParams);
					} else {
						this.getOwnerComponent()
							.getRouter()
							.navTo(oNavigation.routeName);
					}
				}
			},
		});
	},
);