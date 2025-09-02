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

		return Controller.extend("SAT.controller.traslado.EscanearUbicacion", {
			/**
			 * Antes de cargar la vista se llama al metodo scan para que se incie el scaner.
			 */
			onInit: function () {
				this.byId("page").setModel(sap.ui.getCore().getModel());
				this.scan();

				// Get router instance
				var oRouter = this.getOwnerComponent().getRouter();

				// Add route pattern matched handler
				oRouter
					.getRoute("EscanearUbicacion")
					.attachPatternMatched(this.onRouteMatched, this);
			},

			// Handler for route matched
			onRouteMatched: function () {
				var oModel = sap.ui.getCore().getModel();

				// Evita reiniciar si ya está escaneando
				if (oModel.getProperty("/scanning")) {
					return;
				}
				// Reset view state
				if (this.byId("Input_of_UMp_Location")) {
					this.byId("Input_of_UMp_Location").setValue("");
				}
				sap.ui.getCore().getModel().setProperty("/location", "");
				oModel.setProperty("/scanning", true);

				this.byId("manualScanBox").setVisible(false);
				this.byId("button_scanditScan").setVisible(false);
				this.byId("button_manualScan").setVisible(true);

				this.scan();
			},

			/**
			 * Resetear input y pantalla después de cada navegación
			 */
			onAfterNavigate: function () {
				if (this.byId("Input_of_UMp_Location")) {
					this.byId("Input_of_UMp_Location").setValue("");
				}
				sap.ui.getCore().getModel().setProperty("/location", "");
				this.scan();
			},
			/**
			 *  Leer el valor del componente input de la pantalla y llama al metodo callOdata
			 */
			scanWithoutSkandit: function (oEvent) {
				var input_UMp = this.byId("Input_of_UMp_Location").getValue();
				sap.ui.getCore().getModel().setProperty("/location", input_UMp);
				this.callOdata();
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
			
					// Detener el escáner
					if (picker) {
						picker.stopScanning();
						picker.cancel();
					}
			
					// Cambiar a modo manual
					this.byId("Input_of_UMp_Location").setEnabled(true);
					this.byId("manualScanBox").setVisible(true);
					this.byId("button_scanditScan").setVisible(true);
					this.byId("button_manualScan").setVisible(false);
				} else {
					oModelGlobal.setProperty("/scanning", true);
			
					// Cambiar a modo escáner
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
				this.byId("Input_of_UMp_Location").setValue(resultadosEscaneo);
				sap.ui
					.getCore()
					.getModel()
					.setProperty("/location", resultadosEscaneo);
				this.callOdata();
			},

			_mostrarDialogo: function (codigoEscaneado) {
				var oResourceBundle = this.getOwnerComponent()
					.getModel("i18n")
					.getResourceBundle();

				var oDialog = new Dialog({
					title: "Código Escaneado",
					type: "Message",
					content: new Text({
						text:
							"La ubicación ha sido escaneada con éxito. Código: " +
							codigoEscaneado,
					}),
					beginButton: new Button({
						text: "Aceptar",
						press: function () {
							oDialog.close();
						},
					}),
					afterClose: function () {
						oDialog.destroy();
					},
				});

				oDialog.open();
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
					oModelGlobal.setProperty(
						"/currentScanditPickerResult",
						resultadosEscaneo,
					);
					that.successCase();
					session.picker.stopScanning();
					session.picker.cancel();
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
			 *  llamar al odata "ZQR002_SRV/ReadWeightSet"
			 */
			callOdata: function () {
				var oModelGlobal = sap.ui.getCore().getModel();

				sap.ui
					.getCore()
					.getModel()
					.setProperty("/busyIndicatorVisible", true);

				//llamada odata
				var pushData = {
					Ump: sap.ui.getCore().getModel().getProperty("/box"),
					Ubicacion: sap.ui
						.getCore()
						.getModel()
						.getProperty("/location"),
					NumeroLog: "",
				};
				console.log("DATA", pushData);
				var header_xcsrf_token;
				var that = this;

				var url = sap.ui.getCore().getModel().oData.Ip;

				that.timeout(5000, fetch(url))
					.then(function (response) {
						var urlSap =
							url +
							"/sap/opu/odata/sap/ZQR004_SRV_02/NewUbicacionSet";
						OData.request(
							{
								requestUri: urlSap,
								method: "GET",
								user: sap.ui.getCore().getModel().oData.SapUser,
								password: sap.ui.getCore().getModel().oData
									.SapPassword,
								headers: {
									"Content-Type": "appication/json",
									Accept: "application/json",
									"X-Requested-With": "XMLHttpRequest",
									DataServiceVersion: "2.0",
									"X-CSRF-Token": "Fetch",
									"sap-client": sap.ui.getCore().getModel()
										.oData.client,
									Authorization: "Basic UVI6YW1wbzIwMjM=",
								},
								withCredentials: true,
							},
							function (data, response) {
								header_xcsrf_token =
									response.headers["x-csrf-token"];

								var request = {
									headers: {
										"Content-Type": "application/json",
										Accept: "application/json",
										"x-csrf-token": header_xcsrf_token,
										"X-Requested-With": "XMLHttpRequest",
									},
									requestUri: urlSap,
									method: "POST",
									data: pushData,
									withCredentials: true,
								};
								OData.request(
									request,
									function (data, oEvent) {
										console.log(
											"Esta es la respuesta: ",
											data,
										);
										sap.ui
											.getCore()
											.getModel()
											.setProperty(
												"/busyIndicatorVisible",
												false,
											);
										var codError = data.NumeroLog;
										if (codError !== "") {
											that.checkError(codError);
										} else {
											var oResourceBundle = that
												.getOwnerComponent()
												.getModel("i18n")
												.getResourceBundle();
											var success =
												oResourceBundle.getText(
													"success",
												);
											var success_relocate =
												oResourceBundle.getText(
													"success_relocate",
												);
											var textStr_ok =
												oResourceBundle.getText(
													"relocate_EscanearUbicacion_Aceptar",
												);
											var dialog = new Dialog({
												title: success,
												type: "Message",
												content: new Text({
													text: success_relocate,
												}),

												endButton: new Button({
													text: textStr_ok,
													press: function () {
														that.byId(
															"Input_of_UMp_Location",
														).setValue("");
														sap.ui
															.getCore()
															.getModel()
															.setProperty(
																"/location",
																"",
															);
														that.getOwnerComponent()
															.getRouter()
															.navTo(
																"EscanearCaja",
															);
														dialog.close();
													},
												}),
												afterClose: function () {
													dialog.destroy();
												},
											});
											dialog.open();
										}
									},
									function (err) {
										sap.ui
											.getCore()
											.getModel()
											.setProperty(
												"/busyIndicatorVisible",
												false,
											);
									},
								);
							},
							function (err) {
								sap.ui
									.getCore()
									.getModel()
									.setProperty(
										"/busyIndicatorVisible",
										false,
									);
							},
						);
					})
					.catch((err) => {
						console.log("error: ", err);
						var oResourceBundle = that
							.getOwnerComponent()
							.getModel("i18n")
							.getResourceBundle();
						var textStr =
							oResourceBundle.getText("satErrorConection");
						sap.m.MessageToast.show(textStr);
						sap.ui
							.getCore()
							.getModel()
							.setProperty("/busyIndicatorVisible", false);
					});
			},
			/**
			 *  si un odata devuelve codError  se consulta con sap (ZCAUTILITIES_SRV/GetLogErrorSet) cúal es el mensaje del error y se muestra por pantalla como po-up
			 */
			checkError: function (codError) {
				var oModelGlobal = sap.ui.getCore().getModel();
				sap.ui
					.getCore()
					.getModel()
					.setProperty("/busyIndicatorVisible", true);

				var stringMostrar = "";
				var pushData = {};
				var header_xcsrf_token;
				var that = this;
				OData.request(
					{
						requestUri:
							oModelGlobal.oData.Ip +
							"/sap/opu/odata/sap/ZCAUTILITIES_SRV/",
						method: "GET",
						user: sap.ui.getCore().getModel().oData.SapUser,
						password: sap.ui.getCore().getModel().oData.SapPassword,
						headers: {
							"X-Requested-With": "XMLHttpRequest",
							"Content-Type": "application/xml; appication/json",
							DataServiceVersion: "2.0",
							"X-CSRF-Token": "Fetch",
							"sap-client": sap.ui.getCore().getModel().oData
								.client,
							"sap-language": sap.ui
								.getCore()
								.getConfiguration()
								.getLanguage(),
						},
					},
					function (data, response) {
						header_xcsrf_token = response.headers["x-csrf-token"];

						var oHeaders = {
							"x-csrf-token": header_xcsrf_token,
							Accept: "application/json",
						};

						var request = {
							headers: {
								"X-Requested-With": "XMLHttpRequest",
								Accept: "application/json",
								"Content-Type": "application/json",
								DataServiceVersion: "2.0",
								"sap-client": sap.ui.getCore().getModel().oData
									.client,
								"sap-language": sap.ui
									.getCore()
									.getConfiguration()
									.getLanguage(),
							},
							requestUri:
								oModelGlobal.oData.Ip +
								"/sap/opu/odata/sap/ZCAUTILITIES_SRV/GetLogErrorSet?$filter=LogNumber  eq '" +
								codError +
								"'",
							method: "Get",

							data: pushData,
						};
						var oResourceBundle = that
							.getOwnerComponent()
							.getModel("i18n")
							.getResourceBundle();
						var textStr = oResourceBundle.getText(
							"sat_Datos_Componente_usuarioCorrecto",
						);
						var textStr_ok = oResourceBundle.getText(
							"sat_EscanearAnnadirComponenteToCaja_aceptar",
						);
						var textStr_cancel = oResourceBundle.getText(
							"sat_cerrarCaja_popupCancelText",
						);
						OData.request(
							request,
							function (data, oEvent) {
								sap.ui
									.getCore()
									.getModel()
									.setProperty(
										"/busyIndicatorVisible",
										false,
									);

								var codError = data.NumeroLog;
								if (data.results[0] !== undefined) {
									stringMostrar = data.results[0].Mensaje;
								} else if (codError === "") {
									stringMostrar = textStr;
								}
								var dialog = new Dialog({
									title: "Error",
									type: "Message",
									content: new Text({
										text: stringMostrar,
									}),

									endButton: new Button({
										text: textStr_ok,
										press: function () {
											if (
												sap.ui
													.getCore()
													.getModel()
													.getProperty("/scanning")
											) {
												that.byId(
													"button_nav_back",
												).fireEvent("press");
											}
											that.byId(
												"Input_of_UMp_Location",
											).setValue("");
											sap.ui
												.getCore()
												.getModel()
												.setProperty("/location", "");
											dialog.close();
										},
									}),
									afterClose: function () {
										dialog.destroy();
									},
								});
								dialog.open();
							},
							function (err) {
								sap.ui
									.getCore()
									.getModel()
									.setProperty(
										"/busyIndicatorVisible",
										false,
									);
							},
						);
					},
					function (err) {
						sap.ui
							.getCore()
							.getModel()
							.setProperty("/busyIndicatorVisible", false);
					},
				);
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
					this.byId("Input_of_UMp_Location").setValue("");
					sap.ui.getCore().getModel().setProperty("/location", "");
				} else if (selectedButton === "button_nav_back") {
					oModelGlobal.setProperty("/scanning", true);
					this.button_scanPress();
					oModelGlobal.setProperty("/scanning", true);
					this.byId("Input_of_UMp_Location").setValue("");
					sap.ui.getCore().getModel().setProperty("/location", "");
				}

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