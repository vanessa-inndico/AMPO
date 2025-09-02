sap.ui.define(
	[
		"sap/ui/core/mvc/Controller",
		"sap/ui/model/json/JSONModel",
		"sap/ui/core/Fragment",
		"sap/ui/model/odata/v2/ODataModel",
		"sap/ui/Device",
		"sap/m/Button",
		"sap/m/Dialog",
		"sap/m/Text",
		"sap/viz/ui5/api/env/Format",
		"sap/m/Input",
		"sap/m/Label",
		"sap/m/MessageToast",
		"sap/m/TextArea",
	],
	function (
		Controller,
		JSONModel,
		Fragment,
		ODataModel,
		Device,
		Button,
		Dialog,
		Text,
		Format,
		Input,
		Label,
		MessageToast,
		TextArea,
	) {
		"use strict";
		return Controller.extend("SAT.controller.AjustesGlobal", {
			/**
			 * Called when a controller is instantiated and its View controls (if available) are already created.
			 * Can be used to modify the View before it is displayed, to bind event handlers and do other one-time initialization.
			 * @memberOf qrampo_final.view.Ajustes
			 */
			onInit: function () {
				console.log('PANTALLA AJUSTES HOME ACTIVADA');
				var oModel = new sap.ui.model.json.JSONModel(
					"localService/ajustes.json",
				);
				this.getView().byId("SelectIdiomas").setModel(oModel);
				this.getView().byId("SelectEnviroment").setModel(oModel);
			},

			onBeforeRendering: function () {
				var eventBus = sap.ui.getCore().getEventBus();

				// 1. ChannelName, 2. EventName, 3. Function to be executed, 4. Listener
				eventBus.subscribe(
					"canalAjustes",
					"navegarAjustes",
					this.onDataReceived,
					this,
				);

				this.onDataReceived(
					"canalAjustes",
					"navegarAjustes",
					sap.ui.getCore().getModel(),
				);
			},

			onSelectChange: function (oEvent) {
				var selectedEnviroment =
					this.byId("SelectEnviroment").mProperties.selectedKey;
				if (selectedEnviroment === "DES") {
					sap.ui
						.getCore()
						.getModel()
						.setProperty("/Ip", "http://10.215.247.50:8000");
					//10.10.2024. Modificamos la Ip que apunta a Sharepoint en calidad
					//sap.ui.getCore().getModel().setProperty("/IpSharepoint", "http://10.1.0.154:9998");
					sap.ui
						.getCore()
						.getModel()
						.setProperty("/IpSharepoint", "http://10.1.0.224:9998");
					sap.ui.getCore().getModel().setProperty("/client", 100);
				} else if (selectedEnviroment === "QAS-100") {
					sap.ui
						.getCore()
						.getModel()
						.setProperty(
							"/Ip",
							 "http://10.215.247.60:8000"/* "https://dev2.foo.com"*/,
						);
					//10.10.2024. Modificamos la Ip que apunta a Sharepoint en calidad
					//sap.ui.getCore().getModel().setProperty("/IpSharepoint", "http://10.1.0.154:9998");
					sap.ui
						.getCore()
						.getModel()
						.setProperty("/IpSharepoint", "http://10.1.0.224:9998");
					sap.ui.getCore().getModel().setProperty("/client", 100);
					// }else if(selectedEnviroment ==="QAS-200"){
					// 	sap.ui.getCore().getModel().setProperty("/Ip", "http://10.215.247.60:8000");
					// 	sap.ui.getCore().getModel().setProperty("/IpSharepoint", "http://10.1.0.154:9998");
					// 	sap.ui.getCore().getModel().setProperty("/client", 200 );
				} else if (selectedEnviroment === "PRD") {
					sap.ui
						.getCore()
						.getModel()
						.setProperty("/Ip", "http://10.215.247.70:8000");
					sap.ui
						.getCore()
						.getModel()
						.setProperty("/IpSharepoint", "http://10.1.0.96:9998");
					sap.ui.getCore().getModel().setProperty("/client", 100);
				}
			},

			timeout: function (ms, promise) {
				return new Promise(function (resolve, reject) {
					setTimeout(function () {
						reject(new Error("timeout"));
					}, ms);
					promise.then(resolve, reject);
				});
			},

			updateOmodelGlobal: function (oEvent) {
				var oModelGlobal = sap.ui.getCore().getModel();

				var input_user_number =
					this.byId("input_user_number").getValue();
				var that = this;

				if (input_user_number !== "") {
					sap.ui
						.getCore()
						.getModel()
						.setProperty("/busyIndicatorVisible", true);
					//sap.m.MessageToast.show("Debes introducir un número de socio para seguir.");

					var selectedEnviroment =
						this.byId("SelectEnviroment").mProperties.selectedKey;
					if (selectedEnviroment === "DES") {
						sap.ui
							.getCore()
							.getModel()
							.setProperty("/Ip", "http://10.215.247.50:8000");
						//10.10.2024. Modificamos la Ip que apunta a Sharepoint en calidad
						//sap.ui.getCore().getModel().setProperty("/IpSharepoint", "http://10.1.0.154:9998");
						sap.ui
							.getCore()
							.getModel()
							.setProperty(
								"/IpSharepoint",
								"http://10.1.0.224:9998",
							);
						sap.ui.getCore().getModel().setProperty("/client", 100);
					} else if (selectedEnviroment === "QAS-100") {
						sap.ui
							.getCore()
							.getModel()
							.setProperty(
								"/Ip",
								"http://10.215.247.60:8000" /* "https://dev2.foo.com" */,
							);
						//10.10.2024. Modificamos la Ip que apunta a Sharepoint en calidad
						//sap.ui.getCore().getModel().setProperty("/IpSharepoint", "http://10.1.0.154:9998");
						sap.ui
							.getCore()
							.getModel()
							.setProperty(
								"/IpSharepoint",
								"http://10.1.0.224:9998",
							);
						sap.ui.getCore().getModel().setProperty("/client", 100);
						// }else if(selectedEnviroment ==="QAS-200"){
						// 	sap.ui.getCore().getModel().setProperty("/Ip", "http://10.215.247.60:8000");
						// 	sap.ui.getCore().getModel().setProperty("/IpSharepoint", "http://10.1.0.154:9998");
						// 	sap.ui.getCore().getModel().setProperty("/client", 200 );
					} else if (selectedEnviroment === "PRD") {
						sap.ui
							.getCore()
							.getModel()
							.setProperty("/Ip", "http://10.215.247.70:8000");
						sap.ui
							.getCore()
							.getModel()
							.setProperty(
								"/IpSharepoint",
								"http://10.1.0.96:9998",
							);
						sap.ui.getCore().getModel().setProperty("/client", 100);
					}

					var pushData = {};
					var header_xcsrf_token;

					var url = sap.ui.getCore().getModel().oData.Ip;

					this.timeout(5000, fetch(url))
						.then(function (response) {
							// process response
							//}).catch(function(error) {
							// might be a timeout error
							//})

							//this.comprobarConexion(url, 0, 1000).then( image => {
							var oResourceBundle = that
								.getView()
								.getModel("i18n")
								.getResourceBundle();
							// var textStr= oResourceBundle.getText("sharepointErrorConection");
							// sap.m.MessageToast.show(textStr);
							//inicio llamada oData
							OData.request(
								{
									requestUri:
										sap.ui.getCore().getModel().oData.Ip +
										"/sap/opu/odata/sap/ZQR002_SRV/",
									method: "GET",
									user: sap.ui.getCore().getModel().oData
										.SapUser,
									password: sap.ui.getCore().getModel().oData
										.SapPassword,
									headers: {
										"X-Requested-With": "XMLHttpRequest",
										"Content-Type":
											"application/xml; appication/json",
										DataServiceVersion: "2.0",
										"X-CSRF-Token": "Fetch",
										"sap-client": sap.ui
											.getCore()
											.getModel().oData.client,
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
											"X-Requested-With":
												"XMLHttpRequest",
											Accept: "application/json",
											"Content-Type": "application/json",
											DataServiceVersion: "2.0",
											"sap-client": sap.ui
												.getCore()
												.getModel().oData.client,
										},
										requestUri:
											sap.ui.getCore().getModel().oData
												.Ip +
											"/sap/opu/odata/sap/ZQR002_SRV/QrIdUserSet?$filter=Usuario eq '" +
											input_user_number +
											"'",
										method: "GET",

										data: pushData, //JSON.stringify(pushData)
									};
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

											// this.popUpInfoRecibida(oMODELO.oData.modelData.LogNumber);
											var codError =
												data.results[0].LogNumber;
											if (codError !== "") {
												that.checkError(codError);
											} else {
												// var oModelGlobal = sap.ui.getCore()
												// 	.getModel();
												// oModelGlobal.setProperty("/UserId", input_user_number);
												sap.ui
													.getCore()
													.getModel()
													.setProperty(
														"/UserId",
														input_user_number,
													);

												// var dialog = new Dialog({
												// 	title: "Error",
												// 	type: "Message",
												// 	content: new Text({
												// 		text: "Usuario correcto, se guardarán los cambios con el nº socio" + input_user_number
												// 	}),
												//
												// 	endButton: new Button({
												// 		text: "Ok",
												// 		press: function() {
												// 			dialog.close();
												//

												var selectedLanguage =
													that.byId("SelectIdiomas")
														.mProperties
														.selectedKey;
												if (selectedLanguage === "ES") {
													sap.ui
														.getCore()
														.getModel()
														.setProperty(
															"/Language",
															selectedLanguage,
														);
												} else if (
													selectedLanguage === "EN"
												) {
													sap.ui
														.getCore()
														.getModel()
														.setProperty(
															"/Language",
															selectedLanguage,
														);
												}

												var selectedApp = sap.ui
													.getCore()
													.getModel().oData.App;

												if (selectedApp === 0) {
													that.byId(
														"button_produccion_triki",
													).fireEvent("press");
												} else if (selectedApp === 1) {
													that.byId(
														"button_Sat_triki",
													).fireEvent("press");
												} else if (selectedApp === 2) {
													that.byId(
														"button_Expediciones_triki",
													).fireEvent("press");
												} else if (selectedApp === 3) {
													that.byId(
														"button_BoxRelo_triki",
													).fireEvent("press");
												}
												//that.getView().byId("okAjustes").fireEvent("press");
												// }
												// 	}),
												// 	afterClose: function() {
												// 		dialog.destroy();
												// 	}
												// });
												// dialog.open();

												//sap.m.MessageToast.show();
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
							console.log("error: ", err);
							var oResourceBundle = that
								.getView()
								.getModel("i18n")
								.getResourceBundle();
							var textStr = oResourceBundle.getText(
								"sharepointErrorConection",
							);
							sap.m.MessageToast.show(textStr);
							sap.ui
								.getCore()
								.getModel()
								.setProperty("/busyIndicatorVisible", false);
						});
					//fin llamada oData
				} else {
					var oResourceBundle = that
						.getView()
						.getModel("i18n")
						.getResourceBundle();
					var textStr = oResourceBundle.getText(
						"sat_AjustesSat_usuariIncorrecto",
					);
					var dialog = new Dialog({
						title: "Error",
						type: "Message",
						content: new Text({
							text: textStr,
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
				}
			},
			/**
			 *  Change lenguage
			 */
			lenguageChange: function (oEve) {
				var selectedLengauge = this.getView()
					.byId("SelectIdiomas")
					.getSelectedKey();
				sap.ui
					.getCore()
					.getModel()
					.setProperty("/Language", selectedLengauge);
				sap.ui
					.getCore()
					.getConfiguration()
					.setLanguage(selectedLengauge);
			},

			onDataReceived: function (channel, event, data) {
				var oModel = sap.ui.getCore().getModel();
				oModel.setData(data.oData);
				this.byId("page").setModel(sap.ui.getCore().getModel());

				this.getView()
					.byId("SelectIdiomas")
					.setSelectedKey(
						sap.ui.getCore().getModel().getProperty("/Language"),
					);
			},

			/**
			 *@memberOf qrampo_final.controller.Ajustes
			 */
			action: function (oEvent) {
				var that = this;

				var eventBus = sap.ui.getCore().getEventBus();
				var selectedButton = oEvent.mParameters.id.substring(
					oEvent.mParameters.id.lastIndexOf("--button") + 2,
					oEvent.mParameters.id.length,
				);
				console.log("EVENTO SECUNDARIO: ", selectedButton);
				if (selectedButton === "button_produccion_triki") {
					sap.ui
						.getCore()
						.setModel(sap.ui.getCore().getModel(), "usuario");

					eventBus.publish(
						"vueltaDeAjustes",
						"volverDesdeAjustes",
						sap.ui.getCore().getModel(),
					);
				} else if (selectedButton === "button_Sat_triki") {
					eventBus.publish(
						"MainDetailChannelSat",
						"onNavigateEventSat",
						sap.ui.getCore().getModel(),
					);
				} else if (selectedButton === "button_Expediciones_triki") {
					eventBus.publish(
						"DetailChannelExpediciones",
						"NavigateEventExpediciones",
						sap.ui.getCore().getModel(),
					);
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

			//queda pensiente recoger el usuario. Si por defecto es el 7 no hacemos nada.
			//Habrá que inicializar en el modelo usuario con la varible "7", pero si el tío cambia el valor en Ajustes se modifica esta propiedad.
			//TOD
			callOdata: function (oEve) {
				var that = this;

				var oModelGlobal = sap.ui.getCore().getModel();

				var input_user_number =
					this.byId("input_user_number").getValue();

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
						var oResourceBundle = that
							.getView()
							.getModel("i18n")
							.getResourceBundle();
						var textStr = oResourceBundle.getText(
							"sharepointErrorConection",
						);
						var settings_correct_user = oResourceBundle.getText(
							"settings_correct_user",
						);
						//sap.m.MessageToast.show(textStr);
						//inicio llamada oData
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
										input_user_number +
										"'",
									method: "Get",

									data: pushData, //JSON.stringify(pushData)
								};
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

										// this.popUpInfoRecibida(oMODELO.oData.modelData.LogNumber);
										var codError =
											data.results[0].LogNumber;
										if (codError !== "") {
											that.checkError(codError);
										} else {
											// var oModelGlobal = sap.ui.getCore()
											// 	.getModel();
											// oModelGlobal.setProperty("/UserId", input_user_number);
											sap.ui
												.getCore()
												.getModel()
												.setProperty(
													"/UserId",
													input_user_number,
												);

											sap.m.MessageToast.show(
												settings_correct_user +
													": " +
													input_user_number,
											);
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
						console.log("error: ", err);
						var oResourceBundle = that
							.getView()
							.getModel("i18n")
							.getResourceBundle();
						var textStr = oResourceBundle.getText(
							"sharepointErrorConection",
						);
						sap.m.MessageToast.show(textStr);
						sap.ui
							.getCore()
							.getModel()
							.setProperty("/busyIndicatorVisible", false);
					});
				//FIN llamada oData
			},
			checkError: function (codError) {
				var oModelGlobal = sap.ui.getCore().getModel();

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
						var oResourceBundle = that
							.getView()
							.getModel("i18n")
							.getResourceBundle();
						var textStr = oResourceBundle.getText(
							"sharepointErrorConection",
						);
						sap.m.MessageToast.show(textStr); //inicio llamada oData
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
							.getView()
							.getModel("i18n")
							.getResourceBundle();
						var textStr = oResourceBundle.getText(
							"sharepointErrorConection",
						);
						sap.m.MessageToast.show(textStr);
						sap.ui
							.getCore()
							.getModel()
							.setProperty("/busyIndicatorVisible", false);
					});
				//FIN llamada oData
			},
		});
	},
);
