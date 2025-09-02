sap.ui.define([
	"jquery.sap.global",
	"sap/ui/core/mvc/Controller",
	"sap/m/MessageToast",
	"sap/ui/model/json/JSONModel",
	"sap/ui/model/odata/v2/ODataModel",
	"sap/m/Dialog",
	"sap/m/Text",
	"sap/m/Input",
	"sap/m/Label",
	"sap/m/Button",
	"sap/m/TextArea"
], function (jQuery, Controller, MessageToast, JSONModel, odata, Dialog, Text, Input, Label, Button, TextArea) {
	"use strict";
	var CController = Controller.extend("SAT.controller.sat.nueva_caja", {
		onInit: function () {

			this.byId("page").setModel(sap.ui.getCore().getModel());
			this.onDataReceived();

			// var oModelGlobal = sap.ui.getCore()
			// 	.getModel();
			// this.byId("Caja").setModel(oModelGlobal);
		},

		onBeforeRendering: function () {

			var eventBus = sap.ui.getCore()
				.getEventBus();

			// 1. ChannelName, 2. EventName, 3. Function to be executed, 4. Listener
			eventBus.subscribe("MainDetailChannelNuevaCaja", "onNavigateEventNuevaCaja", this.onDataReceived, this);
			eventBus.subscribe("MainDetailChannelInformacionCaja", "onNavigateEventInformacionCaja", this.checkBackToListaCajas, this);

		},
		//para el caso de que venga a esta view desde la view listado de cajas
		//tiene que volver, al darle al boton back, al listado de cajas
		checkBackToListaCajas: function (channel, event, data) {
			var oModelGlobal = sap.ui.getCore().getModel();
			oModelGlobal.setProperty("/BackToListaCajas", true);
			this.onDataReceived(channel, event, data);

		},



		onDataReceived: function (channel, event, data) {
			//know how many img
			// this.loadDataSharepoint();
			setTimeout(this.loadDataSharepoint(), 0);

			var oModelTemp, aDataTemp = [];
			oModelTemp = new JSONModel({
				Componentes: aDataTemp
			});
			this.byId("Caja").setModel(oModelTemp);
			var oModelGlobal = sap.ui.getCore()
				.getModel();
			var that = this;
			var cajaCompleta = oModelGlobal.getProperty("/CajaCompleta");

			var oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle();
			var componenteStr = oResourceBundle.getText("sat_nueva_caja_Componente");
			var CantidadStr = oResourceBundle.getText("sat_nueva_caja_cantidad");
			var PosicionStr = oResourceBundle.getText("sat_nueva_caja_posicion");
			var PesoStr = oResourceBundle.getText("sat_nueva_caja_peso");
			for (var componenteActual = 0; componenteActual < oModelGlobal.oData.CajaCompleta.Componentes.results.length; componenteActual++) {
				//si la cantidad es entera, lo normale s que lo sea, que lo muestre como entero y como float
				var cantidad = cajaCompleta.Componentes.results[componenteActual].Cantidad;
				if (cantidad % 1 === 0) {
					cantidad = parseInt(cantidad);
				}
				//diferenciar entre caja abierta y cerrada
				var posicion = parseInt(cajaCompleta.Componentes.results[componenteActual].Posicion);


				//check if peso has decimals
				var currentPeso = cajaCompleta.Componentes.results[componenteActual].Peso;
				if (parseFloat(currentPeso) % 1 == 0) {
					currentPeso = parseInt(currentPeso);
				}

				var descripcion = CantidadStr + cantidad + "   |   " + PosicionStr + posicion + "\n" + PesoStr + currentPeso + "Kg";
				cajaCompleta.Componentes.results[componenteActual].descripcion = descripcion;
				var titulo = componenteStr + cajaCompleta.Componentes.results[componenteActual].Componente;
				cajaCompleta.Componentes.results[componenteActual].title = titulo;
			}
			oModelGlobal.setProperty("/CajaCompleta", cajaCompleta);

			//var oModel = new JSONModel(componentes);
			var oModel, aData = oModelGlobal.oData.CajaCompleta.Componentes;
			oModel = new JSONModel({
				Componentes: aData
			});
			this.byId("Caja").setModel(oModel);

			this.byId("pedidoInfo")
				.setText(oModelGlobal.oData.CajaCompleta.Pedido);
			this.byId("kitInfo")
				.setText(oModelGlobal.oData.CajaCompleta.Kit);


			var kitComplet = "No";
			var PedidoComplet = "No";

			if (oModelGlobal.oData.CajaCompleta.KitCompleto === "X" || oModelGlobal.oData.CajaCompleta.KitCompleto === "x") {
				var oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle();
				var siText = oResourceBundle.getText("sat_imageGallery_siText");

				kitComplet = siText;
			}

			if (oModelGlobal.oData.CajaCompleta.PedidoCompleto === "X" || oModelGlobal.oData.CajaCompleta.PedidoCompleto === "x") {
				var oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle();
				var siText = oResourceBundle.getText("sat_imageGallery_siText");
				PedidoComplet = siText;
			}
			this.byId("kitCompletoInfo")
				.setText(kitComplet);
			this.byId("pedidoCompletoInfo")
				.setText(PedidoComplet);
			this.byId("cajaInfo")
				.setText(oModelGlobal.oData.CajaCompleta.UnidadManipulacion);




			if (oModelGlobal.oData.CajaCompleta.Cerrada === "X") {
				oModelGlobal.setProperty("/NuevaCajaCheck", false);
			} else {
				oModelGlobal.setProperty("/NuevaCajaCheck", true);
			}
			//diferenciar entre caja abierta y cerrada
			if (oModelGlobal.oData.NuevaCajaCheck) {
				var oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle();
				var textStrTitulo = oResourceBundle.getText("sat_initial_nuevaCaja");
				var textStrText = oResourceBundle.getText("sat_nueva_caja_abierta");
				this.byId("nuevaCajaPageTitle").setText(textStrTitulo);
				this.byId("button_addComponent").setEnabled(true);
				this.byId("button_CloseBox").setEnabled(true);
				this.byId("button_camera").setEnabled(true);
				this.byId("estadoInfo").setText(textStrText);
			} else if (!oModelGlobal.oData.NuevaCajaCheck || cajaCompleta.Cerrada === "X") {
				var oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle();
				var textStrTitulo = oResourceBundle.getText("label_ver_caja_sat");
				var textStrText = oResourceBundle.getText("sat_nueva_caja_cerrada");
				this.byId("nuevaCajaPageTitle").setText(textStrTitulo);
				this.byId("nuevaCajaPageTitle").setText(textStrTitulo);
				this.byId("button_addComponent").setEnabled(false);
				this.byId("button_CloseBox").setEnabled(false);
				this.byId("button_camera").setEnabled(false);
				this.byId("estadoInfo").setText(textStrText);
			}
		},

		onListItemPress: function (oEvent) {
			var oItem = oEvent.getSource(),
				oList = oItem.getParent();

			var componentNumber = oItem.mProperties.title.split(":")
				.pop();
			var oModelGlobal = sap.ui.getCore()
				.getModel();
			oModelGlobal.setProperty("/ComponenteSeleccioando/ComponenteSeleccioandoCodigoQr", componentNumber);

			this.getSelectedComponentInfo(componentNumber);
		},

		checkImgNum: function (oEvent) {
			var numImg = sap.ui.getCore().getModel().getProperty("/CajaCompleta/numImg");

			if (numImg > 0) {
				this.byId("button_CloseBoxTriki").fireEvent("press");
			} else {
				var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
				var textStr = oResourceBundle.getText("sat_nueva_caja_popup_warningNumImags_text");
				var dialog = new Dialog({
					title: "Error",
					type: "Message",
					content: new Text({
						text: textStr
					}),

					endButton: new Button({
						text: "Ok",
						press: function () {
							dialog.close();
						}
					}),
					afterClose: function () {
						dialog.destroy();
					}
				});
				dialog.open();
			}
		},

		loadDataSharepoint: function () {

			//lo primero es crear en un JSON el diccionario que vamos a enviar a la api, para luego meterlo como Body de la request

			var ump = sap.ui.getCore().getModel().oData.CajaCompleta.UnidadManipulacion;

			var formData = new FormData();

			var diccionarioJSON = {
				"ubicacion":
				{
					"pedidoid": null,
					"biblioteca": "QR"
				},
				"metadatos":
				{
					"QRID": ump, "QRPV": "", "QRPos": "", "QROrdenF": "", "QRTipo": "SAT"
				}
			};

			formData.append('diccionario', JSON.stringify(diccionarioJSON));

			//var diccionarioJson = JSON.stringify(diccionario);

			var urlApiSharepoint = sap.ui.getCore().getModel().oData.IpSharepoint + "/api/sharepoint/GetDoc";

			var callback;

			fetch(urlApiSharepoint, {
				method: "POST", // or 'PUT'
				body: formData // data can be `string` or {object}!

			}).then(res => res.json())
				.catch(error => console.error('Error:', error))
				.then(
					response => this.countImg(response));

		},

		countImg: function (response) {
			var numeroFotos = response.length;
			sap.ui.getCore().getModel().setProperty("/CajaCompleta/numImg", numeroFotos);
			console.log("num fotos en sharepoint  " + numeroFotos.toString());

		},

		timeout: function (ms, promise) {
			return new Promise(function (resolve, reject) {
				setTimeout(function () {
					reject(new Error("timeout"))
				}, ms)
				promise.then(resolve, reject)
			})
		},



		getSelectedComponentInfo: function (componenteQrCod) {
			var oModelGlobal = sap.ui.getCore()
				.getModel();

			//llamada odata
			var pushData = {};
			var header_xcsrf_token;
			var that = this;
			sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);
			that.timeout(sap.ui.getCore().getModel().getProperty("/timeOutSecs"), fetch(sap.ui.getCore().getModel().oData.Ip)).then(function (response) {

				OData.request({
					requestUri: oModelGlobal.oData.Ip + "/sap/opu/odata/sap/ZQR002_SRV/",
					method: "GET",
					user: sap.ui.getCore().getModel().oData.SapUser,
					password: sap.ui.getCore().getModel().oData.SapPassword,
					headers: {
						"X-Requested-With": "XMLHttpRequest",
						"Content-Type": "application/xml; appication/json",
						"DataServiceVersion": "2.0",
						"X-CSRF-Token": "Fetch",
						"sap-client": sap.ui.getCore().getModel().oData.client
					}
				},
					function (data, response) {
						header_xcsrf_token = response.headers['x-csrf-token'];

						var oHeaders = {
							"x-csrf-token": header_xcsrf_token,
							'Accept': 'application/json'
						};

						var request = {
							headers: {
								"X-Requested-With": "XMLHttpRequest",
								"Accept": "application/json",
								"Content-Type": "application/json",
								"DataServiceVersion": "2.0",
								"sap-client": sap.ui.getCore().getModel().oData.client

							},
							requestUri: oModelGlobal.oData.Ip + "/sap/opu/odata/sap/ZQR002_SRV/GetAdditionDataSet?$filter=CodigoQR eq '" + componenteQrCod + "' and Visualizar eq 'X'",
							method: "Get",
							data: pushData //JSON.stringify(pushData)
						};
						OData.request(request,
							function (data, oEvent) { //Success Callback
								sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
								var codError = data.results[0].LogNumber;

								if (codError !== "") {
									that.checkError(codError);
									that.byId("button_nav_back")
										.fireEvent("press");
								} else {
									oModelGlobal.setProperty("/ComponenteSeleccioando/OrdenTransporte", data.results[0].OrdenTransporte);
									oModelGlobal.setProperty("/ComponenteSeleccioando/DocPedido", data.results[0].DocPedido);
									oModelGlobal.setProperty("/ComponenteSeleccioando/CantActual", data.results[0].CantActual);
									oModelGlobal.setProperty("/ComponenteSeleccioando/CantPendiente", data.results[0].CantPendiente);
									oModelGlobal.setProperty("/ComponenteSeleccioando/Ubicacion", data.results[0].Ubicacion);
									oModelGlobal.setProperty("/ComponenteSeleccioando/PosPedido", data.results[0].PosPedido);

									//23ASD017. Añadir campo Shutdown
									if (data.results[0].Shutdown == 'S') {
										oModelGlobal.setProperty("/ComponenteSeleccioando/Shutdown", true);
									} else {
										oModelGlobal.setProperty("/ComponenteSeleccioando/Shutdown", false);
									};

									var eventBus = sap.ui.getCore()
										.getEventBus();
									eventBus.publish("MainDetailChannel2", "onNavigateEvent2", sap.ui.getCore()
										.getModel());
									that.byId("button_trikiToDatosComponente")
										.fireEvent("press");
								}
							},
							function (err) {
								//Error Callback:
								sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
							});
					},
					function (err) {
						//Error Callback:
						sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
					});
				//fin llamada odata
			}).catch(err => {
				console.log('error');
				var oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle();
				var textStr = oResourceBundle.getText("satErrorConection");
				sap.m.MessageToast.show(textStr);
				sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
			});

		},

		desembalarComponente: function (oEvent) {
			var oModelGlobal = sap.ui.getCore().getModel();
			var oItem = oEvent.getSource(),
				oList = oItem.getParent();
			var componentNumber = oItem.mProperties.title.split(": ").pop();
			if (oModelGlobal.oData.NuevaCajaCheck) {

				var oModelGlobal = sap.ui.getCore()
					.getModel();
				var cajaNumber = this.byId("cajaInfo")
					.getText();
				var that = this;
				var oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle();
				var titelStr = oResourceBundle.getText("sat_nueva_caja_popup_eliminarUMP_tittle");
				var textStr = oResourceBundle.getText("sat_nueva_caja_popup_eliminarUMP_text");
				var siText = oResourceBundle.getText("sat_imageGallery_siText");
				var dialog = new Dialog({
					title: titelStr,
					type: "Message",
					content: new Text({
						text: textStr + componentNumber + "?"
					}),
					beginButton: new Button({
						text: siText,
						enabled: true,
						press: function () {
							// eliminar el componente en sap
							//llamada odata
							var pushData = {};
							var header_xcsrf_token;
							sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);
							that.timeout(sap.ui.getCore().getModel().getProperty("/timeOutSecs"), fetch(sap.ui.getCore().getModel().oData.Ip)).then(function (response) {

								OData.request({
									requestUri: oModelGlobal.oData.Ip + "/sap/opu/odata/sap/ZQR002_SRV/",
									method: "GET",
									user: sap.ui.getCore().getModel().oData.SapUser,
									password: sap.ui.getCore().getModel().oData.SapPassword,
									headers: {
										"X-Requested-With": "XMLHttpRequest",
										"Content-Type": "application/xml; appication/json",
										"DataServiceVersion": "2.0",
										"X-CSRF-Token": "Fetch",
										"sap-client": sap.ui.getCore().getModel().oData.client
									}
								},
									function (data, response) {
										header_xcsrf_token = response.headers['x-csrf-token'];

										var oHeaders = {
											"x-csrf-token": header_xcsrf_token,
											'Accept': 'application/json'
										};

										var request = {
											headers: {
												"X-Requested-With": "XMLHttpRequest",
												"Accept": "application/json",
												"Content-Type": "application/json",
												"DataServiceVersion": "2.0",
												"sap-client": sap.ui.getCore().getModel().oData.client

											},
											requestUri: oModelGlobal.oData.Ip + "/sap/opu/odata/sap/ZQR002_SRV/UnpackHuSet?$filter=UnidadManipulacion  eq '" + cajaNumber + "' and CodigoQR eq '" + componentNumber + "'",
											method: "Get",
											data: pushData //JSON.stringify(pushData)
										};
										OData.request(request,
											function (data, oEvent) { //Success Callback
												sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

												var codError = data.results[0].LogNumber;
												var oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle();

												if (codError !== "") {
													that.checkError(codError);
												} else {
													// oList.removeItem(oItem);
													var componenteStr = oResourceBundle.getText("sat_nueva_caja_componente");
													var desembaladocorrectamenteStr = oResourceBundle.getText("sat_nueva_caja_desembaladoCorrectamente");
													MessageToast.show(componenteStr + componentNumber + " " + desembaladocorrectamenteStr);
													that.callOdataObtenerDatosCaja(cajaNumber);
												}
											},
											function (err) {
												//Error Callback:
												sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

											});
									},
									function (err) {
										//Error Callback:
										sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

									});

								//fin llamada odata
								//

							}).catch(err => {
								console.log('error');
								var oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle();
								var textStr = oResourceBundle.getText("satErrorConection");
								sap.m.MessageToast.show(textStr);
								sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
							});

							dialog.close();
						}
					}),
					endButton: new Button({
						text: "No",
						press: function () {
							dialog.close();

						}
					}),
					afterClose: function () {
						dialog.destroy();
					}
				});
				dialog.open();
			} else {
				MessageToast.show("No se puede desembalar el componente " + componentNumber + " porque la caja se encuentra cerrada");
			}
		},

		callOdataObtenerDatosCaja: function (codCaja) {
			var oModelGlobal = sap.ui.getCore()
				.getModel();

			oModelGlobal.setProperty("/NuevaCaja/UnidadManipulacion", codCaja);

			var pushData = {
				"UnidadManipulacion": codCaja,
				"Componentes": [{

				}]
			};
			sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);

			var that = this;
			var header_xcsrf_token;
			that.timeout(sap.ui.getCore().getModel().getProperty("/timeOutSecs"), fetch(sap.ui.getCore().getModel().oData.Ip)).then(function (response) {

				OData.request({
					requestUri: oModelGlobal.oData.Ip + "/sap/opu/odata/sap/ZQR002_SRV/",
					method: "GET",
					user: sap.ui.getCore().getModel().oData.SapUser,
					password: sap.ui.getCore().getModel().oData.SapPassword,
					headers: {
						"X-Requested-With": "XMLHttpRequest",
						"Content-Type": "application/xml; appication/json",
						"DataServiceVersion": "2.0",
						"X-CSRF-Token": "Fetch",
						"sap-client": sap.ui.getCore().getModel().oData.client
					}
				},
					function (data, response) {
						header_xcsrf_token = response.headers['x-csrf-token'];

						var oHeaders = {
							"x-csrf-token": header_xcsrf_token,
							'Accept': 'application/json'
						};

						var request = {
							headers: {
								"X-Requested-With": "XMLHttpRequest",
								"Accept": "application/json",
								"Content-Type": "application/json",
								"DataServiceVersion": "2.0",
								"sap-client": sap.ui.getCore().getModel().oData.client

							},
							requestUri: oModelGlobal.oData.Ip + "/sap/opu/odata/sap/ZQR002_SRV/NewBoxHeaderSet",
							method: "POST",

							data: pushData //JSON.stringify(pushData)
						};
						OData.request(request,
							function (data, oEvent) { //Success Callback
								sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

								var oModelGlobal = sap.ui.getCore().getModel();
								oModelGlobal.setProperty("/CajaCompleta", data);
								that.onDataReceived();
							},
							function (err) {
								//Error Callback:
								sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

							});

					},
					function (err) {
						//Error Callback:
						sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

					});

			}).catch(err => {
				console.log('error');
				var oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle();
				var textStr = oResourceBundle.getText("satErrorConection");
				sap.m.MessageToast.show(textStr);
				sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
			});


		},
		checkError: function (codError) {
			var oModelGlobal = sap.ui.getCore()
				.getModel();

			var stringMostrar = "";
			var pushData = {};
			var header_xcsrf_token;
			var that = this;
			sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);
			that.timeout(sap.ui.getCore().getModel().getProperty("/timeOutSecs"), fetch(sap.ui.getCore().getModel().oData.Ip)).then(function (response) {

				OData.request({
					requestUri: oModelGlobal.oData.Ip + "/sap/opu/odata/sap/ZCAUTILITIES_SRV/",
					method: "GET",
					user: sap.ui.getCore().getModel().oData.SapUser,
					password: sap.ui.getCore().getModel().oData.SapPassword,
					headers: {
						"X-Requested-With": "XMLHttpRequest",
						"Content-Type": "application/xml; appication/json",
						"DataServiceVersion": "2.0",
						"X-CSRF-Token": "Fetch",
						"sap-client": sap.ui.getCore().getModel().oData.client
					}
				},
					function (data, response) {
						header_xcsrf_token = response.headers['x-csrf-token'];

						var oHeaders = {
							"x-csrf-token": header_xcsrf_token,
							'Accept': 'application/json'
						};

						var request = {
							headers: {
								"X-Requested-With": "XMLHttpRequest",
								"Accept": "application/json",
								"Content-Type": "application/json",
								"DataServiceVersion": "2.0",
								"sap-client": sap.ui.getCore().getModel().oData.client

							},
							requestUri: oModelGlobal.oData.Ip + "/sap/opu/odata/sap/ZCAUTILITIES_SRV/GetLogErrorSet?$filter=LogNumber  eq '" + codError + "'",
							method: "Get",

							data: pushData //JSON.stringify(pushData)
						};
						var oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle();
						var textStr = oResourceBundle.getText("sat_Datos_Componente_usuarioCorrecto");
						OData.request(request,
							function (data, oEvent) { //Success Callback
								sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

								var codError = data.results[0].LogNumber;
								if (data.results[0] !== undefined) {
									stringMostrar = data.results[0].Mensaje;
								} else if (codError === "") {
									stringMostrar = textStr;
								}
								var dialog = new Dialog({
									title: "Error",
									type: "Message",
									content: new Text({
										text: stringMostrar
									}),

									endButton: new Button({
										text: "Ok",
										press: function () {
											dialog.close();
										}
									}),
									afterClose: function () {
										dialog.destroy();
									}
								});
								dialog.open();
							},
							function (err) {
								//Error Callback:
								sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

							});
					},
					function (err) {
						//Error Callback:
						sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

					});
			}).catch(err => {
				console.log('error');
				var oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle();
				var textStr = oResourceBundle.getText("satErrorConection");
				sap.m.MessageToast.show(textStr);
				sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
			});

		},



		/**
		 *@memberOf SAT.controller.nueva_caja
		 */
		action: function (oEvent) {
			var that = this;
			var oModelGlobal = sap.ui.getCore().getModel();
			var eventBus = sap.ui.getCore().getEventBus();

			var selectedButton = oEvent.mParameters.id.substring(
				oEvent.mParameters.id.lastIndexOf("--button") + 2,
				oEvent.mParameters.id.length
			);
			if (selectedButton === "button_trikiToDatosComponente") {
				eventBus.publish("MainDetailChannelDatosComponenteNuevaCaja", "onNavigateEventDatosComponenteNuevaCaja", sap.ui.getCore()
					.getModel());
			} else if (selectedButton === "button_addComponent") {
				eventBus.publish("DetailChannelEscanearComponenteToCaja", "NavigateEventEscanearComponenteToCaja", sap.ui.getCore()
					.getModel());
			} else if (selectedButton === "button_CloseBoxTriki") {
				eventBus.publish("DetailChannelCerrarCajaSat", "NavigateEventCerrarCajaSat", sap.ui.getCore().getModel());
			} else if (selectedButton === "button_TrikiToInitial") {
				oModelGlobal.setProperty("/BackToListaCajas", false);
				this.byId("Caja").setModel(null);

			} else if (selectedButton === "button_camera") {
				var eventBus = sap.ui.getCore().getEventBus();
				eventBus.publish("DetailChannelimageGallery", "NavigateEventimageGallery", sap.ui.getCore().getModel());
			}
			var oModel, aData = [];
			oModel = new JSONModel({
				Componentes: aData
			});
			this.byId("Caja").setModel(oModel);

			var actionParameters = JSON.parse(oEvent.getSource()
				.data("wiring")
				.replace(/'/g, "\""));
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
				(oNavigation.keys || [])
					.forEach(function (prop) {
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
		},

		returnAction: function () {
			// si la caja esta abierta vuelve al menu inicial sino al listado de cajas
			// var oModelGlobal = sap.ui.getCore().getModel();
			// if(oModelGlobal.oData.NuevaCajaCheck){
			// 	this.byId("button_TrikiToInitial").fireEvent("press");
			// }else{
			// 	this.byId("button_TrikiToListaCajas").fireEvent("press");
			// }
			var that = this;
			var oModelGlobal = sap.ui.getCore().getModel();
			var oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle();
			var cerrarCajaTitleStr = oResourceBundle.getText("sat_cerrarCaja_popupTitle");
			var cerrarCajaTextStr = oResourceBundle.getText("sat_cerrarCaja_popupText");
			var cerrarCajaCancelTextStr = oResourceBundle.getText("sat_cerrarCaja_popupCancelText");


			if (oModelGlobal.oData.NuevaCajaCheck) {
				var dialog = new Dialog({
					title: cerrarCajaTitleStr,
					type: "Message",
					content: new Text({
						text: cerrarCajaTextStr
					}),

					beginButton: new Button({
						text: cerrarCajaCancelTextStr,
						press: function () {
							dialog.close();
						}
					}), endButton: new Button({
						text: "Ok",
						press: function () {
							var urlFetch = sap.ui.getCore().getModel().getProperty("/Ip") + "/sap/opu/odata/sap/ZCAUTILITIES_SRV";
							that.timeout(sap.ui.getCore().getModel().getProperty("/timeOutSecs"), fetch(urlFetch)).then(function (response) {

								that.byId("button_TrikiToListaCajas").fireEvent("press");

							}).catch(err => {
								console.log('error');
								// var oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle();
								// var titleStr = oResourceBundle.getText("sharepointErrorConection");
								// sap.m.MessageToast.show(titleStr);
								const message = 'Error: ' + err
              					sap.m.MessageToast.show(message);
								sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
							});
							dialog.close();

						}
					}),
					afterClose: function () {
						dialog.destroy();
					}
				});
				dialog.open();
			} else {
				var urlFetch = sap.ui.getCore().getModel().getProperty("/Ip") + "/sap/opu/odata/sap/ZCAUTILITIES_SRV";
				this.timeout(sap.ui.getCore().getModel().getProperty("/timeOutSecs"), fetch(urlFetch)).then(function (response) {

					that.byId("button_TrikiToListaCajas").fireEvent("press");

				}).catch(err => {
					console.log('error');

					// var oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle();
					// var titleStr = oResourceBundle.getText("sharepointErrorConection");
					// sap.m.MessageToast.show(titleStr);
					const message = 'Error: ' + err
              		sap.m.MessageToast.show(message);
					sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
				});

			}
			var eventBus = sap.ui.getCore().getEventBus();
			eventBus.publish("DetailChannelListaCajas", "NavigateEventListaCajas", sap.ui.getCore().getModel());



		}
	});
	return CController;
});
