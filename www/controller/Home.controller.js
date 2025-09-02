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
		TextArea,
		global,
		MessageBox,
		SimpleType,
		ValidateException,
	) {
		"use strict";
		return Controller.extend("SAT.controller.sat.View1", {
			onInit: function () {
				this.initModel();
				this.getView().setModel(sap.ui.getCore().getModel());
			},
			onBeforeRendering: function () {
				var eventBus = sap.ui.getCore().getEventBus();

				// 1. ChannelName, 2. EventName, 3. Function to be executed, 4. Listener
				//eventBus.subscribe("MainDetailChannelEscanearRecepcion", "onNavigateEventEscanearRecepcion", this.scan, this);
				eventBus.subscribe(
					"MainDetailChannelHome",
					"onNavigateEventHome",
					this.initModel,
					this,
				);

				//uncomment
				//uncomment
			},
			initModel: function () {
				this.byId("page").setModel(sap.ui.getCore().getModel());

				var oModelGlobal = new JSONModel({
					// Ip:"http://10.215.247.21:8000", -->DES
					//Cambio Jaime 07/01/2019, por default que se conecte a DES.
					busyIndicatorVisible: false,
					button_camera_enabled: true,
					//Para cambiar de entorno toda la app, cambiar la ip aqui
					// Ip:"http://10.215.247.60:8000", //-->QAS. N os han pedido por defecto el 21/11/2021 que apunte a QAS100
					Ip: "http://10.215.247.70:8000", //-->PROD. Por si se quiere cambiar de cara al arranque de AMPO
					// IpSharepoint: "http://10.1.0.154:9998", //--> 	QSA
					// IpSharepoint: "http://10.1.0.96:9998", //--> 	PRD. Por si se quiere cambiar de cara al arranque de AMPO
					IpSharepoint: "http://10.1.0.201:9998", //--> 	nuevo PRD. Cambio el 17/03/2023
					Language: sap.ui.getCore().getConfiguration().getLanguage(),
					UserId: "",
					SapUser: "QR",
					SapPassword: "ampo2023",
					App: 0,
					client: 100,
				});
				sap.ui.getCore().setModel(oModelGlobal);
				//sap.ui.getCore().getConfiguration().setLanguage(sap.ui.getCore().getModel().getProperty("/Language"));
			},

			onExitApplication: function (oEevent) {
				var oResourceBundle = this.getOwnerComponent()
					.getModel("i18n")
					.getResourceBundle();

				var dialogTitle = oResourceBundle.getText(
					"exit_app_dialog_title",
				);
				var textoCerrarApp = oResourceBundle.getText(
					"exit_app_dialog_text",
				);
				var buttonAcceptText = oResourceBundle.getText("label_accept");
				var buttonCancelText = oResourceBundle.getText("label_cancel");

				var dialog = new Dialog({
					title: dialogTitle,

					type: "Message",
					content: new Text({
						text: "¿" + textoCerrarApp + "?",
					}),
					beginButton: new Button({
						text: buttonAcceptText,
						enabled: true,

						press: function () {
							dialog.close();
							navigator.app.exitApp();
						},
					}),
					endButton: new Button({
						text: buttonCancelText,
						enabled: true,
						press: function () {
							dialog.close();
						},
					}),
					afterClose: function () {
						dialog.destroy();
					},
				});
				dialog.open();
			},

			logIn: function (oEvent) {
				// app diff

				var app;
				var selectedButton = oEvent.mParameters.id.substring(
					oEvent.mParameters.id.lastIndexOf("--button") + 2,
					oEvent.mParameters.id.length,
				);
				if (selectedButton === "button_produccion") {
					app = 0;
				} else if (selectedButton === "button_Sat") {
					app = 1;
				} else if (selectedButton === "button_Expediciones") {
					app = 2;
				} else if (selectedButton === "button_Box_Relocate") {
					app = 3;
				}

				sap.ui.getCore().getModel().setProperty("/App", app);

				var oResourceBundle = this.getOwnerComponent()
					.getModel("i18n")
					.getResourceBundle();

				var dialogTitle = oResourceBundle.getText(
					"identification_dialog_title",
				);
				var dialogTextUser =
					oResourceBundle.getText("identification_dialog_usuario") +
					":";
				var dialogTextPlaceHolder = oResourceBundle.getText(
					"identification_dialog_placeholder_usuario",
				);
				var buttonAcceptText = oResourceBundle.getText("label_accept");
				var buttonCancelText = oResourceBundle.getText("label_cancel");

				var that = this;
				var userID = "";
				var dialog = new Dialog({
					title: dialogTitle,
					busy: "{= ${/busyIndicatorVisible}}",
					type: "Message",
					content: [
						new Label({
							text: dialogTextUser,
							labelFor: "submitDialogTextarea",
						}),
						new TextArea("submitDialogTextarea", {
							value: "",
							width: "95%",
							placeholder: dialogTextPlaceHolder,
							liveChange: function (oEvent) {
								var sText = oEvent.getParameter("value");
								userID = sText;
								var parent = oEvent.getSource().getParent();
								parent
									.getBeginButton()
									.setEnabled(sText.length > 0);
							},
						}),
					],
					beginButton: new Button({
						text: buttonAcceptText,
						enabled: false,

						press: function () {
							if (userID === "root") {
								dialog.close();
								that.rootChecker(userID, app);
							} else {
								that.idChecker(userID, app);

								dialog.close();
							}
						},
					}),
					endButton: new Button({
						text: buttonCancelText,
						press: function () {
							dialog.close();
						},
					}),
					afterClose: function () {
						dialog.destroy();
					},
				});
				dialog.open();
			},

			rootChecker: function (userID, app) {
				var oResourceBundle = this.getOwnerComponent()
					.getModel("i18n")
					.getResourceBundle();

				var rootDialogTitle = oResourceBundle.getText("root_title");
				var rootDialogPassword =
					oResourceBundle.getText("root_password");
				var rootDialogWrongPassword = oResourceBundle.getText(
					"root_wrong_password",
				);
				var buttonAcceptsText = oResourceBundle.getText("label_accept");

				var that = this;
				var password;
				var dialog = new Dialog({
					title: "root",
					busy: "{= ${/busyIndicatorVisible}}",
					type: "Message",
					content: [
						new Label({
							text: rootDialogTitle + ":",
							labelFor: "submitDialogTextarea2",
						}),
						new TextArea("submitDialogTextarea2", {
							value: "",
							width: "95%",
							placeholder: rootDialogPassword,
							liveChange: function (oEvent) {
								var sText = oEvent.getParameter("value");
								password = sText;
								var parent = oEvent.getSource().getParent();
								parent
									.getEndButton()
									.setEnabled(sText.length > 0);
							},
						}),
					],
					endButton: new Button({
						text: buttonAcceptsText,
						enabled: false,
						press: function () {
							sap.ui
								.getCore()
								.getModel()
								.setProperty("/busyIndicatorVisible", true);
							if (password === "Id0mid0m1") {
								that.byId(
									"button_AjustesGlobal_triki",
								).fireEvent("press");
								dialog.close();
							} else {
								sap.m.MessageToast.show(
									rootDialogWrongPassword,
								);
								sap.ui
									.getCore()
									.getModel()
									.setProperty(
										"/busyIndicatorVisible",
										false,
									);
								that.rootChecker();
							}
						},
					}),
					afterClose: function () {
						dialog.destroy();
					},
				});
				dialog.open();
			},

			//Jaime pruebas, el tema es ver si conseguimos conexión antes de llamar al oData,
			//Podemos ponerle un timeout, ejemplo 5 segundos y soltar el mensaje?
			//Si llamo a una página nos found (404) no debería tardar porque es el server el que sabe que ahí no hay nada.

			timeout: function (ms, promise) {
				return new Promise(function (resolve, reject) {
					setTimeout(function () {
						reject(new Error("timeout"));
					}, ms);
					promise.then(resolve, reject);
				});
			},

			idChecker: function (userID, app) {
				var oResourceBundle = this.getOwnerComponent()
					.getModel("i18n")
					.getResourceBundle();

				var errorServer = oResourceBundle.getText(
					"error_connection_server",
				);

				var oModelGlobal = sap.ui.getCore().getModel();
				sap.ui
					.getCore()
					.getModel()
					.setProperty("/busyIndicatorVisible", true);
				//llamada odata
				var pushData = {};
				var header_xcsrf_token;
				var that = this;
				sap.ui
					.getCore()
					.getModel()
					.setProperty("/busyIndicatorVisible", true);

				var url = sap.ui.getCore().getModel().oData.Ip;

				this.timeout(5000, fetch(url))
					.then(function (response) {
						// process response
						//}).catch(function(error) {
						// might be a timeout error
						//})

						//this.comprobarConexion(url, 0, 1000).then( image => {
						console.log("Conexión con server SAP establecida.");
						OData.request(
							{
								requestUri:
									oModelGlobal.oData.Ip +
									"/sap/opu/odata/sap/ZQR002_SRV/",
								method: "GET",
								user: sap.ui.getCore().getModel().oData.SapUser,
								password: sap.ui.getCore().getModel().oData
									.SapPassword,
								headers: {
									"X-Requested-With": "XMLHttpRequest",
									"Content-Type":
										"application/xml; appication/json",
									DataServiceVersion: "2.0",
									"X-CSRF-Token": "Fetch",
									"sap-client": sap.ui.getCore().getModel()
										.oData.client,
								},
							},
							function (data, response) {
								header_xcsrf_token =
									response.headers["x-csrf-token"];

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
										"sap-client": sap.ui
											.getCore()
											.getModel().oData.client,
									},
									requestUri:
										oModelGlobal.oData.Ip +
										"/sap/opu/odata/sap/ZQR002_SRV/QrIdUserSet?$filter=Usuario eq '" +
										userID +
										"'",
									method: "Get",
									data: pushData, //JSON.stringify(pushData)
								};
								OData.request(
									request,
									function (data, oEvent) {
										//Success Callback
										sap.ui
											.getCore()
											.getModel()
											.setProperty(
												"/busyIndicatorVisible",
												false,
											);

										var codError =
											data.results[0].LogNumber;
										if (codError !== "") {
											that.checkError(codError);
										} else {
											sap.ui
												.getCore()
												.getModel()
												.setProperty("/UserId", userID);
											if (app === 0) {
												that.byId(
													"button_produccion_triki",
												).fireEvent("press");
											} else if (app === 1) {
												that.byId(
													"button_Sat_triki",
												).fireEvent("press");
											} else if (app === 2) {
												that.byId(
													"button_Expediciones_triki",
												).fireEvent("press");
											} else if (app === 3) {
												// TODO: Test
												that.byId(
													"button_BoxRelo_triki",
												).fireEvent("press");
											}
										}
									},
									function (err) {
										//Error Callback:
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
								//Error Callback:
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
						console.log("error");
						sap.m.MessageToast.show(errorServer);
						sap.ui
							.getCore()
							.getModel()
							.setProperty("/busyIndicatorVisible", false);
					});

				//fin llamada odata
			},

			checkError: function (codError) {
				var oModelGlobal = sap.ui.getCore().getModel();

				var oResourceBundle = this.getOwnerComponent()
					.getModel("i18n")
					.getResourceBundle();

				var errorServer = oResourceBundle.getText(
					"error_connection_server",
				);

				var stringMostrar = "";
				var pushData = {};
				var header_xcsrf_token;
				var that = this;
				sap.ui
					.getCore()
					.getModel()
					.setProperty("/busyIndicatorVisible", true);

				var url = sap.ui.getCore().getModel().oData.Ip;

				this.timeout(5000, fetch(url))
					.then(function (response) {
						// process response
						//}).catch(function(error) {
						// might be a timeout error
						//})

						//this.comprobarConexion(url, 0, 1000).then( image => {
						console.log("Conexión con server SAP establecida.");

						OData.request(
							{
								requestUri:
									oModelGlobal.oData.Ip +
									"/sap/opu/odata/sap/ZCAUTILITIES_SRV/",
								method: "GET",
								user: sap.ui.getCore().getModel().oData.SapUser,
								password: sap.ui.getCore().getModel().oData
									.SapPassword,
								headers: {
									"X-Requested-With": "XMLHttpRequest",
									"Content-Type":
										"application/xml; appication/json",
									DataServiceVersion: "2.0",
									"X-CSRF-Token": "Fetch",
									"sap-client": sap.ui.getCore().getModel()
										.oData.client,
								},
							},
							function (data, response) {
								header_xcsrf_token =
									response.headers["x-csrf-token"];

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
										"sap-language": sap.ui
											.getCore()
											.getConfiguration()
											.getLanguage(),
										"sap-client": sap.ui
											.getCore()
											.getModel().oData.client,
									},
									requestUri:
										oModelGlobal.oData.Ip +
										"/sap/opu/odata/sap/ZCAUTILITIES_SRV/GetLogErrorSet?$filter=LogNumber  eq '" +
										codError +
										"'",
									method: "Get",

									data: pushData, //JSON.stringify(pushData)
								};
								OData.request(
									request,
									function (data, oEvent) {
										//Success Callback
										sap.ui
											.getCore()
											.getModel()
											.setProperty(
												"/busyIndicatorVisible",
												false,
											);

										var codError =
											data.results[0].LogNumber;
										if (data.results[0] !== undefined) {
											stringMostrar =
												data.results[0].Mensaje;
										}
										var dialog = new Dialog({
											title: "Error",
											type: "Message",
											content: new Text({
												text: stringMostrar,
											}),

											endButton: new Button({
												text: "Ok",
												press: function () {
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
										//Error Callback:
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
								//Error Callback:
								oModelGlobal.setProperty(
									"/busyIndicatorVisible",
									false,
								);
							},
						);
					})
					.catch((err) => {
						console.log("error");
						sap.m.MessageToast.show(errorServer);
						sap.ui
							.getCore()
							.getModel()
							.setProperty("/busyIndicatorVisible", false);
					});
			},
			/**
			 *@memberOf SAT.controller.View1
			 */
			action: function (oEvent) {
				var that = this;

				sap.ui
					.getCore()
					.getModel()
					.setProperty("/busyIndicatorVisible", false);
				var eventBus = sap.ui.getCore().getEventBus();
				var selectedButton = oEvent.mParameters.id.substring(
					oEvent.mParameters.id.lastIndexOf("--button") + 2,
					oEvent.mParameters.id.length,
				);

				if (selectedButton === "button_produccion_triki") {
					sap.ui.getCore().getModel().setProperty("/App", 0);
					eventBus.publish(
						"MainDetailChannelproduccion",
						"onNavigateEventproduccion",
						sap.ui.getCore().getModel(),
					);
				} else if (selectedButton === "button_Sat_triki") {
					sap.ui.getCore().getModel().setProperty("/App", 1);

					eventBus.publish(
						"MainDetailChannelSat",
						"onNavigateEventSat",
						sap.ui.getCore().getModel(),
					);
				} else if (selectedButton === "button_Expediciones_triki") {
					sap.ui.getCore().getModel().setProperty("/App", 2);
					eventBus.publish(
						"DetailChannelExpediciones",
						"NavigateEventExpediciones",
						sap.ui.getCore().getModel(),
					);
				} else if (selectedButton === "button_AjustesHome") {
					eventBus.publish(
						"canalAjustesHome",
						"navegarAjustesHome",
						sap.ui.getCore().getModel(),
					);
				} else if (selectedButton === "button_AjustesGlobal_triki") {
					eventBus.publish(
						"canalAjustes",
						"navegarAjustes",
						sap.ui.getCore().getModel(),
					);
					//24APP019 Añadir nuevo botón para el translado de cajas
				} else if (selectedButton === "button_BoxRelo_triki") {
					sap.ui.getCore().getModel().setProperty("/App", 3);
					eventBus.publish(
						"canalAjustes",
						"navegarBoxRelocation",
						sap.ui.getCore().getModel(),
					);
				}
				//24APP019 Añadir nuevo botón para el translado de cajas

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
