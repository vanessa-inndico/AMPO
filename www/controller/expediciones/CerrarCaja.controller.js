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

	var StepInputController = Controller.extend("Expediciones.controller.CerrarCaja", {

		onInit: function () {

			this.byId("page").setModel(sap.ui.getCore().getModel());
		},

		onBeforeRendering: function () {
			var eventBus = sap.ui.getCore()
				.getEventBus();

			// cada vez que llegue de la otra aclase se llame a la funcion
			// 1. ChannelName, 2. EventName, 3. Function to be executed, 4. Listener
			eventBus.subscribe("aCerrarCaja", "eventACerrarCaja", this.onDataReceived, this);
			this.onDataReceived("aCerrarCaja", "eventACerrarCaja", sap.ui.getCore()
				.getModel());

			//eventBus.subscribe("actualizarPeso", "eventoDeActualizarPeso", this.onDataReceived, this);
		},

		timeout: function (ms, promise) {
		  return new Promise(function(resolve, reject) {
			setTimeout(function() {
			  reject(new Error("timeout"))
			}, ms)
			promise.then(resolve, reject)
		  })
		},

		checkError: function (codError, oGlobalBusyDialog) {
			var oModelGlobal = sap.ui.getCore()
				.getModel();

			var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			
			var errorServer = oResourceBundle.getText("error_connection_server");
			var list_box_user = oResourceBundle.getText("list_box_user");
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
			//inicio llamada oData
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

						data: pushData //JSON.stringify(pushData)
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
								title: confirm,
								type: "Message",
								content: new Text({
									text: stringMostrar
								}),

								endButton: new Button({
									text: "Ok",
									press: function () {
										oGlobalBusyDialog.close();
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
							oGlobalBusyDialog.close();
							//Error Callback:
							sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

						});
				},
				function (err) {
					//Error Callback:
					sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

				})}).catch( err => {
			    console.log('error');
			    sap.m.MessageToast.show(errorServer);
			    sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
			});
			//FIN llamada oData

		},

		llenarUbicaciones: function () {
			//http://ampos4des.ampo.com:8000//sap/opu/odata/sap/ZQR003_SRV/OD11GetListUbicaSet?$format=json

			var url = sap.ui.getCore().getModel().oData.Ip;

			var that = this;
			sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);

			var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			
			var errorServer = oResourceBundle.getText("error_connection_server");

			 //Modificacion 03/09/2020 para añadir la peticion al OData en función del idioma de configuracion que está seleccionado
           	var textoPeticionIdiomaOdata = "";
			
			if (sap.ui.getCore().getConfiguration().getLanguage() == "en-GB"){
				textoPeticionIdiomaOdata = "?$filter=Spras eq 'E' &";
			} else if (sap.ui.getCore().getConfiguration().getLanguage() == "es-ES"){
				textoPeticionIdiomaOdata = "?$filter=Spras eq 'S' &";
			}

			this.timeout(5000, fetch(url)).then(function(response) {
			  // process response
			//}).catch(function(error) {
			  // might be a timeout error
			//})
              
			//this.comprobarConexion(url, 0, 1000).then( image => {
			    console.log('Conexión con server SAP establecida.');
			//inicio llamada oData
			OData.request({
					requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/sap/ZQR003_SRV/OD11GetListUbicaSet",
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
						requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/sap/ZQR003_SRV/OD11GetListUbicaSet" + textoPeticionIdiomaOdata + "$format=json",
						method: "Get",

					};
					OData.request(request,
						function (data, oEvent) { //Success Callback
							sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

							var oModel = new JSONModel(data);

							that.getView().byId("boxCerrar_ubicacion").setModel(oModel);

						},
						function (err) {
							//Error Callback:
							sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

						});
				},
				function (err) {
					//Error Callback:
					sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

				})}).catch( err => {
			    console.log('error');
			    sap.m.MessageToast.show(errorServer);
			    sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
			});
				//FIN llamada oData

		},

		llenarProveedores: function () {
			//http://ampos4des.ampo.com:8000//sap/opu/odata/sap/ZQR003_SRV/OD10GetProvMaderSet?$format=json
			var that = this;

			var url = sap.ui.getCore().getModel().oData.Ip;

			var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			
			var errorServer = oResourceBundle.getText("error_connection_server");

			sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);
			this.timeout(5000, fetch(url)).then(function(response) {
			  // process response
			//}).catch(function(error) {
			  // might be a timeout error
			//})
              
			//this.comprobarConexion(url, 0, 1000).then( image => {
			    console.log('Conexión con server SAP establecida.');
			//inicio llamada odata
			OData.request({
					requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/sap/ZQR003_SRV/OD10GetProvMaderSet",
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
						requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/sap/ZQR003_SRV/OD10GetProvMaderSet?$format=json",
						method: "GET"
					};
					OData.request(request,
						function (data, oEvent) { //Success Callback
							sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

							var oModel = new JSONModel(data);

							that.getView().byId("boxCerrar_proveedorMadera").setModel(oModel);
						},
						function (err) {
							//Error Callback:
							sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

						});
				},
				function (err) {
					//Error Callback:
					sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

				})}).catch( err => {
			    console.log('error');
			    sap.m.MessageToast.show(errorServer);
			    sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
			});
				//inicio llamada odata

		},

		llenarMotivos: function () {
			//http://ampos4des.ampo.com:8000/sap/opu/odata/sap/ZQR003_SRV/OD9GetMotivPendSet?$format=json
			var that = this;
			sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);

			var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			
			var errorServer = oResourceBundle.getText("error_connection_server");

			var url = sap.ui.getCore().getModel().oData.Ip;

			//Modificacion 03/09/2020 para añadir la peticion al OData en función del idioma de configuracion que está seleccionado
            var textoPeticionIdiomaOdata = "";
			
			if (sap.ui.getCore().getConfiguration().getLanguage() == "en-GB"){
				textoPeticionIdiomaOdata = "?$filter=Spras eq 'E' &";
			} else if (sap.ui.getCore().getConfiguration().getLanguage() == "es-ES"){
				textoPeticionIdiomaOdata = "?$filter=Spras eq 'S' &";
			}

			this.timeout(5000, fetch(url)).then(function(response) {
			  // process response
			//}).catch(function(error) {
			  // might be a timeout error
			//})

			//this.comprobarConexion(url, 0, 1000).then( image => {	
			    console.log('Conexión con server SAP establecida.');
			//inicio llammada odata
			OData.request({
					requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/sap/ZQR003_SRV/OD9GetMotivPendSet",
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
						requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/sap/ZQR003_SRV/OD9GetMotivPendSet" + textoPeticionIdiomaOdata + "$format=json",
						method: "GET",

					};
					OData.request(request,
						function (data, oEvent) { //Success Callback
							sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

							var oModel = new JSONModel(data);

							that.getView().byId("boxCerrar_motivo").setModel(oModel);
						},
						function (err) {
							//Error Callback:
							sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

						});
				},
				function (err) {
					//Error Callback:
					sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

				})}).catch( err => {
			    console.log('error');
			    sap.m.MessageToast.show(errorServer);
			    sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
			});
				//fin llamada odata

		},

		onDataReceived: function () {
			var oModelGlobal = sap.ui.getCore()
				.getModel();

			this.getView()
				.byId("labelCerrar_caja")
				.setText(sap.ui.getCore()
					.getModel()
					.oData.cajaAVisualizar.Ump);
			//this.getView().byId("inputCerrar_peso").setValue(sap.ui.getCore().getModel().oData.cajaAVisualizar.PesoTot);
			this.getView().byId("inputCerrar_peso").setValue("");

			if(oModelGlobal.oData.cajaAVisualizar.EmbalaProv === "X"){
				this.getView().byId("checkBoxPendiente").setSelected(true);
			} else {
				this.getView().byId("checkBoxPendiente").setSelected(false);
			}

			this.llenarUbicaciones();	
			this.llenarProveedores();
			this.llenarMotivos();
			this.comprobarPesoComponentes();
		},


		//Cambios jaime 07/01/2019
		comprobarPesoComponentes: function(){
				
				var numeroComponentes = sap.ui.getCore().getModel().oData.cajaAVisualizar.OD8UMpIntSet.results.length;
				var pesoTotal = 0;
				for (var  i = 0 ; i < numeroComponentes ; i++ ){
					pesoTotal = pesoTotal + parseFloat(sap.ui.getCore().getModel().oData.cajaAVisualizar.OD8UMpIntSet.results[i].Peso);
				}
				sap.ui.getCore().getModel().setProperty("/pesoActualCajaACerrar", pesoTotal);
		},


		insertDialog: function (oEvent) {
			var oModelGlobal = sap.ui.getCore()
				.getModel();

			var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			
			var label_observaciones_exp = oResourceBundle.getText("label_observaciones_exp");
			var label_insert_information_notes = oResourceBundle.getText("label_insert_information_notes");
			var label_required_text = oResourceBundle.getText("label_required_text");
			var label_accept = oResourceBundle.getText("label_accept");
			var label_cancel = oResourceBundle.getText("label_cancel");

			if (oModelGlobal.oData.CerrarCaja.Observaciones === undefined) {
				oModelGlobal.setProperty("/CerrarCaja/Observaciones", " ");

			}
			var dialog = new Dialog({
				title: label_observaciones_exp,
				type: "Message",
				content: [
					new Label({
						text: label_insert_information_notes + ":",
						labelFor: "submitDialogTextarea"
					}),
					new TextArea("submitDialogTextarea", {
						value: oModelGlobal.oData.CerrarCaja.Observaciones,
						width: "100%",
						placeholder: label_required_text,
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
					text: label_accept,
					enabled: false,
					press: function () {
						var sText = sap.ui.getCore()
							.byId("submitDialogTextarea")
							.getValue();

						oModelGlobal.setProperty("/CerrarCaja/Observaciones", sText);
						dialog.close();
					}
				}),
				endButton: new Button({
					text: label_cancel,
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


		cerrarCaja: function (oEvent) {

			
			var peso = parseFloat(this.getView().byId("inputCerrar_peso").getValue());

			var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			
			var errorServer = oResourceBundle.getText("error_connection_server");
			var error_sum_component_total = oResourceBundle.getText("error_sum_component_total");
			var question_close_box = oResourceBundle.getText("question_close_box");
			var images_confirm = oResourceBundle.getText("images_confirm");
			var label_yes	=	oResourceBundle.getText("label_yes");
			var label_no	=	oResourceBundle.getText("label_no");
			var label_box = oResourceBundle.getText("label_box");
			var label_cerrada_correctamente = oResourceBundle.getText("label_cerrada_correctamente");
			//Necesitamos validar el peso si hemos embalado en la casa y no en proveedor.
			//Si el usuario no rellena en cuadro se considera que es un 0.
			if( isNaN(peso) ){ peso = 0;}

			//Cambios Jaime 07/01/2019 para incluir la validación de que el peso de los componentes sea menor o igual al peso que se introduce como peso total de la caja.
			if ( peso < sap.ui.getCore().getModel().getProperty("/pesoActualCajaACerrar") && sap.ui.getCore().getModel().oData.cajaAVisualizar.EmbalaProv === ""){

				var dialog = new Dialog({
								title: "ERROR",
								type: "Message",
								content: new Text({
									text: error_sum_component_total + ": " + sap.ui.getCore().getModel().getProperty("/pesoActualCajaACerrar")
								}),

								endButton: new Button({
									text: "Ok",
									press: function () {
										//oGlobalBusyDialog.close();
										dialog.close();
									}
								}),
								afterClose: function () {
									dialog.destroy();
								}
							});
							dialog.open();

			} else {
			//jon bilbao 05/12/2019 añado esto porque no se contemplaba un peso entero (35kg) y al hacer split por "." petaba
			if(peso % 1 === 0){
				peso = peso + ".00";

			}
			peso = "and PesoTot eq " + peso;

				if (this.getView().byId("inputCerrar_peso").getValue() === ""){
					 peso = "";
				} else { 
					var longitudDecimal = peso.toString().split(".")[1].length;

						if(longitudDecimal < 2){

							peso =  peso.toString().split(".")[0].concat(".").concat(  peso.toString().split(".")[1].concat("00")) ;
						}else if( longitudDecimal < 3){
							peso =  peso.toString().split(".")[0].concat(".").concat(peso.toString().split(".")[1].concat("0")  );
						}
				}
			// else {

			var oGlobalBusyDialog = new sap.m.BusyDialog();
			oGlobalBusyDialog.open();

			var that = this;
			var oItem = oEvent.getSource(),
				oList = oItem.getParent();
			var dialog = new Dialog({
				title: images_confirm,
				type: "Message",
				content: new Text({
					text: question_close_box + " " + sap.ui.getCore().getModel().oData.cajaAVisualizar.Ump + " ?"
				}),
				beginButton: new Button({
					text: label_yes,
					enabled: true,
					press: function () {
						var oModelGlobal = sap.ui.getCore()
							.getModel();
						//var caja = oModelGlobal.oData.cajaAVisualizar.CodigoQr;
						var ump = that.getView().byId("labelCerrar_caja").getText();
						
						var observaciones = oModelGlobal.oData.CerrarCaja.Observaciones;
						//El único que se coge del modelo y no de la vista es observaciones porque es más sencillo
						//No sé si es mejor o pero de cara a evitar errores...
						var motivo = that.byId("boxCerrar_motivo")._getSelectedItemText();
						var ubicacion = that.byId("boxCerrar_ubicacion")._getSelectedItemText();
						var proveedorMadera = that.byId("boxCerrar_proveedorMadera")._getSelectedItemText();

						//Aquí hay que meter un booleano que coja el pendienteo no pendiente del input y lo mande al oData

						var pendiente = that.getView().byId("checkBoxPendiente").getSelected();

						var pendienteSiNo = "";

						if (pendiente === true){
							pendienteSiNo = "X";
						}

						var url = sap.ui.getCore().getModel().oData.Ip;
						sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);
						that.timeout(5000, fetch(url)).then(function(response) {
						  // process response
						//}).catch(function(error) {
						  // might be a timeout error
						//})
			              
						//this.comprobarConexion(url, 0, 1000).then( image => {
			    		console.log('Conexión con server SAP establecida.');
						//inicio llamada odata
						OData.request({
								requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/sap/ZQR003_SRV/OD4BuildBoxSet",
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
										"x-csrf-token": header_xcsrf_token,
										"Content-Type": "application/json",
										"DataServiceVersion": "2.0",
										"sap-client": sap.ui.getCore().getModel().oData.client

									},
									requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/sap/ZQR003_SRV/OD6CloseUMpSet?$filter=Ump eq '" + ump + "' " + peso + " and Pendiente eq '" + pendienteSiNo + "' and MotivPendExp eq '" + motivo + "'  and Observaciones eq '" + observaciones + "' and Ubicacion eq '" + ubicacion +
										"' and ProveeMadera eq '" + proveedorMadera + "'",
									method: "GET"
										//JSON.stringify(pushData)
								};
								OData.request(request,
									function (data, oEvent) { //Success Callback
										sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

										// Los datos que te devuelve el oData estan en data.results[0].
										// por ejemplo: data.results[0].LogNumber o data.results[0].Mensaje 
										// Y aqui se escribe la logica que se tiene que hacer cuando se reciban los datos
										// normalmente es gardar es dato en el modelo y cambiar de vista. O puede ser mostrar esta info por pantalla. O ...etc
										var codError = data.results[0].Lognumber;
										if (codError !== "") {
											that.checkError(codError, oGlobalBusyDialog);
										} else {
											oGlobalBusyDialog.close();
											//oList.removeItem(oItem);
											//hay que cambiar el messageToast de abajo por un dialogo que el usuario tenga que aceptar

											var dialog = new Dialog({
													title: images_confirm,
													type: "Message",
													content: new Text({
														text: label_box + " " + ump + " " + label_cerrada_correctamente
													}),

													endButton: new Button({
														text: "Ok",
														press: function () {
															that.byId("button_goMenuPrincipal").fireEvent("press");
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
									function (err) {
										//Error Callback:
										sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

									});
							},
							function (err) {
								//Error Callback:
								sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

							})}).catch( err => {
						    console.log('error');
						    sap.m.MessageToast.show(errorServer);
						    sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
						});
							// llamada odata

						dialog.close();
					 }
				}),
				endButton: new Button({
					text: label_no,
					press: function () {
						oGlobalBusyDialog.close();
						dialog.close();

					}
				}),
				afterClose: function () {
					dialog.destroy();
				}
			});
			dialog.open();
			}
		// }
		},

		volver: function (oEvent) {

			if (sap.ui.getCore().getModel().getProperty("/volverA") === "nuevaSAT") {
				this.getView().byId("button_goBackSat").fireEvent("press");
			} else if (sap.ui.getCore().getModel().getProperty("/volverA") === "nuevaValvula") {
				this.getView().byId("button_goBackValvula").fireEvent("press");
			}

		},

		action: function (oEvent) {
			var that = this;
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
	return StepInputController;

});
