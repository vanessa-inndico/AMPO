sap.ui.define(["sap/ui/core/mvc/Controller",
	"sap/ui/model/json/JSONModel",
	"sap/ui/model/odata/v2/ODataModel",
	"sap/m/Button",
	"sap/m/Dialog",
	"sap/m/Text",
	"sap/m/Input",
	"sap/m/Label",
	"sap/m/MessageToast",
	"sap/m/TextArea"

], function (Controller, JSONModel, oData, Button, Dialog, Text, Input, Label, MessageToast, TextArea) {
	"use strict";
	var picker;
	return Controller.extend("Expediciones.controller.ElegirCaja", {
		/**
		 * Called when a controller is instantiated and its View controls (if available) are already created.
		 * Can be used to modify the View before it is displayed, to bind event handlers and do other one-time initialization.
		 * @memberOf Expediciones.view.ElegirCaja
		 */

		onAfterRendering: function(){

			document.getElementById(this.getView().byId("page").getFooter().sId).getBoundingClientRect();

		},

		onInit: function () {
			this.byId("page").setModel(sap.ui.getCore().getModel());
			this.onDataReceived();
		},

		//Comienzo Jaime con la aplicación, 12/09/2019
		//la función de abajo sirve para habilitar o deshabilitar los elementos del radio button que no está seleccionado
		habilitarElementos: function (event) {

			var seleccionado = event.getParameter("selected");
			if (seleccionado) {
				this.getView().byId("comboBox_proveedor").setEnabled(false);
				this.getView().byId("longInput").setEnabled(false);
				this.getView().byId("widthInput").setEnabled(false);
				this.getView().byId("tallInput").setEnabled(false);

				this.getView().byId("buttonEscanear").setEnabled(true);
				this.getView().byId("inputCaja").setEnabled(true);
			}

		},

		//esta funcion hace la inversa de habilitarElementos
		habilitarElementosProveedor: function (event) {

			var seleccionado = event.getParameter("selected");
			if (seleccionado) {
				this.getView().byId("comboBox_proveedor").setEnabled(true);
				
				this.getView().byId("buttonEscanear").setEnabled(false);
				this.getView().byId("inputCaja").setEnabled(false);
				this.getView().byId("longInput").setEnabled(false);
				this.getView().byId("widthInput").setEnabled(false);
				this.getView().byId("tallInput").setEnabled(false);
			}

		},

		habilitarCajaGenerica: function ( event){

			var seleccionado = event.getParameter("selected");
			if (seleccionado) {
				this.getView().byId("comboBox_proveedor").setEnabled(false);
				this.getView().byId("buttonEscanear").setEnabled(false);
				this.getView().byId("inputCaja").setEnabled(false);

				this.getView().byId("longInput").setEnabled(true);
				this.getView().byId("widthInput").setEnabled(true);
				this.getView().byId("tallInput").setEnabled(true);
			}

		},

		//Si el usuario selecciona un proveedor, al oData de crear Caja no se le pasa material de embalaje, y coge el material directamente de SAP.
		//Al pulsar el usuario en aceptar, hay que comprobar que la ump que mete devuelve un material, y guardar ese valor en el modelo.
		nuevoMaterial: function (oEvent) {

			var oGlobalBusyDialog = new sap.m.BusyDialog();
			oGlobalBusyDialog.open();

			var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();

			var material = "";
			var that = this;
			//var oModelGlobal = sap.ui.getCore().getModel();
			//tengo que ver de donde viene el evento, si del boton de abajo de confirmar o del submit del input

			if (this.getView().byId("buttonEscanearMaterial").getSelected() === true) {
				var ump = this.getView().byId("inputCaja").getValue().toString(); //como el input llama a este funcion solo hay una opcion de coger el valor, porque es el unico
				// cambio JonB 04/12/2019 --> jaimke cambio esto por el error que me decia Ander. No se si con esto jodo algo en otro lado
				//pero en escanearInterior haces esto  oModel.oData.cajaAVisualizar.Ump asi que imagino que esta property es solo para esto
				sap.ui.getCore().getModel().setProperty("/cajaAVisualizar/Ump", ump);
				sap.ui.getCore().getModel().setProperty("/esCajaGenerica", false);
				sap.ui.getCore().getModel().setProperty("/embaladoEnProveedor", false);
				//Aquí hay que meter la oData request que comprueba el ump, igual que después de escanear.
				that.llamarMaterial(ump, oGlobalBusyDialog );

			} else if (this.getView().byId("buttonProveedor").getSelected() === true) {

				// var proveedor = this.getView().byId("comboBox_proveedor").getModel().oData.CajaNueva.Proveedoresvector[this.getView().byId(
				// 	"comboBox_proveedor").getSelectedItemId().substr(39)].Proveedor;
				material = "";
				var errorProveedorVacio = oResourceBundle.getText("error_proveedor_no_seleccionado");

				if (this.getView().byId("comboBox_proveedor").getSelectedKey() === ""){

					var dialog = new Dialog({
									title: "Error",
									type: "Message",
									content: new Text({
										text: errorProveedorVacio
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

				} else {

				sap.ui.getCore().getModel().setProperty("/embaladoEnProveedor", true);
				sap.ui.getCore().getModel().setProperty("/esCajaGenerica", false);
				sap.ui.getCore().getModel().setProperty("/PropiedadesCaja/MatEmbalaje", material);
				//sap.ui.getCore().setModel(oModelGlobal);
				this.getView().byId("botton_goValvulas").fireEvent("press");
				
				}

				oGlobalBusyDialog.close();
			} else if (this.getView().byId("buttonGenerica").getSelected() === true) {

				// var proveedor = this.getView().byId("comboBox_proveedor").getModel().oData.CajaNueva.Proveedoresvector[this.getView().byId(
				// 	"comboBox_proveedor").getSelectedItemId().substr(39)].Proveedor;
				material = "";

				var goToInterior = true;

				var errorComas = oResourceBundle.getText("texto_error_comas_generica");

				var errorVacios = oResourceBundle.getText("texto_error_vacios_generica");

				if( this.getView().byId("longInput").getValue().toString() === "" ||
					this.getView().byId("widthInput").getValue().toString() === "" ||
					this.getView().byId("tallInput").getValue().toString() === ""){

					goToInterior = false;

					var dialog = new Dialog({
									title: "Error",
									type: "Message",
									content: new Text({
										text: errorVacios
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

				} else if( this.getView().byId("longInput").getValue().toString().indexOf(",") !== -1 ||
					this.getView().byId("longInput").getValue().toString().indexOf(".") !== -1 ||
					this.getView().byId("widthInput").getValue().toString().indexOf(",") !== -1 ||
					this.getView().byId("widthInput").getValue().toString().indexOf(".") !== -1 ||
					this.getView().byId("tallInput").getValue().toString().indexOf(",") !== -1 ||
					this.getView().byId("tallInput").getValue().toString().indexOf(".") !== -1){

					goToInterior = false;

					var dialog = new Dialog({
									title: "Error",
									type: "Message",
									content: new Text({
										text: errorComas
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

				sap.ui.getCore().getModel().setProperty("/PropiedadesCaja/valueWidth", parseFloat(this.getView().byId("widthInput").getValue()));
				sap.ui.getCore().getModel().setProperty("/PropiedadesCaja/valueTall", parseFloat(this.getView().byId("tallInput").getValue()));
				sap.ui.getCore().getModel().setProperty("/PropiedadesCaja/valueLong", parseFloat(this.getView().byId("longInput").getValue()));

				if (goToInterior){

					sap.ui.getCore().getModel().setProperty("/embaladoEnProveedor", false);
					sap.ui.getCore().getModel().setProperty("/esCajaGenerica", true);
					sap.ui.getCore().getModel().setProperty("/PropiedadesCaja/MatEmbalaje", material);
					//sap.ui.getCore().setModel(oModelGlobal);
					this.getView().byId("botton_goValvulas").fireEvent("press");
				}
				oGlobalBusyDialog.close();
			}
		},

		onBeforeRendering: function () {
			var eventBus = sap.ui.getCore()
				.getEventBus();

			// cada vez que llegue de la otra aclase se llame a la funcion
			// 1. ChannelName, 2. EventName, 3. Function to be executed, 4. Listener
			eventBus.subscribe("MainDetailChannel", "onNavigateEvent", this.onDataReceived, this);
		},

		onDataReceived: function () {

			//document.activeElement.blur();
			//Modificación 03/09/2020 limpiar los inputs de las cajas a medida para la próxima vez que se nevegue a esta pantalla.
			this.getView().byId("longInput").setValue("");
			this.getView().byId("widthInput").setValue("");
			this.getView().byId("tallInput").setValue("");
			//var oModelGlobal = sap.ui.getCore().getModel();
			this.byId("comboBox_proveedor")
				.setModel(sap.ui.getCore().getModel());
			this.getView().byId("comboBox_proveedor").setSelectedKey(null);

			//sap.ui.getCore().getModel().setProperty("/NuevaCaja", false);
			sap.ui.getCore().getModel().setProperty("/scanning", true);
			if(!picker){
					
					this.scan();
			}

		},

		//funcion escanear, meter aqui la licencia de Scandir.
		//una vez escaneado código meter el resultado en el input input_codigoQR
		scan: function (oEvent) {
			//var oModelGlobal = sap.ui.getCore().getModel();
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

			function success(session) {
				var resultadosEscaneo = session.newlyRecognizedCodes[0].data.trim();
				alert("Scanned " + session.newlyRecognizedCodes[0].symbology + " code: " + session.newlyRecognizedCodes[0].data);

				that.llamarMaterial(resultadosEscaneo);
				//that.navegarDesdeEscaner(resultadosEscaneo);
			}

			function failure(error) {
			}
		},
		//change view aspect
		button_scanPress: function (oEvent) {
			//var oModelGlobal = sap.ui.getCore().getModel();

			if( sap.ui.getCore().getModel().oData.scanning){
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

		timeout: function (ms, promise) {
		  return new Promise(function(resolve, reject) {
			setTimeout(function() {
			  reject(new Error("timeout"))
			}, ms)
			promise.then(resolve, reject)
		  })
		},

		//Nueva función para introducir el material a mano después del escaneo.
		//Lo que sería el oData12.	
		llamarMaterial: function(ump, oGlobalBusyDialog ){

			var header_xcsrf_token;

			var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			
			var errorServer = oResourceBundle.getText("error_connection_server");
			var info_no_ump_found = oResourceBundle.getText("info_no_ump_found");
			var confirm = oResourceBundle.getText("images_confirm");

			var that 	= this;
			sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);
			var url = sap.ui.getCore().getModel().oData.Ip;
               
            this.timeout(5000, fetch(url)).then(function(response) {
			  // process response
			//}).catch(function(error) {
			  // might be a timeout error
			//})
              
			//this.comprobarConexion(url, 0, 1000).then( image => {
			    console.log('Conexión con server SAP establecida.');
			//inicio llamada odata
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
					header_xcsrf_token = response.headers['x-csrf-token'];

					var oHeaders = {
						"x-csrf-token": header_xcsrf_token,
						'Accept': 'application/json'
					};

					var request = {
						headers: {
							"X-Requested-With": "XMLHttpRequest",
							"Accept": "application/json",
							"x-csrf-token": header_xcsrf_token,
							"Content-Type": "application/json",
							"DataServiceVersion": "2.0",
							"sap-client": sap.ui.getCore().getModel().oData.client
						},

						// /sap/opu/odata/sap/ZQR003_SRV/OD4BuildBoxSet?$filter=Entrega eq '80000238' and Ump eq '1000001658' and UmpInterior eq '1000000853' and Socio eq '1' &$format=json
						requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/sap/ZQR003_SRV/OD12LeeUMpSet?$filter=Ump eq '" + ump + "' &$format=json",
						method: "GET"
						//JSON.stringify(pushData)
					};
					OData.request(request,
						function (data, oEvent) { //	NO ENTRA AQUI
							sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
							var material = data.results[0].MatEmbalaje;

							if (data.results[0].Lognumber !== ""){

								that.checkError(data.results[0].Lognumber, oGlobalBusyDialog);
								that.getView().byId("inputCaja").setValue("");
							}else if ( material === "") {

								if (oGlobalBusyDialog !== undefined){
									oGlobalBusyDialog.close();
								}

								var dialog = new Dialog({
									title: confirm,
									type: "Message",
									content: new Text({
										text: info_no_ump_found
									}),

									endButton: new Button({
										text: "Ok",
										press: function () {
											that.onDataReceived();
											dialog.close();
										}
									}),
									afterClose: function () {
										dialog.destroy();
									}
								});
								dialog.open();


							} else {

								that.getView().byId("inputCaja").setValue(material);
								//that.getView().byId("button_material").fireEvent("press");
								//var oModelGlobal = sap.ui.getCore().getModel();
								sap.ui.getCore().getModel().setProperty("/PropiedadesCaja/MatEmbalaje", material);
								//sap.ui.getCore().setModel(oModelGlobal);

								if (oGlobalBusyDialog !== undefined){
									oGlobalBusyDialog.close();
								}
								that.getView().byId("botton_goValvulas").fireEvent("press");
							}
						},
						function (err) {
							sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
							oGlobalBusyDialog.close();
							alert("Error de red");
						});
				},
				function (err) {
					sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
					alert("Error de red");
				})}).catch( err => {
			    console.log('error');
			    sap.m.MessageToast.show(errorServer);
			    sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
			});
			//fin llamada odata

		},

		//function checkerror recive el lognumber que da el oData12 por el momento.
		//Parece que con la ump 1000003052 devuelve correctamente el material 50000000091 Y PODEMOS EVITAR EL LOGNUMBER QUE DEVOLVIA CASI SIEMPRE (SIEMPRE)
		checkError: function (codError, oGlobalBusyDialog) {
			// var oModelGlobal = sap.ui.getCore()
			// 	.getModel();

			var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			
			var errorServer = oResourceBundle.getText("error_connection_server");
			var confirm = oResourceBundle.getText("images_confirm");
			
			var stringMostrar = "";
			var pushData = {};
			var header_xcsrf_token;
			var that = this;
			sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);
			var url = sap.ui.getCore().getModel().oData.Ip;
               
            this.timeout(5000, fetch(url)).then(function(response) {
			  // process response
			//}).catch(function(error) {
			  // might be a timeout error
			//})
              
			//this.comprobarConexion(url, 0, 1000).then( image => {
			    console.log('Conexión con server SAP establecida.');
			//inicio llamada odata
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
						method: "GET",
					};
					OData.request(request,
						function (data, oEvent) { //Success Callback
							sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
							var codError = data.results[0].LogNumber;
							if (data.results[0] !== undefined) {
								stringMostrar = data.results[0].Mensaje;
							} else if (codError === "") {
								//stringMostrar = "El usuario es correcto";
							}
							var dialog = new Dialog({
								title: confirm,
								type: "Message",
								content: new Text({
									text: stringMostrar
								}),

								endButton: new Button({
									text: "Ok",
									press: function () {

										if(oGlobalBusyDialog !== undefined){
											oGlobalBusyDialog.close();
										}
										dialog.close();
										sap.ui.getCore().getModel().setProperty("/scanning", false);
										that.button_scanPress();
									}
								}),
								afterClose: function () {
									dialog.destroy();
								}
							});
							dialog.open();
						},
						function (err) {
							sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
							oGlobalBusyDialog.close();
							//Error Callback:
						});
				},
				function (err) {
					sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
					//Error Callback:
				})}).catch( err => {
			    console.log('error');
			    sap.m.MessageToast.show(errorServer);
			    sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
			});
			//fin llamada odata
		},


		action: function (oEvent) {
			var that = this;

			//Modificación 03/09/2020 se quedaba petado en escanerInterior despues de escanear la caja porque se relanzaba el evento de 
			//pazo a ump interior, la variable en el core volverA la estaba liando bastante pitunia
			//Con restaurar el valor de volverA teóricamente en el if de la función action del controller de escanerInterior debería solucionarse.

			sap.ui.getCore().getModel().setProperty("/volverA", "");

			this.getView().byId("inputCaja").setValue("");
			if(picker){
				this.byId("buttonEscanear").setVisible(false);
				this.byId("button_manualScan").setVisible(true);
				picker.cancel();
				picker = null;
			}
			if (oEvent !== undefined) {
				if (oEvent.mParameters.id.indexOf("botton_goValvulas") !== -1) {
					that.getView().byId("inputCaja").setValue("");
					sap.ui.getCore().getModel().setProperty("/cajaAVisualizar", undefined);

					//Creo propiedad para diferenciar cuando inicializo el peso a 0 en peso y cuando no.
					//esta propiedad sólo se hace true de nuevo en NuevaCaja
					sap.ui.getCore().getModel().setProperty("/pesoACero", true);
					sap.ui.getCore().getModel().setProperty("/scanning", false);
					var eventBus = sap.ui.getCore()
						.getEventBus();
					eventBus.publish("pasoAUmpInterior", "eventoPasoAUmpInterior", sap.ui.getCore()
						.getModel());
				}
			}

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
