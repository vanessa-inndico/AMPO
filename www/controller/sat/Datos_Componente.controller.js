sap.ui.define([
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
	'jquery.sap.global',
	'sap/m/MessageBox'

], function (Controller, JSONModel, ODataModel, Button, Dialog, Text, Input, Label, MessageToast, TextArea, global, MessageBox) {
	"use strict";
	return Controller.extend("SAT.controller.sat.Datos_Componente", {
		/**
		 * Antes de cargar la vista se llama al metodo scan para que se incie el scaner.
		 */
		onInit: function () {
			this.onDataReceived();
			this.byId("page").setModel(sap.ui.getCore().getModel());
		},
		/**
		 *  onChange update valueState of input
		 */
		onChange: function (oEvent) {
			var oInput = oEvent.getSource();
			this._validateInput(oInput);
			var oModelGlobal = sap.ui.getCore()
				.getModel();
			oModelGlobal.setProperty("/Componente/Ubicacion", oInput.getValue());
		},

		/**
		 *  Comprueba que los datos introducidos en el input cumplen con los requisitos funcionales
		 */
		_validateInput: function (oInput) {
			var oBinding = oInput.getBinding("value");
			var sValueState = "None";
			var bValidationError = false;
			try {
				oBinding.getType()
					.validateValue(oInput.getValue());
			} catch (oException) {
				sValueState = "Error";
				bValidationError = true;
			}
			oInput.setValueState(sValueState);

			return bValidationError;
		},
		/**
		 *  En funcion del evento, esto es de que view venga, se llama a un metodo u a otro. Se ejecuta antes de renderizar la viewactual
		 */
		onBeforeRendering: function () {
			var eventBus = sap.ui.getCore()
				.getEventBus();

			// 1. ChannelName, 2. EventName, 3. Function to be executed, 4. Listener
			eventBus.subscribe("DetailChannelDatosComponente", "NavigateEventDatosComponente", this.onDataReceived, this);
			eventBus.subscribe("DetailChannelDatosComponenteUbicacion", "NavigateEventDatosComponenteUbicacion", this.onDataReceived, this);

			// this.onDataReceived();
		},

		/**
		 *  llama a onDataReceived despues de renderizar la view actual.
		 */
		onAfterRendering: function () {
			this.onDataReceived();
		},

		/**
		 *  Carga los datos en la vista
		 */
		onDataReceived: function () {
			this.loadDataSharepoint();
			var oModelGlobal = sap.ui.getCore()
				.getModel();
			var codigoQR = oModelGlobal.oData.Componente.UMp;
			var ubicacion = oModelGlobal.oData.Componente.Ubicacion;
			var item = parseInt(oModelGlobal.oData.Componente.Item);
			var pedido = oModelGlobal.oData.Componente.Pedido;
			var cantActual = oModelGlobal.oData.Componente.CantActual;
			var cantPendiente = oModelGlobal.oData.Componente.CantPendiente;
			var ubicacionEscaneada = oModelGlobal.oData.Componente.UbicacionEscaneada;
			//24ASD017. 08.08.2024
			var shutdown = oModelGlobal.oData.Componente.Shutdown;

			if (cantActual % 1 === 0) {
				cantActual = parseInt(cantActual);
			}
			if (cantPendiente % 1 === 0) {
				cantPendiente = parseInt(cantPendiente);
			}
			var ubicacionesArray = oModelGlobal.oData.Componente.UbicacionesKitSet;
			var exist = false;
			for (var ubication_existe in ubicacionesArray) {
				if (ubicacionesArray[ubication_existe].key === ubicacion)
					exist = true;
			}
			if (!exist) {
				ubicacionesArray.unshift(
					{
						text: ubicacion,
						key: ubicacion
					});
			}


			if (ubicacionEscaneada !== "") {
				var elemtToAdd = {
					text: ubicacionEscaneada,
					key: ubicacionEscaneada

				};
				//add to first
				var exist = false;
				for (var ubication_existe in ubicacionesArray) {
					if (ubicacionesArray[ubication_existe].key === ubicacionEscaneada)
						exist = true;
				}
				if (!exist) {
					ubicacionesArray.unshift(elemtToAdd);

				}

			}

			this.getView().byId("idComboBoxUbicaionInput").setModel(
				new JSONModel({
					ubicaciones: ubicacionesArray
				})
			);
			if (ubicacionEscaneada == "") {
				this.getView().byId("idComboBoxUbicaionInput").setSelectedKey(ubicacion);

			} else {
				this.getView().byId("idComboBoxUbicaionInput").setSelectedKey(ubicacionEscaneada);
			}

			// this.getView().byId("idComboBoxUbicaionInput").setSelectedItem(this.getView().byId("idComboBoxUbicaionInput").getItems()[0])
			this.byId("PedidoLabel")
				.setText(pedido);
			this.byId("CantidadActualLabel")
				.setText(cantActual);
			// se ha hardcodeado este valor temporalmente a peticion del consultor
			this.byId("CantidaonChangedPendienteLabel")
				.setText(cantPendiente);
			// this.byId("CantidaonChangedPendienteLabel")
			// 	.setText("0");

			//24ASD017. Shutdown. 08.08.2024
			if (shutdown == true) {
				this.byId("box_shutdown").setSelected(true);
			}else{
				this.byId("box_shutdown").setSelected(false);
			};

			this.getView()
				.setModel(new JSONModel({
					ubicacion: ubicacion
				}));
			this.byId("UMpLabel")
				.setText(codigoQR);
			this.byId("ItemLabel")
				.setText(item);
			if (oModelGlobal.oData.Componente.isCaja) {
				this.byId("InputListItemCantidadPendiente").setVisible(false);
				this.byId("InputListItemCantidadActual").setVisible(false);
				this.byId("InputListItemPosicion").setVisible(false);
			} else {
				this.byId("InputListItemCantidadPendiente").setVisible(true);
				this.byId("InputListItemCantidadActual").setVisible(true);
				this.byId("InputListItemPosicion").setVisible(true);
			}

		},
		/**
		 * pop-up de texto libre acorde al campo observaciones
		 */
		insertDialog: function (oEvent) {
			var oModelGlobal = sap.ui.getCore()
				.getModel();

			if (oModelGlobal.oData.Componente.CurrentComponentObservation === undefined) {
				oModelGlobal.setProperty("/Componente/ComponentObservation", " ");

			}
			var that = this;
			var oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle();
			var titleStr = oResourceBundle.getText("sat_Datos_Componente_Observaciones_popUp_title");
			var textStr = oResourceBundle.getText("sat_Datos_Componente_Observaciones_popUp_text");
			var textPlaceholderStr = oResourceBundle.getText("sat_Datos_Componente_Observaciones_popUp_text_placeholder");
			var textStr_ok = oResourceBundle.getText("sat_EscanearAnnadirComponenteToCaja_aceptar");
			var textStr_cancel = oResourceBundle.getText("sat_cerrarCaja_popupCancelText");
			var dialog = new Dialog({
				title: titleStr,
				type: "Message",
				content: [
					new Label({
						text: textStr,
						labelFor: "submitDialogTextarea"
					}),
					new TextArea("submitDialogTextarea", {
						value: oModelGlobal.oData.Componente.CurrentComponentObservation,
						width: "100%",
						placeholder: textPlaceholderStr,
						liveChange: function (oEvent) {
							var sText = oEvent.getParameter("value");
							var parent = oEvent.getSource()
								.getParent();
							parent.getBeginButton()
								.setEnabled(sText.length > 0);
						}
					})
				],

				beginButton: new Button({
					text: textStr_ok,
					enabled: false,
					press: function () {
						var sText = sap.ui.getCore()
							.byId("submitDialogTextarea")
							.getValue();

						oModelGlobal.setProperty("/Componente/ComponentObservation", sText);
						dialog.close();
					}
				}),
				endButton: new Button({
					text: textStr_cancel,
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
		/**
		 *  gestion del timetiout para las llamadas a odatas. El tiempo de espera se mete como primer parametro y es en milisegundos
		 */
		timeout: function (ms, promise) {
			return new Promise(function (resolve, reject) {
				setTimeout(function () {
					reject(new Error("timeout"))
				}, ms)
				promise.then(resolve, reject)
			})
		},

		handleChangeComboBox: function (oEvent) {
			var oValidatedComboBox = oEvent.getSource(),
				sSelectedKey = oValidatedComboBox.getSelectedKey(),
				sValue = oValidatedComboBox.getValue();
			sap.ui.getCore().getModel().setProperty("/Componente/UbicacionEscaneada", sValue);

		},

		/**
		 * 	Check de tener conexion de internet antes de volver a la view anterior
		 */
		goBack: function (oEvent) {
			var that = this;
			var urlFetch = sap.ui.getCore().getModel().getProperty("/Ip") + "/sap/opu/odata/sap/ZCAUTILITIES_SRV";
			this.timeout(sap.ui.getCore().getModel().getProperty("/timeOutSecs"), fetch(urlFetch)).then(function (response) {

				that.byId("button_TRIKI_triki").fireEvent("press");
			}).catch(err => {
				console.log('error');
				var oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle();
				// var titleStr= oResourceBundle.getText("sharepointErrorConection");
				const message = 'Error: ' + err
				sap.m.MessageToast.show(message);
				sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
			});

		},
		/**
		 * Cuenta el numero de img. que se encuentren en sharepoint.
		 */
		loadDataSharepoint: function () {

			//lo primero es crear en un JSON el diccionario que vamos a enviar a la api, para luego meterlo como Body de la request

			var ump = sap.ui.getCore().getModel().oData.ComponenteSeleccioando.ComponenteSeleccioandoCodigoQr;
			if (ump === "") {
				ump = sap.ui.getCore().getModel().oData.Componente.UMp;
			}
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
		/**
		 * Devuelve el numero de img. tomadas para esta recepcion o que se encuentren en sharepoint.
		 */
		countImg: function (response) {
			var numeroFotos = response.length;
			sap.ui.getCore().getModel().setProperty("/Componente/checkImage", numeroFotos);

		},
		/**
		 * pop-up ¿seguro quieres terminar? --> checkea que el usuario este de acuerdo encancelart la OT y se redirige a la view sat.initial
		 */

		popUpTerminar: function (oEvent) {

			var that = this;
			var oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle();
			var textStrTitulo = oResourceBundle.getText("sat_Datos_Componente_Observaciones_popUpTerminar_title");
			var textStrText = oResourceBundle.getText("sat_Datos_Componente_Observaciones_popUpTerminar_text");
			var siText = oResourceBundle.getText("sat_imageGallery_siText");
			var dialog = new Dialog({
				title: textStrTitulo,
				type: "Message",
				content: new Text({
					text: textStrText
				}),
				beginButton: new Button({
					text: siText,

					press: function () {
						var oModelGlobal = sap.ui.getCore()
							.getModel();
						var ordenTransporte = oModelGlobal.oData.Componente.OrdenTransporte;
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
										requestUri: oModelGlobal.oData.Ip + "/sap/opu/odata/sap/ZQR002_SRV/CancelOTSet?$filter=OrdenTransporte eq '" + ordenTransporte + "'",
										method: "Get",
										data: pushData //JSON.stringify(pushData)
									};
									OData.request(request,
										function (data, oEvent) { //Success Callback
											sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

											var codError = data.results[0].LogNumber;
											if (codError !== "") {
												that.checkError(codError);
											}
											that.byId("button_TRIKI")
												.fireEvent("press");

										},
										function (err) {
											//Error Callback:
											sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

										});
								}, function failure(error) {
									sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

									alert("Conection error");

								});
							//fin llamada odata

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

		},
		/**
		 * pop-up "No se ha tomado ninguna foto, por favor tome alguna para poder continuar" --> Informa al usuario de que debe tomar una foto para poder continuar.
		 */
		popUpGuardarRecepcionNoImagenTomada: function (oEvent) {
			// Comprobar el input ubicacion
			var that = this;
			var oView = this.getView();
			// var aInputs = [oView.byId("UbicaionInput")];
			var bValidationError = false;

			// check that inputs are not empty
			// this does not happen during data binding as this is only triggered by changes
			// bValidationError = that._validateInput(oView.byId("UbicaionInput")) || bValidationError;
			bValidationError = false;

			// output result
			if (!bValidationError) {
				//  el input ubicacion es CORRECTO

				// check si al menos este componente tiene una foto. "/Componente/checkImage" = true --> entonce si tiene al menos una foto
				var numeroFotos = sap.ui.getCore().getModel().getProperty("/Componente/checkImage");
				var oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle();
				var textStr = oResourceBundle.getText("sat_Datos_Componente_Observaciones_popUp_PhotoCheck_text");

				// si no se ha tomado ninguna imagen
				if (numeroFotos < 1) {
					var dialog = new Dialog({
						title: "Error",
						type: "Message",
						content: new Text({
							text: textStr
						}),
						beginButton: new Button({
							text: "ok",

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

					// llamar a odata confirmar ot
					// pillar qr
					var oModelGlobal = sap.ui.getCore()
						.getModel();
					var codigoQR = oModelGlobal.oData.Componente.UMp;
					var observacion = oModelGlobal.oData.Componente.ComponentObservation;
					// var ubicacion = that.getView().byId("idComboBoxUbicaionInput")._getSelectedItemText();
					var ubicacion = oModelGlobal.oData.Componente.UbicacionEscaneada;
					console.log('UBICACIÓN A GUARDAR: ', ubicacion)

					sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);

					//llamada odata
					var pushData = {};
					var header_xcsrf_token;
					that.timeout(sap.ui.getCore().getModel().getProperty("/timeOutSecs"), fetch(sap.ui.getCore().getModel().oData.Ip)).then(function (response) {

						OData.request({
							requestUri: oModelGlobal.oData.Ip + "/sap/opu/odata/sap/ZQR002_SRV/",
							method: "GET",
							user: sap.ui.getCore().getModel().oData.SapUser,
							password: sap.ui.getCore().getModel().oData.SapPassword,
							headers: {
								"X-Requested-With": "XMLHttpRequest",
								"Content-Type": "application/xml; application/json",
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
									requestUri: oModelGlobal.oData.Ip + "/sap/opu/odata/sap/ZQR002_SRV/ConfirmOTSet?$filter=CodigoQR eq '" + codigoQR +
										"' and Observaciones eq '" + observacion + "' and Ubicacion eq '" + ubicacion + "'",
									method: "Get",
									data: pushData //JSON.stringify(pushData)
								};
								OData.request(request,
									function (data, oEvent) { //Success Callback
										sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

										var codError = data.results[0].LogNumber;

										if (codError !== "") {
											that.checkError(codError);
										} else {
											that.byId("button_TRIKI")
												.fireEvent("press");
										}
									},
									function (err) {
										//Error Callback:
										sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

									});
							}, function failure(error) {
								alert("Conection error");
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

				}
			} else {
				var oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle();
				var textStr = oResourceBundle.getText("sat_Datos_Componente_Observaciones_popUp_ubicationCheck_text");
				MessageBox.alert(textStr);
			}
		},
		/**
		 *  si un odata devuelve codError  se consulta con sap (ZCAUTILITIES_SRV/GetLogErrorSet) cúal es el mensaje del error y se muestra por pantalla como po-up
		 */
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
		 *  Routing  method
		 */
		action: function (oEvent) {
			var that = this;
			var eventBus = sap.ui.getCore()
				.getEventBus();
			//eventBus.publish("MainDetailChannelModificarDatosCaja", "onNavigateEventModificarDatosCaja", sap.ui.getCore().getModel());
			var selectedButton = oEvent.mParameters.id.substring(
				oEvent.mParameters.id.lastIndexOf("--button") + 2,
				oEvent.mParameters.id.length
			);
			var eventBus = sap.ui.getCore().getEventBus();

			if (selectedButton === "button_camera") {
				var oModelGlobal = sap.ui.getCore()
					.getModel();
				sap.ui.getCore().getModel().setProperty("/backToDatosComponente", true);

				oModelGlobal.setProperty("/ComponenteSeleccioando/ComponenteSeleccioandoCodigoQr", oModelGlobal.oData.Componente.UMp);

				//23APP021: 20.03.2024. Info adicional				
				oModelGlobal.setProperty("/ComponenteSeleccioando/DocPedido", oModelGlobal.oData.Componente.Pedido);
				oModelGlobal.setProperty("/ComponenteSeleccioando/ComponenteSeleccioandoPosiciones", oModelGlobal.oData.Componente.Posiciones);
				oModelGlobal.setProperty("/ComponenteSeleccioando/ComponenteSeleccioandoPosicionesInd", oModelGlobal.oData.Componente.PosicionesInd);
				oModelGlobal.setProperty("/ComponenteSeleccioando/ComponenteSeleccioandoKit", oModelGlobal.oData.Componente.Kit);

				eventBus.publish("DetailChannelimageGalleryComponenteB", "NavigateEventimageGalleryComponenteB", sap.ui.getCore().getModel());
			} else if (selectedButton === "button_escanear_ubicacion") {
				eventBus.publish("MainDetailChannelEscanearUbicacionComponente", "onNavigateEventEscanearUbicacionComponente", sap.ui.getCore().getModel());


			} else {
				sap.ui.getCore().getModel().setProperty("/Componente/UbicacionEscaneada", "");

			}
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
		}
	});
});
