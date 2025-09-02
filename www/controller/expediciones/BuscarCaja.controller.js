sap.ui.define(["sap/ui/core/mvc/Controller",
	"sap/ui/model/json/JSONModel",
	"sap/ui/model/odata/v2/ODataModel",
	"sap/m/Button",
	"sap/m/Dialog",
	"sap/m/Text",
	"sap/m/Input",
	"sap/m/Label",
	"sap/m/MessageToast",
	"sap/m/TextArea",
	"model/formatter"

], function (Controller, JSONModel, oData, Button, Dialog, Text, Input, Label, MessageToast, TextArea, formatter) {
	"use strict";
	var picker;
	return Controller.extend("Expediciones.controller.BuscarCaja", {
		/**
		 * Called when a controller is instantiated and its View controls (if available) are already created.
		 * Can be used to modify the View before it is displayed, to bind event handlers and do other one-time initialization.
		 * @memberOf Expediciones.view.BuscarCaja
		 */

		onInit: function () {
			this.byId("page").setModel(sap.ui.getCore().getModel());
			this.onDataReceived();

		},
		onBeforeRendering: function () {
			var eventBus = sap.ui.getCore()
				.getEventBus();

			// cada vez que llegue de la otra aclase se llame a la funcion
			// 1. ChannelName, 2. EventName, 3. Function to be executed, 4. Listener
			eventBus.subscribe("MainDetailChannelBuscarCaja", "onNavigateEventBuscarCaja", this.onDataReceived, this);
		},
		onDataReceived: function () {

			document.activeElement.blur();

			this.getView().byId("manualScanBox").setVisible(true);
			this.getView().byId("buttonEscanear").setVisible(true);
			this.getView().byId("button_manualScan").setVisible(false);
			
			 sap.ui.getCore().getModel().setProperty("/scanning", false);
			 sap.ui.getCore().getModel().setProperty("/busquedaScan", false);
			// this.scan();

			//Si se ha filtrado previamente, matenemos lo buscado
			var filtroPedido = "";
			var filtroPosicion = "";
			var filtroValvula = "";
			var filtroEntrega = "";
			var filtroUmp = "";
			filtroPedido = sap.ui.getCore().getModel().getProperty("/BuscarCajaFiltros/filtroPedido");
			filtroPosicion = sap.ui.getCore().getModel().getProperty("/BuscarCajaFiltros/filtroPosicion");
			filtroValvula = sap.ui.getCore().getModel().getProperty("/BuscarCajaFiltros/filtroValvula");
			filtroEntrega = sap.ui.getCore().getModel().getProperty("/BuscarCajaFiltros/filtroEntrega");
			filtroUmp = sap.ui.getCore().getModel().getProperty("/BuscarCajaFiltros/filtroUmp");

			if (filtroPedido !== "") {
				this.getView().byId("inputPedido").setValue(filtroPedido);
			}
			if (filtroPosicion !== "") {
				this.getView().byId("inputPosicion").setValue(filtroPosicion);
			}
			if (filtroValvula !== "") {
				this.getView().byId("inputValvula").setValue(filtroValvula);
			}
			if (filtroEntrega !== "") {
				this.getView().byId("inputEntrega").setValue(filtroEntrega);
			}
			if (filtroUmp !== "") {
				this.getView().byId("inputUmp").setValue(filtroUmp);
			}

		},

		timeout: function (ms, promise) {
		  return new Promise(function(resolve, reject) {
			setTimeout(function() {
			  reject(new Error("timeout"))
			}, ms)
			promise.then(resolve, reject)
		  })
		},

		//función buscar caja. Lo que hacemos es tratar esta vista como un fragmento, así según buscamos navegamos a buscar caja, pero 
		//pasándole el modelo con los filtros
		buscarCaja: function (event) {

			var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			
			var errorServer = oResourceBundle.getText("error_connection_server");
			
			var filtroPedido = "";
			var filtroPosicion = "";
			var filtroValvula = "";
			var filtroEntrega = "";
			var filtroUmp = "";

			var that = this;

			//Aquí compruebo que campos tienen valor y si lo tienen paso su valor al filtro

			if (this.getView().byId("inputPedido").getValue() !== "") {
				filtroPedido = this.getView().byId("inputPedido").getValue();
			}
			if (this.getView().byId("inputPosicion").getValue() !== "") {
				filtroPosicion = this.getView().byId("inputPosicion").getValue();
			}
			if (this.getView().byId("inputValvula").getValue() !== "") {
				filtroValvula = this.getView().byId("inputValvula").getValue();
			}
			if (this.getView().byId("inputEntrega").getValue() !== "") {
				filtroEntrega = this.getView().byId("inputEntrega").getValue();
			}
			if (this.getView().byId("inputUmp").getValue() !== "") {
				filtroUmp = this.getView().byId("inputUmp").getValue();
			}
			sap.ui.getCore().getModel().setProperty("/BuscarCajaFiltros", {"filtroPedido":filtroPedido,"filtroPosicion":filtroPosicion,"filtroValvula":filtroValvula,"filtroEntrega":filtroEntrega,"filtroUmp":filtroUmp});

			//Comprobar qeu se haya al menos un filtro
			if (filtroPedido=='' && filtroPosicion=='' && filtroValvula=='' && filtroEntrega=='' && filtroUmp==''){
				var oModelGlobal = sap.ui.getCore()
					.getModel();

				var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();

				var error_filtro_incompleto = oResourceBundle.getText("error_filtro_incompleto");
				alert(error_filtro_incompleto)
			}else{
				//Aquí hago la llamada al oData de reporteCajas para colocarLasCajas en la vista. Esta vez se pasan todos los fitlros correspondientes.
				//luego hacemos un fire event del evento de navagar pasándo el modelo a la vista ListadoCajas
				sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);
				//INICIO LLAMADA ODATA
				var url = sap.ui.getCore().getModel().oData.Ip;

				this.timeout(5000, fetch(url)).then(function(response) {
					// process response
					//}).catch(function(error) {
					// might be a timeout error
					//})

					//this.comprobarConexion(url, 0, 1000).then( image => {
					console.log('Conexión con server SAP establecida.');
					OData.request({
							requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/sap/ZQR003_SRV/",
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
							var header_xcsrf_token = response.headers['x-csrf-token'];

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
								requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/sap/ZQR003_SRV/OD7ReportUMpSet?$filter=Entrega eq '" + filtroEntrega + "' and Pedido eq '" +
									filtroPedido + "' and PosPed eq '" + filtroPosicion + "' and Valvula eq '" + filtroValvula + "' and Ump eq '" + filtroUmp +
									"' &$format=json",
								method: "GET"
							};
							OData.request(request,
								function (data, oEvent) { //Success Callback
									sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
									var codError = data.results[0].Lognumber;
									if (codError !== "") {

										that.getView().byId("inputPedido").setValue("");
										that.getView().byId("inputPosicion").setValue("");
										that.getView().byId("inputValvula").setValue("");
										that.getView().byId("inputEntrega").setValue("");
										that.getView().byId("inputUmp").setValue("");
										that.checkError(codError);


									} else {

										sap.ui.getCore().getModel().setProperty("/listaCajas", data.results);
										//that.getView().setModel(that.getView().getModel(), "modeloDeBusqueda");

										//BLOQUE PARA PONER VACIOS LOS CAMPOS DE BUSQUEDA CON LA LLEGADA A LA PANTALLA POR SI YA HA BUSCADO
										that.getView().byId("inputPedido").setValue("");
										that.getView().byId("inputPosicion").setValue("");
										that.getView().byId("inputValvula").setValue("");
										that.getView().byId("inputEntrega").setValue("");
										that.getView().byId("inputUmp").setValue("");



										that.byId("botonLista").fireEvent("press");
									}
								},
								function (err) {
									sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

									//Error Callback:
								});
						},
						function (err) {
							sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
							//Error Callback:
						})}).catch( err => {
					console.log('error ', err);

					sap.m.MessageToast.show(errorServer);
					sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
				});
				//FIN LLAMADA ODATA
			}



		},

		checkError: function (codError) {
			
			var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			
			var errorServer = oResourceBundle.getText("error_connection_server");
			var list_box_user = oResourceBundle.getText("list_box_user");
			var images_confirm = oResourceBundle.getText("images_confirm");

			var stringMostrar = "";
			var pushData = {};
			var header_xcsrf_token;
			var that = this;
			sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);
			//INICIO LLAMADA ODATA
			var url = sap.ui.getCore().getModel().oData.Ip;
               
            this.timeout(5000, fetch(url)).then(function(response) {
			  // process response
			//}).catch(function(error) {
			  // might be a timeout error
			//})
              
			//this.comprobarConexion(url, 0, 1000).then( image => {
			    console.log('Conexión con server SAP establecida.');
			OData.request({
					requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/sap/ZCAUTILITIES_SRV/",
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
							"sap-language" : sap.ui.getCore().getConfiguration().getLanguage(),
							"sap-client": sap.ui.getCore().getModel().oData.client
						},
						requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/sap/ZCAUTILITIES_SRV/GetLogErrorSet?$filter=LogNumber eq '" + codError +
							"'",
						method: "Get",
					};
					OData.request(request,
						function (data, oEvent) { //Success Callback
							sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
							var codError = data.results[0].LogNumber;
							if (data.results[0] !== undefined) {
								stringMostrar = data.results[0].Mensaje;
							} else if (codError === "") {
								stringMostrar = list_box_user;
							}
							var dialog = new Dialog({
								title: images_confirm,
								type: "Message",
								content: new Text({
									text: stringMostrar
								}),

								endButton: new Button({
									text: "Ok",
									press: function () {
										dialog.close();
										if(sap.ui.getCore().getModel().oData.scanning){
													
													that.byId("manualScanBox").setVisible(false);
													that.byId("buttonEscanear").setVisible(false);
													that.byId("button_manualScan").setVisible(true);
													that.scan();
												}
										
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
					console.log('ERROR ', err)
				})}).catch( err => {
			    console.log('error ', err);
			    
				sap.m.MessageToast.show(errorServer);
			    sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
			});
			//FIN LLAMADA ODATA
		},


		//funcion escanear, meter aqui la licencia de Scandir.
		//una vez escaneado código meter el resultado en el input input_codigoQR
		scan: function (oEvent) {
			var that = this;
			document.activeElement.blur();
			Scandit.License.setAppKey(
				"AawQWKaBMh50EhR+kQjTqaAi8GllP2bKTTLcmYgBKtmrdhFi1lRXfSB41huROeAF6WzrrSR0BfJJcG5emlXZVTlrNRBLa2xEKyoOwyxmL6ucRIUhzkWqKWM+PI+oGGhDVyfXp4MSs08ZLocqeBL8izCsJ3maqQ1ZJ/PhwejK1KLj6qWhwezXQyUP/V4UvX5fHXeowEcG8y3gsYrmQyEgDw5t+8OwnAzb+cQnLTFj5NZZaEZrA0aG8rQjNcFHKpKWl/CPm8atCE6E5eKlOGqePLfpA4dUFxolDxXpuFIdbgyn/nOV/Fe7saClQYVXVO+AEupF9ncwK+KEIexB0M4l2BBJXuIDTXPNfgtfubJ/TTU4Tv0JLcygDeB93r4XxhCkBztYY5sPU9RvPrglg4npz4nNgg/zpfpS4oit9fOSVXBfwT9QUT3Q7D+8M94d4nG0Q4l+SPCg5q6ZHCdj/yPVOycI0k+YHL5dTisZI3jl2EgOJ9171y6nf8a7QBENAjDt/8uc88fqstEu/KMr3Zs3bGnrUk7vLV2+flY24byBPxmN8XY6fXwO6NGU7mCvExRSit9MqEUubQmme/lmWSVmAdNXr5KjULzHV7Uco2BUEsNc+d76yt38lhHrNMToi3SRBo0z3qwP0LvC81XkkHOVBtxeojKv+5gdSG9koR8GJ8mKFLHMa0HRZyMOWQefmgnwzAZqw/ZpdzBKBxBYwPpSlVPSUAY7iVIgO1flAiR3omMJS2Wmgm+zNO5iJJnVzvUMjMwoEE0ND+MMopPsdTZRrpnMPwt+dk2Y1208n9ooFqRuXc/tDwf7KQOZ"
			);
			var settings = new Scandit.ScanSettings();
			// settings.setSymbologyEnabled(Scandit.Barcode.Symbology.QR, true);
			settings.setSymbologyEnabled(Scandit.Barcode.Symbology.DATA_MATRIX, true);
			settings.setSymbologyEnabled(Scandit.Barcode.Symbology.CODE39, true);
			settings.setSymbologyEnabled(Scandit.Barcode.Symbology.CODE128, true);
			picker = new Scandit.BarcodePicker(settings);
			//estilo del laser
			picker.getOverlayView().setGuiStyle(Scandit.ScanOverlay.GuiStyle.LASER);
			//crear subview para que el scaner no sea full screen
			picker.setMargins(new Scandit.Margins(0, 70, 0, 50), new Scandit.Margins(0, 70, 0, 50), 0);
			if (window.screen.availHeight >= 650){
				picker.setMargins(new Scandit.Margins(0, 70, 0, 90), new Scandit.Margins(0, 70, 0, 50), 0);

			}
			picker.show(success, null, failure);

			function explode(){
				picker.switchTorchOn(true);

			}

			setTimeout(explode, 350);


			picker.startScanning();
			//this.encender();

			function success(session) {
				var resultadosEscaneo = session.newlyRecognizedCodes[0].data.trim();
				alert("Scanned " + session.newlyRecognizedCodes[0].symbology + " code: " + session.newlyRecognizedCodes[0].data);
				that.getView().byId("inputUmp").setValue(resultadosEscaneo);
				
				sap.ui.getCore().getModel().setProperty("/busquedaScan", true);

				that.getView().byId("buttonAccept").fireEvent("press");


				//that.getView().byId("button_umpInterior").fireEvent("press")
				//that.navegarDesdeEscaner(resultadosEscaneo);
			}

			function failure(error) {
			}
		},
		//change view aspect
		button_scanPress: function (oEvent) {

			if(sap.ui.getCore().getModel().oData.scanning){
				sap.ui.getCore().getModel().setProperty("/scanning", false);
				this.byId("manualScanBox").setVisible(true);
				this.byId("buttonEscanear").setVisible(true);
				this.byId("button_manualScan").setVisible(false);
				if(picker){
					picker.cancel();
				}
			}else{
					sap.ui.getCore().getModel().setProperty("/scanning", true);
				this.byId("manualScanBox").setVisible(false);
				this.byId("buttonEscanear").setVisible(false);
				this.byId("button_manualScan").setVisible(true);
				this.scan();
			}
		},

		/**
		 *@memberOf Expediciones.controller.BuscarCaja
		 */
		action: function (oEvent) {
			var that = this;
			var actionParameters = JSON.parse(oEvent.getSource().data("wiring").replace(/'/g, "\""));
			var eventType = oEvent.getId();

			if(picker){
				this.byId("buttonEscanear").setVisible(false);
				this.byId("button_manualScan").setVisible(true);

				picker.cancel();
				picker = null;
			}

			//Aquí comproebo si el evento viene del botón aceptar o del botón cancelar y creo o no el eventBus
			if (oEvent !== undefined) {
				if (oEvent.mParameters.id.indexOf("botonLista") !== -1) {
					var eventBus = sap.ui.getCore().getEventBus();
					eventBus.publish("CanalBusqueda", "NavegarBusqeda", sap.ui.getCore().getModel());
				} else if(oEvent.mParameters.id.indexOf("buttonCancelarBusqueda") !== -1){
					var eventBus = sap.ui.getCore().getEventBus();
					eventBus.publish("canalListadoCajas", "navegarListaCajas", sap.ui.getCore().getModel());
				}
			}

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
